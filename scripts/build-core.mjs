/**
 * Membangun ulang public/sentra/app-core.js dari modul src/lib/core/.
 *
 * Tahap modularisasi masih memakai legacy-monolith.js sebagai sumber utama;
 * index.js mengekspos simbolnya ke window agar inline handler dan
 * app-bridge.js tetap kompatibel.
 */

import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function main() {
  await build({
    entryPoints: [resolve(root, "src/lib/core/index.js")],
    outfile: resolve(root, "public/sentra/app-core.js"),
    bundle: true,
    format: "iife",
    platform: "browser",
    target: ["es2020"],
    minify: false,
    legalComments: "none",
    logLevel: "info",
  });
}

main().catch((error) => {
  console.error("[build-core] gagal:", error);
  process.exit(1);
});
