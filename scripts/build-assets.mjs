/**
 * Membangun aset statis SENTRA yang dimuat di runtime browser.
 *
 *  - src/lib/sentra-bridge.ts  ->  public/sentra/app-bridge.js
 *
 * Skrip aplikasi inti dibangun terpisah oleh `scripts/build-core.mjs`
 * dari `src/lib/core/index.js`.
 * Jalankan otomatis lewat `predev` / `prebuild` di package.json.
 */

import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function main() {
  await build({
    entryPoints: [resolve(root, "src/lib/sentra-bridge.ts")],
    outfile: resolve(root, "public/sentra/app-bridge.js"),
    bundle: true,
    format: "iife",
    target: ["es2020"],
    minify: false,
    legalComments: "none",
    logLevel: "info",
  });
}

main().catch((error) => {
  console.error("[build-assets] gagal:", error);
  process.exit(1);
});
