import { getDB, getExecutionContext } from "@/lib/cloudflare";
import {
  DOCUMENT_SUMMARY_COLUMNS,
  mapDocumentSummary,
  mapRow,
  type DocumentRow,
} from "@/server/db/mappers";
import { notifyDocumentSaved } from "@/server/services/email-notifications";
import { fail, ok } from "@/server/http/json";
import {
  FIELD_LIMITS,
  normalizeCategory,
  normalizeStatus,
  trimText,
} from "@/server/http/validation";
import { withAuth } from "@/server/http/with-auth";

interface DocumentInput {
  id?: string;
  category?: string;
  model?: string;
  modelLabel?: string;
  nomor?: string;
  pelapor?: string;
  penerima?: string;
  tanggal?: string;
  status?: string;
  data?: unknown;
  snapshotHtml?: string | null;
}

/** GET /api/documents — daftar arsip tanpa snapshot_html yang besar. */
export const GET = withAuth(async (request, _context, _auth) => {
  try {
    const { searchParams } = new URL(request.url);
    const kategori = searchParams.get("kategori");
    const db = await getDB();

    const statement =
      kategori === "pelanggaran" || kategori === "sengketa"
        ? db
            .prepare(
              `SELECT ${DOCUMENT_SUMMARY_COLUMNS}
                 FROM documents
                WHERE kategori = ?
                ORDER BY created_at DESC, id`,
            )
            .bind(kategori)
        : db.prepare(
            `SELECT ${DOCUMENT_SUMMARY_COLUMNS}
               FROM documents
              ORDER BY created_at DESC, id`,
          );

    const { results } = await statement.all<DocumentRow>();

    return ok({ documents: (results ?? []).map(mapDocumentSummary) });
  } catch (error) {
    console.error("[documents:GET] gagal:", error);
    return fail("Gagal memuat dokumen.", 500);
  }
});

/** POST /api/documents — simpan dokumen baru (id unik dibuat di server). */
export const POST = withAuth(async (request, _context, auth) => {
  try {
    const body = (await request.json()) as DocumentInput;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return fail("Body dokumen tidak valid.", 400);
    }

    const nomor = trimText(body.nomor, FIELD_LIMITS.nomor);
    const pelapor = trimText(body.pelapor, FIELD_LIMITS.pelapor);

    // Field bertanda "*" (Nomor Formulir & Nama Pelapor) wajib diisi.
    const fieldKosong = [
      !nomor || nomor === "-" ? "Nomor Formulir / Surat" : null,
      !pelapor || pelapor === "-" ? "Nama Pelapor / Pemohon" : null,
    ].filter((field): field is string => Boolean(field));

    if (fieldKosong.length > 0) {
      return fail(`${fieldKosong.join(" dan ")} wajib diisi.`, 400);
    }

    const kategoriInput = trimText(body.category, FIELD_LIMITS.kategori);
    const kategori = kategoriInput
      ? normalizeCategory(kategoriInput)
      : "pelanggaran";

    if (!kategori) {
      return fail("Kategori tidak valid.", 400);
    }

    const status =
      body.status === undefined ? "DRAF" : normalizeStatus(body.status);
    if (!status) {
      return fail("Status tidak valid.", 400);
    }

    const model = trimText(body.model, FIELD_LIMITS.model);
    const modelLabel = trimText(body.modelLabel, FIELD_LIMITS.modelLabel);
    const penerima = trimText(body.penerima, FIELD_LIMITS.penerima) || "-";
    const tanggal = trimText(body.tanggal, FIELD_LIMITS.tanggal) || "-";
    const id =
      trimText(body.id, FIELD_LIMITS.id) ||
      `rec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const data =
      body.data === undefined || body.data === null ? {} : body.data;
    const snapshotHtml =
      typeof body.snapshotHtml === "string" ? body.snapshotHtml : null;

    const db = await getDB();
    const existing = await db
      .prepare("SELECT id FROM documents WHERE id = ?")
      .bind(id)
      .first<{ id: string }>();

    await db
      .prepare(
        `INSERT INTO documents
           (id, kategori, model, model_label, nomor, pelapor, penerima,
            tanggal, status, data_json, snapshot_html, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET
           kategori      = excluded.kategori,
           model         = excluded.model,
           model_label   = excluded.model_label,
           nomor         = excluded.nomor,
           pelapor       = excluded.pelapor,
           penerima      = excluded.penerima,
           tanggal       = excluded.tanggal,
           status        = excluded.status,
           data_json     = excluded.data_json,
           snapshot_html = excluded.snapshot_html,
           updated_at    = datetime('now')`,
      )
      .bind(
        id,
        kategori,
        model,
        modelLabel,
        nomor,
        pelapor,
        penerima,
        tanggal,
        status,
        JSON.stringify(data) ?? "{}",
        snapshotHtml,
        auth.user.id,
      )
      .run();

    const saved = await db
      .prepare("SELECT * FROM documents WHERE id = ?")
      .bind(id)
      .first<DocumentRow>();

    // Notifikasi hanya untuk arsip baru, bukan setiap kali diedit.
    if (!existing) {
      const notification = notifyDocumentSaved({
        nomor,
        modelLabel: modelLabel || model,
        pelapor,
        kategori: kategori === "pelanggaran" ? "Pelanggaran" : "Sengketa",
        status,
        tanggal,
      });

      // Kirim di latar belakang agar penyimpanan arsip tidak menunggu
      // seluruh email selesai. Bila execution context tidak tersedia,
      // tunggu langsung supaya email tetap terkirim.
      const ctx = await getExecutionContext().catch(() => null);
      if (ctx?.waitUntil) {
        ctx.waitUntil(notification);
      } else {
        await notification;
      }
    }

    return ok({ document: saved ? mapRow(saved) : null });
  } catch (error) {
    console.error("[documents:POST] gagal:", error);
    return fail("Gagal menyimpan dokumen.", 500);
  }
});
