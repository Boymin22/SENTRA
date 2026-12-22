import { getDB } from "@/lib/cloudflare";
import { PDFME_TEMPLATES } from "@/features/paper/engines/pdfme/templates";
import {
  PDFME_TEMPLATE_JSON_VERSION,
  normalizePdfmePages,
  parseSavedPdfmeTemplate,
} from "@/features/paper/engines/pdfme/template-json";
import { fail, ok } from "@/server/http/json";
import { withAuth } from "@/server/http/with-auth";

type RouteContext = { params: Promise<{ model: string }> };

const MAX_BODY_BYTES = 1_500_000;

function settingsKey(model: string) {
  return `paper_template:${model}`;
}

/**
 * Template pdfme yang disimpan dari halaman Pengaturan > Format Formulir.
 *
 * Disimpan di tabel `settings` (key `paper_template:<model>`) supaya bisa
 * diubah juga di produksi Cloudflare tanpa menulis ke folder public.
 */
export const GET = withAuth<RouteContext>(
  async (_request, context, _auth) => {
    try {
      const { model } = await context.params;
      if (!PDFME_TEMPLATES[model]) {
        return fail("Model template tidak dikenal.", 404);
      }

      const db = await getDB();
      const row = await db
        .prepare("SELECT value FROM settings WHERE key = ?")
        .bind(settingsKey(model))
        .first<{ value: string }>();

      if (!row?.value) return ok({ template: null });

      let parsed: unknown;
      try {
        parsed = JSON.parse(row.value);
      } catch {
        return ok({ template: null });
      }

      const saved = parseSavedPdfmeTemplate(parsed, model);
      return ok({ template: saved });
    } catch (error) {
      console.error("[paper-templates:GET] gagal:", error);
      return fail("Gagal memuat template.", 500);
    }
  },
);

export const PUT = withAuth<RouteContext>(async (request, context, _auth) => {
  try {
    const { model } = await context.params;
    if (!PDFME_TEMPLATES[model]) {
      return fail("Model template tidak dikenal.", 404);
    }

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return fail("Ukuran template terlalu besar.", 413);
    }

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return fail("Isi template bukan JSON yang valid.", 400);
    }

    const saved = parseSavedPdfmeTemplate(body, model);
    const rawFields =
      saved?.fields ?? (body as { fields?: unknown } | null)?.fields ?? body;
    const fields = normalizePdfmePages(rawFields);
    if (!fields) {
      return fail("Daftar field template tidak valid.", 400);
    }

    const updatedAt = new Date().toISOString();
    const payload = {
      version: PDFME_TEMPLATE_JSON_VERSION,
      model,
      updatedAt,
      fields,
    };

    const db = await getDB();
    await db
      .prepare(
        `INSERT INTO settings (key, value, updated_at)
         VALUES (?, ?, datetime('now'))
         ON CONFLICT (key) DO UPDATE SET
           value = excluded.value,
           updated_at = datetime('now')`,
      )
      .bind(settingsKey(model), JSON.stringify(payload))
      .run();

    return ok({
      model,
      updatedAt,
      count: fields.flat().length,
    });
  } catch (error) {
    console.error("[paper-templates:PUT] gagal:", error);
    return fail("Gagal menyimpan template.", 500);
  }
});

export const DELETE = withAuth<RouteContext>(
  async (_request, context, _auth) => {
    try {
      const { model } = await context.params;
      if (!PDFME_TEMPLATES[model]) {
        return fail("Model template tidak dikenal.", 404);
      }

      const db = await getDB();
      await db
        .prepare("DELETE FROM settings WHERE key = ?")
        .bind(settingsKey(model))
        .run();

      return ok({ model });
    } catch (error) {
      console.error("[paper-templates:DELETE] gagal:", error);
      return fail("Gagal menghapus template.", 500);
    }
  },
);
