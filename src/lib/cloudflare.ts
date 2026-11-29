/**
 * Akses binding Cloudflare (D1 & R2) dari route handler Next.js.
 *
 * - Saat `next dev` lokal  : `initOpenNextCloudflareForDev()` di next.config.ts
 *                            membuat binding D1/R2 lokal (emulasi wrangler).
 * - Saat produksi Workers  : binding diambil langsung dari env request.
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface CloudflareEnv {
  DB: D1Database;
  STORAGE: R2Bucket;
}

export async function getEnv(): Promise<CloudflareEnv> {
  const { env } = await getCloudflareContext({ async: true });
  return env as unknown as CloudflareEnv;
}

export async function getDB(): Promise<D1Database> {
  const { DB } = await getEnv();
  if (!DB) {
    throw new Error(
      "Binding D1 (DB) tidak ditemukan. Pastikan wrangler.jsonc sudah benar " +
        "dan jalankan: npm run db:setup:local",
    );
  }
  return DB;
}

export async function getBucket(): Promise<R2Bucket> {
  const { STORAGE } = await getEnv();
  if (!STORAGE) {
    throw new Error("Binding R2 (STORAGE) tidak ditemukan. Cek wrangler.jsonc.");
  }
  return STORAGE;
}
