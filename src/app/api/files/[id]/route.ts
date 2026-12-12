import { getBucket, getDB } from "@/lib/cloudflare";
import { fail } from "@/server/http/json";
import { withAuth } from "@/server/http/with-auth";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * GET /api/files/[id] — menyajikan berkas dari R2.
 *
 * Wajib sesi aktif: berkas bukti dapat berisi data pribadi. Untuk <img>
 * same-origin, cookie tetap terkirim sehingga autentikasi cookie aman.
 */
export const GET = withAuth<RouteContext>(async (_request, context, _auth) => {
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
      return fail("Berkas tidak ditemukan.", 404);
    }

    const bucket = await getBucket();
    const object = await bucket.get(row.r2_key);

    if (!object) {
      return fail("Berkas hilang dari storage.", 404);
    }

    const headers = new Headers();
    headers.set("Content-Type", row.content_type || "application/octet-stream");
    headers.set("Cache-Control", "private, no-store");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(row.nama_file)}"`,
    );

    return new Response(object.body, { headers });
  } catch (error) {
    console.error("[files:GET] gagal:", error);
    return fail("Gagal mengambil berkas.", 500);
  }
});
