// `npm run demo`: starts the site with made-up bazaars. No .env or database needed.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const site = spawn(process.execPath, [next, "dev", ...process.argv.slice(2)], {
  stdio: "inherit",
  env: { ...process.env, DEMO_MODE: "true" },
});
site.on("exit", (code) => process.exit(code ?? 0));
// Ctrl+C reaches the site too. Wait for it to stop first.
process.on("SIGINT", () => {});
process.on("SIGTERM", () => site.kill());
