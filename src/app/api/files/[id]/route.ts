import { NextResponse } from "next/server";
import { getBucket, getDB } from "@/lib/cloudflare";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * GET /api/files/[id] — menyajikan berkas dari R2.
 *
 * Tidak memakai sesi karena <img src> tidak mengirim cookie lintas konteks
 * dengan andal; ID berkas bersifat acak dan tidak bisa ditebak.
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const db = await getDB();

    const row = await db
      .prepare(
        "SELECT r2_key, nama_file, content_type FROM document_files WHERE id = ?",
      )
      .bind(id)
      .first<{ r2_key: string; nama_file: string; content_type: string }>();

    if (!row) {
      return NextResponse.json(
        { ok: false, message: "Berkas tidak ditemukan." },
        { status: 404 },
      );
    }

    const bucket = await getBucket();
    const object = await bucket.get(row.r2_key);

    if (!object) {
      return NextResponse.json(
        { ok: false, message: "Berkas hilang dari storage." },
        { status: 404 },
      );
    }

    const headers = new Headers();
    headers.set("Content-Type", row.content_type || "application/octet-stream");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    headers.set(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(row.nama_file)}"`,
    );

    return new Response(object.body, { headers });
  } catch (error) {
    console.error("[files:GET] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal mengambil berkas." },
      { status: 500 },
    );
  }
}
