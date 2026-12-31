"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { EventForm } from "@/app/components/event-form";
import { SubmitButton } from "@/app/components/submit-button";
import { addEvent, readPost, type PostState } from "./actions";

// Phone screenshots are huge. Shrink them here so they upload fast and cost less to read.
async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.88));
  if (!blob) throw new Error("Couldn't shrink the image");
  return new File([blob], "post.jpg", { type: "image/jpeg" });
}

export function PostReader() {
  const [image, setImage] = useState<{ file: File; url: string } | null>(null);
  const [finished, setFinished] = useState(0); // the last post the admin moved on from

  useEffect(() => () => { if (image) URL.revokeObjectURL(image.url); }, [image]);

  const chooseImage = (file: File | null) => setImage(file ? { file, url: URL.createObjectURL(file) } : null);

  const [state, formAction] = useActionState(async (prev: PostState, formData: FormData): Promise<PostState> => {
    formData.delete("image");
    try {
      if (image) formData.set("image", await shrink(image.file));
    } catch {
      return { ...prev, values: undefined, error: "That image couldn't be opened. Try a JPG or PNG." };
    }
    return readPost(prev, formData);
  }, { read: 0, text: "", link: "" });

  const checking = state.values !== undefined && state.read !== finished;

  // Once a post is read, go back to the top so the notes aren't missed
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!checking) return;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [checking]);

  const startOver = () => { chooseImage(null); setFinished(state.read); };

  if (checking) {
    return (
      <div className="split form">
        <aside className="stack sticky">
          <h2 ref={heading} tabIndex={-1}>Check it against the post</h2>
          {state.notes && state.notes.length > 0 && (
            <ul className="notes">{state.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
          )}
          {image && (
            <a href={image.url} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview, not a hosted image */}
              <img src={image.url} alt="The post you added" className="preview" />
            </a>
          )}
          {state.text && <p className="post-text small">{state.text}</p>}
          <button type="button" className="btn" onClick={startOver}>Add a different post</button>
        </aside>
        <EventForm key={state.read} action={addEvent} initial={state.values} submitLabel="Save to Waiting" />
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="stack narrow"
      onPaste={(e) => {
        const file = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
        if (file) { e.preventDefault(); chooseImage(file); }
      }}
    >
      <div className="field wide">
        <label htmlFor="text">Post text</label>
        <textarea id="text" name="text" rows={8} defaultValue={state.error ? state.text : ""} placeholder="Copy the caption and paste it here" />
      </div>
      <div className="field wide">
        <label htmlFor="image">Screenshot or poster (or press Ctrl+V to paste one)</label>
        <input id="image" type="file" accept="image/*" onChange={(e) => chooseImage(e.target.files?.[0] ?? null)} />
      </div>
      {image && (
        <div className="stack">
          {/* eslint-disable-next-line @next/next/no-img-element -- a local preview, not a hosted image */}
          <img src={image.url} alt="The image you chose" className="preview" />
          <button type="button" className="btn" onClick={() => chooseImage(null)}>Remove image</button>
        </div>
      )}
      <div className="field wide">
        <label htmlFor="link">Link to the post (optional)</label>
        <input id="link" name="link" type="url" defaultValue={state.error ? state.link : ""} placeholder="https://facebook.com/…" />
      </div>
      {state.error && <p role="alert" className="error">{state.error}</p>}
      <SubmitButton primary>Read post</SubmitButton>
      <p className="soft small">This can take up to a minute. Nothing is saved until you check it.</p>
    </form>
  );
}
