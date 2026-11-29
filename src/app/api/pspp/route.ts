/**
 * GET /api/pspp
 *
 * Menyajikan markup & CSS blangko PSPP (Penyelesaian Sengketa Proses Pemilu)
 * sebagai JSON, untuk dipakai app-core.js saat merender dokumen sengketa.
 *
 * Kenapa lewat API, bukan file statis?
 *  - Blangko berasal dari satu sumber TypeScript
 *    (src/lib/pspp/pspp-templates.ts) yang dihasilkan skrip build, sehingga
 *    tidak ada duplikasi markup antara server dan browser.
 *
 * KENAPA TIDAK BOLEH DI-CACHE LAMA:
 *  Isi respons ini adalah markup blangko itu sendiri. Bila browser memakai
 *  salinan lama, petugas melihat blangko versi lama — misalnya kolom yang
 *  seharusnya bisa diisi tidak ada sama sekali — dan perbaikan apa pun di
 *  sisi server tidak akan pernah terlihat sampai cache kedaluwarsa.
 *
 *  Karena itu dipakai `no-cache` + ETag dari hash isi:
 *    - isi tidak berubah -> 304, murah, tidak mengunduh ulang;
 *    - isi berubah       -> versi baru langsung terkirim.
 *
 * Tidak memerlukan sesi: isinya blangko kosong, bukan data pengguna.
 */

import { NextResponse } from "next/server";
import { PSPP_TEMPLATES, PSPP_SHARED_CSS } from "@/lib/pspp/pspp-templates";

/**
 * Hash FNV-1a 32-bit dari isi.
 *
 * Sengaja tidak memakai `node:crypto` supaya berkas ini tetap aman dijalankan
 * pada runtime edge/Workers saat aplikasi di-deploy.
 */
function hashIsi(teks: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < teks.length; i += 1) {
    h ^= teks.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${h.toString(16)}-${teks.length.toString(16)}`;
}

/** Versi isi blangko. Berubah otomatis setiap markup/CSS berubah. */
const VERSION = hashIsi(JSON.stringify({ t: PSPP_TEMPLATES, c: PSPP_SHARED_CSS }));

const PAYLOAD = {
  /** Dipakai klien untuk memastikan yang dimuat memang versi terbaru. */
  version: VERSION,
  templates: PSPP_TEMPLATES,
  sharedCss: PSPP_SHARED_CSS,
};

const HEADERS = {
  ETag: `"pspp-${VERSION}"`,
  // Boleh disimpan, tetapi wajib divalidasi ulang sebelum dipakai.
  "Cache-Control": "no-cache",
} as const;

export async function GET(request: Request) {
  if (request.headers.get("if-none-match") === HEADERS.ETag) {
    return new NextResponse(null, { status: 304, headers: HEADERS });
  }
  return NextResponse.json(PAYLOAD, { headers: HEADERS });
}
