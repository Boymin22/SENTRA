/**
 * GET /api/login-appearance
 *
 * Menyajikan pengaturan TAMPILAN halaman login saja: judul, deskripsi,
 * dan tautan identitas resmi.
 *
 * Kenapa tidak memakai /api/settings?
 *  Endpoint itu mewajibkan sesi. Halaman login justru dibuka SEBELUM
 *  petugas punya sesi, sehingga foto pimpinan dan tautan resmi tidak akan
 *  pernah muncul di sana. Route ini hanya membuka kunci tampilan, bukan
 *  data pengguna:
 *    - daftar putih (whitelist) key, bukan seluruh tabel settings;
 *    - tidak ada kredensial, arsip, atau data laporan di dalamnya;
 *    - tidak ada gambar pimpinan/latar belakang halaman login.
 *
 * Hasilnya tidak di-cache agar perubahan dari menu Pengaturan langsung
 * terlihat pada pemuatan halaman berikutnya.
 */

import { NextResponse } from "next/server";
import { getDB } from "@/lib/cloudflare";

/** Hanya key ini yang boleh keluar lewat endpoint publik. */
const KEY_PUBLIK = [
  "login_heading",
  "login_desc",
  "login_instagram",
  "login_youtube",
  "login_website",
] as const;

export async function GET() {
  try {
    const db = await getDB();
    const tempat = KEY_PUBLIK.map(() => "?").join(", ");
    const { results } = await db
      .prepare(`SELECT key, value FROM settings WHERE key IN (${tempat})`)
      .bind(...KEY_PUBLIK)
      .all<{ key: string; value: string }>();

    const appearance: Record<string, string> = {};
    for (const row of results ?? []) {
      if (row && typeof row.key === "string") appearance[row.key] = row.value ?? "";
    }

    return NextResponse.json(
      { ok: true, appearance },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    // Tanpa database, halaman login tetap harus bisa dibuka memakai teks
    // bawaan di markup. Jadi kegagalan di sini bukan error bagi pengguna.
    console.warn("[login-appearance] pengaturan tidak terbaca:", error);
    return NextResponse.json(
      { ok: true, appearance: {} },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
}
