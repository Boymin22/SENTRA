import { getDB } from "@/lib/cloudflare";
import { fail, ok } from "@/server/http/json";
import { withAuth } from "@/server/http/with-auth";

/** GET /api/settings — semua pengaturan sebagai objek key/value. */
export const GET = withAuth(async (_request, _context, _auth) => {
  try {
    const db = await getDB();
    // Template format disimpan di key khusus dan tidak perlu ikut dikirim ke
    // halaman pengaturan umum (ukurannya bisa puluhan KB per model).
    const { results } = await db
      .prepare(
        "SELECT key, value FROM settings WHERE key NOT LIKE 'paper_template:%' ORDER BY key",
      )
      .all<{ key: string; value: string }>();

    const settings: Record<string, string> = {};
    for (const row of results ?? []) settings[row.key] = row.value;

    return ok({ settings });
  } catch (error) {
    console.error("[settings:GET] gagal:", error);
    return fail("Gagal memuat pengaturan.", 500);
  }
});

/** PUT /api/settings — simpan/perbarui beberapa pengaturan sekaligus. */
export const PUT = withAuth(async (request, _context, _auth) => {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return fail("Body pengaturan tidak valid.", 400);
    }

    const entries = Object.entries(body).filter(
      ([key, value]) => typeof key === "string" && key.length > 0 && value !== undefined,
    );

    if (entries.length === 0) {
      return fail("Tidak ada pengaturan yang dikirim.", 400);
    }

    const db = await getDB();
    const statements = entries.map(([key, value]) =>
      db
        .prepare(
          `INSERT INTO settings (key, value, updated_at)
           VALUES (?, ?, datetime('now'))
           ON CONFLICT (key) DO UPDATE SET
             value = excluded.value,
             updated_at = datetime('now')`,
        )
        .bind(key, String(value)),
    );

    await db.batch(statements);

    return ok({ saved: entries.length });
  } catch (error) {
    console.error("[settings:PUT] gagal:", error);
    return fail("Gagal menyimpan pengaturan.", 500);
  }
});
