/**
 * Builds the publishable package: ESM bundles for the two entry points,
 * type declarations, and the stylesheet.
 *
 * Run: bun run build
 */
import { rmSync, copyFileSync, mkdirSync } from "node:fs";
import { $ } from "bun";

const root = new URL("..", import.meta.url).pathname;

rmSync(`${root}dist`, { recursive: true, force: true });
mkdirSync(`${root}dist`, { recursive: true });

// Each entry point is built on its own. One Bun.build call with two entries
// that share modules emits an empty main bundle.
for (const entry of [
  { source: `${root}src/index.ts`, outdir: `${root}dist` },
  { source: `${root}src/geo/index.ts`, outdir: `${root}dist/geo` },
]) {
  const result = await Bun.build({
    entrypoints: [entry.source],
    outdir: entry.outdir,
    target: "browser",
    format: "esm",
    external: ["react", "react-dom", "react/jsx-runtime"],
    splitting: false,
  });
  if (!result.success) {
    for (const log of result.logs) console.error(log);
    process.exit(1);
  }
}

copyFileSync(`${root}src/styles.css`, `${root}dist/styles.css`);

// Type declarations. tsc writes them next to the sources under dist/.
await $`bun x tsc --project ${root}tsconfig.json`.cwd(root);

console.log("build ok");
