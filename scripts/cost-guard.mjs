import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// Fails a PR when a visit would need a server: middleware or proxy,
// a route marked force-dynamic, or Next image optimization left on.
const root = process.cwd();
const errors = [];

const skipDirs = new Set([
  ".git",
  ".next",
  "node_modules",
  "out",
  "coverage",
]);

const sourceExts = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const full = join(dir, name);
    const info = statSync(full);
    if (info.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

const middlewareNames = ["middleware", "proxy"];
const middlewareExts = [".ts", ".tsx", ".js", ".jsx", ".mjs"];
for (const dir of ["", "src"]) {
  for (const name of middlewareNames) {
    for (const ext of middlewareExts) {
      const file = join(root, dir, `${name}${ext}`);
      if (existsSync(file)) {
        errors.push(`${relative(root, file)} runs on every visit. Remove it.`);
      }
    }
  }
}

const files = walk(root);
for (const file of files) {
  const ext = file.slice(file.lastIndexOf("."));
  if (!sourceExts.has(ext)) continue;
  const text = readFileSync(file, "utf8");
  const rel = relative(root, file);
  if (rel === "scripts/cost-guard.mjs") continue;
  if (/\bforce-dynamic\b/.test(text)) {
    errors.push(`${rel} sets force-dynamic. Keep every route static.`);
  }
  if (/\bunoptimized\s*[:=]\s*\{?\s*false\b/.test(text)) {
    errors.push(`${rel} turns image optimization back on.`);
  }
}

const configCandidates = [
  "next.config.ts",
  "next.config.js",
  "next.config.mjs",
  "next.config.cjs",
];
const configFile = configCandidates.find((name) => existsSync(join(root, name)));
if (!configFile) {
  errors.push("Missing next.config. Image optimization must stay off.");
} else {
  const config = readFileSync(join(root, configFile), "utf8");
  const unoptimizedOn = /unoptimized\s*:\s*true/.test(config);
  if (!unoptimizedOn) {
    errors.push(
      `${configFile} must set images.unoptimized to true. The default optimizer needs a server.`,
    );
  }
}

if (errors.length > 0) {
  console.error("Cost guard failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  "Cost guard passed. No middleware or proxy, no force-dynamic, image optimization stays off.",
);
