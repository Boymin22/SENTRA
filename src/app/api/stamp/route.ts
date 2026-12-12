import { getBucket, getDB } from "@/lib/cloudflare";
import { fail, ok } from "@/server/http/json";
import { withAuth } from "@/server/http/with-auth";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

/** POST /api/stamp — unggah scan stempel ke R2, simpan URL-nya di settings. */
export const POST = withAuth(async (request, _context, _auth) => {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return fail("File stempel wajib diunggah.", 400);
    }
    if (!file.type.startsWith("image/")) {
      return fail("Berkas harus berupa gambar.", 400);
    }
    if (file.size > MAX_BYTES) {
      return fail("Ukuran stempel maksimal 2 MB.", 400);
    }

    const bucket = await getBucket();
    const ext =
      (file.name.split(".").pop() || "png")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "") || "png";
    const key = `stamps/custom.${ext}`;
    await bucket.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type || "image/png" },
    });

    const url = `/api/stamp?key=${encodeURIComponent(key)}`;

    const db = await getDB();
    const statements = [
      db
        .prepare(
          `INSERT INTO settings (key, value, updated_at)
           VALUES (?, ?, datetime('now'))
           ON CONFLICT (key) DO UPDATE SET
             value = excluded.value,
             updated_at = datetime('now')`,
        )
        .bind("stamp_custom", url),
      db
        .prepare(
          `INSERT INTO settings (key, value, updated_at)
           VALUES (?, ?, datetime('now'))
           ON CONFLICT (key) DO UPDATE SET
             value = excluded.value,
             updated_at = datetime('now')`,
        )
        .bind("stamp_mode", "custom"),
    ];
    await db.batch(statements);

    return ok({ url });
  } catch (error) {
    console.error("[stamp:POST] gagal:", error);
    return fail("Gagal mengunggah stempel.", 500);
  }
});

/** GET /api/stamp?key=... — sajikan gambar stempel dari R2. */
export const GET = withAuth(async (request, _context, _auth) => {
  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key");
  if (!key || !key.startsWith("stamps/")) {
    return fail("Kunci stempel tidak valid.", 400);
  }

  try {
    const bucket = await getBucket();
    const obj = await bucket.get(key);
    if (!obj) {
      return fail("Stempel tidak ditemukan.", 404);
    }
    return new Response(obj.body, {
      headers: {
        "Content-Type": obj.httpMetadata?.contentType || "image/png",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("[stamp:GET] gagal:", error);
    return fail("Gagal memuat stempel.", 500);
  }
});
