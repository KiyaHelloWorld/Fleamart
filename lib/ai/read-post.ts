import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { postInstructions, postSchema, type PostDetails } from "@/lib/events/post";

const MODEL = "claude-opus-5-6";

export type PostImage = { mediaType: "image/jpeg" | "image/png" | "image/webp"; base64: string };
const UNREADABLE = "The AI couldn't read this post. Try again, or fill it in yourself at List your event.";

export type ReadResult = { ok: true; post: PostDetails } | { ok: false; message: string };

export async function readPostWithAI(text: string, image: PostImage | null): Promise<ReadResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return { ok: false, message: "Add ANTHROPIC_API_KEY to your .env, then restart the site." };
  }

  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (image) {
    content.push({ type: "image", source: { type: "base64", media_type: image.mediaType, data: image.base64 } });
  }
  content.push({ type: "text", text: text ? `<post>\n${text}\n</post>` : "The post is in the image." });

  const today = new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", dateStyle: "full" }).format(new Date());

  try {
    const client = new Anthropic({ timeout: 60_000, maxRetries: 1 });
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      // If the model declines a post by mistake, another model tries it
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: postInstructions(today),
      messages: [{ role: "user", content }],
      output_config: { effort: "low", format: betaZodOutputFormat(postSchema) },
    });
    if (response.stop_reason !== "end_turn" || !response.parsed_output) {
      console.error("AI gave no usable answer:", response.stop_reason);
      return { ok: false, message: UNREADABLE };
    }
    return { ok: true, post: response.parsed_output };
  } catch (error) {
    console.error("Reading a post failed", error);
    if (error instanceof Anthropic.AuthenticationError) {
      return { ok: false, message: "The AI key was refused. Check ANTHROPIC_API_KEY in your .env." };
    }
    if (error instanceof Anthropic.RateLimitError) {
      return { ok: false, message: "Too many posts at once. Wait a minute and try again." };
    }
    if (error instanceof Anthropic.BadRequestError) {
      return { ok: false, message: "The AI service refused this request. Check your credit balance, or try a different image." };
    }
    if (error instanceof Anthropic.APIError) {
      return { ok: false, message: "Couldn't reach the AI service. Try again in a moment." };
    }
    return { ok: false, message: UNREADABLE }; // the answer was cut off or not in the right shape
  }
}
