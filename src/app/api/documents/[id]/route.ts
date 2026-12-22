import { getBucket, getDB } from "@/lib/cloudflare";
import { mapRow, type DocumentRow } from "@/server/db/mappers";
import { fail, ok } from "@/server/http/json";
import {
  FIELD_LIMITS,
  normalizeCategory,
  normalizeStatus,
  trimText,
} from "@/server/http/validation";
import { withAuth } from "@/server/http/with-auth";

type RouteContext = { params: Promise<{ id: string }> };

interface DocumentPatch {
  category?: string | null;
  model?: string | null;
  modelLabel?: string | null;
  nomor?: string | null;
  pelapor?: string | null;
  penerima?: string | null;
  tanggal?: string | null;
  status?: string | null;
  data?: unknown;
  snapshotHtml?: string | null;
}

/** GET /api/documents/[id] — dokumen lengkap, termasuk snapshot_html. */
export const GET = withAuth<RouteContext>(async (_request, context, _auth) => {
  try {
    const { id } = await context.params;
    const db = await getDB();
    const row = await db
      .prepare("SELECT * FROM documents WHERE id = ?")
      .bind(id)
      .first<DocumentRow>();

    if (!row) {
      return fail("Dokumen tidak ditemukan.", 404);
    }

    const { results: fileRows } = await db
      .prepare(
        `SELECT id, document_id, jenis, nama_file, content_type, ukuran, created_at
           FROM document_files
          WHERE document_id = ?
          ORDER BY created_at, id`,
      )
      .bind(id)
      .all<{
        id: string;
        document_id: string;
        jenis: string;
        nama_file: string;
        content_type: string;
        ukuran: number;
        created_at: string;
      }>();

    const files = (fileRows ?? []).map((file) => ({
      id: file.id,
      documentId: file.document_id,
      jenis: file.jenis,
      namaFile: file.nama_file,
      contentType: file.content_type,
      ukuran: file.ukuran,
      url: `/api/files/${file.id}`,
      createdAt: file.created_at,
    }));

    return ok({ document: { ...mapRow(row), files } });
  } catch (error) {
    console.error("[documents:GET:id] gagal:", error);
    return fail("Gagal memuat dokumen.", 500);
  }
});

/** PATCH /api/documents/[id] — perbarui isi dokumen. */
export const PATCH = withAuth<RouteContext>(
  async (request, context, _auth) => {
    try {
      const { id } = await context.params;
      const body = (await request.json()) as DocumentPatch;

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return fail("Body dokumen tidak valid.", 400);
      }

      const db = await getDB();

      const existing = await db
        .prepare("SELECT id FROM documents WHERE id = ?")
        .bind(id)
        .first<{ id: string }>();

      if (!existing) {
        return fail("Dokumen tidak ditemukan.", 404);
      }

      const assignments: string[] = [];
      const values: Array<string | number | null> = [];

      if (body.category !== undefined) {
        const kategori = normalizeCategory(body.category);
        if (!kategori) return fail("Kategori tidak valid.", 400);
        assignments.push("kategori = ?");
        values.push(kategori);
      }

      if (body.nomor !== undefined) {
        const nomor = trimText(body.nomor, FIELD_LIMITS.nomor);
        if (!nomor || nomor === "-") {
          return fail("Nomor Formulir / Surat wajib diisi.", 400);
        }
        assignments.push("nomor = ?");
        values.push(nomor);
      }

      if (body.pelapor !== undefined) {
        const pelapor = trimText(body.pelapor, FIELD_LIMITS.pelapor);
        if (!pelapor || pelapor === "-") {
          return fail("Nama Pelapor / Pemohon wajib diisi.", 400);
        }
        assignments.push("pelapor = ?");
        values.push(pelapor);
      }

      if (body.model !== undefined) {
        assignments.push("model = ?");
        values.push(trimText(body.model, FIELD_LIMITS.model));
      }

      if (body.modelLabel !== undefined) {
        assignments.push("model_label = ?");
        values.push(trimText(body.modelLabel, FIELD_LIMITS.modelLabel));
      }

      if (body.penerima !== undefined) {
        assignments.push("penerima = ?");
        values.push(trimText(body.penerima, FIELD_LIMITS.penerima) || "-");
      }

      if (body.tanggal !== undefined) {
        assignments.push("tanggal = ?");
        values.push(trimText(body.tanggal, FIELD_LIMITS.tanggal) || "-");
      }

      if (body.status !== undefined) {
        const status = normalizeStatus(body.status);
        if (!status) return fail("Status tidak valid.", 400);
        assignments.push("status = ?");
        values.push(status);
      }

      if (body.data !== undefined) {
        // `null` berarti kosongkan data form; kolomnya NOT NULL, jadi
        // gunakan objek kosong, bukan SQL NULL.
        assignments.push("data_json = ?");
        values.push(
          body.data === null ? "{}" : (JSON.stringify(body.data) ?? "{}"),
        );
      }

      if (body.snapshotHtml !== undefined) {
        if (body.snapshotHtml !== null && typeof body.snapshotHtml !== "string") {
          return fail("Snapshot dokumen tidak valid.", 400);
        }
        assignments.push("snapshot_html = ?");
        values.push(body.snapshotHtml);
      }

      if (assignments.length === 0) {
        return fail("Tidak ada perubahan yang dikirim.", 400);
      }

      assignments.push("updated_at = datetime('now')");
      values.push(id);

      await db
        .prepare(
          `UPDATE documents SET ${assignments.join(", ")} WHERE id = ?`,
        )
        .bind(...values)
        .run();

      const saved = await db
        .prepare("SELECT * FROM documents WHERE id = ?")
        .bind(id)
        .first<DocumentRow>();

      return ok({ document: saved ? mapRow(saved) : null });
    } catch (error) {
      console.error("[documents:PATCH] gagal:", error);
      return fail("Gagal memperbarui dokumen.", 500);
    }
  },
);

/** DELETE /api/documents/[id] — hapus dokumen beserta berkas R2-nya. */
export const DELETE = withAuth<RouteContext>(
  async (_request, context, _auth) => {
    try {
      const { id } = await context.params;
      const db = await getDB();

      // Kumpulkan kunci R2 milik dokumen ini sebelum barisnya dihapus.
      const { results: files } = await db
        .prepare("SELECT r2_key FROM document_files WHERE document_id = ?")
        .bind(id)
        .all<{ r2_key: string }>();

      const keys = (files ?? []).map((f) => f.r2_key);
      if (keys.length > 0) {
        const bucket = await getBucket();
        await bucket.delete(keys);
      }

      await db.prepare("DELETE FROM documents WHERE id = ?").bind(id).run();

      return ok({ deleted: id, filesDeleted: keys.length });
    } catch (error) {
      console.error("[documents:DELETE] gagal:", error);
      return fail("Gagal menghapus dokumen.", 500);
    }
  },
);
