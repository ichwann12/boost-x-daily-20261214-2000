// Boost-X entry: hand the house the list of quote posts.
// The posts themselves are scored; this program only has to
// copy POSTS.json into the output directory, deterministically.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  const botDir = process.env.MAKEFUN_BOT_DIR;
  if (botDir && botDir.length > 0) return join(botDir, "output");
  return join(here, "output");
}

function loadPosts(): string[] {
  const raw = readFileSync(join(here, "POSTS.json"), "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("POSTS.json must hold an object");
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    throw new Error("POSTS.json needs a posts array");
  }
  const urls = posts.filter(
    (item): item is string => typeof item === "string" && item.length > 0,
  );
  if (urls.length < 1 || urls.length > 4) {
    throw new Error("expected between 1 and 4 post addresses");
  }
  const seen = new Set<string>();
  for (const url of urls) {
    const match = /\/status\/(\d+)/.exec(url);
    if (!match) throw new Error(`not a post address: ${url}`);
    if (seen.has(match[1])) throw new Error(`duplicate post: ${url}`);
    seen.add(match[1]);
  }
  return urls;
}

function main(): void {
  const posts = loadPosts();
  const payload = JSON.stringify({ posts }, null, 2) + "\n";
  const target = outputDir();
  mkdirSync(target, { recursive: true });
  writeFileSync(join(target, "POSTS.json"), payload, "utf8");
}

main();
