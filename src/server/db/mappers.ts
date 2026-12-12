export interface DocumentRow {
  id: string;
  kategori: string;
  model: string;
  model_label: string;
  nomor: string;
  pelapor: string;
  penerima: string;
  tanggal: string;
  status: string;
  data_json: string;
  snapshot_html?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentDto {
  id: string;
  category: string;
  model: string;
  modelLabel: string;
  nomor: string;
  pelapor: string;
  penerima: string;
  tanggal: string;
  status: string;
  data: Record<string, unknown>;
  snapshotHtml: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Kolom daftar arsip: sengaja tanpa `snapshot_html` yang besar.
 *
 * `data_json` tetap diambil karena app-core legacy membaca isian formulir
 * (termasuk `directSheetHTML`) dari sana saat pratinjau/cetak.
 */
export const DOCUMENT_SUMMARY_COLUMNS = [
  "id",
  "kategori",
  "model",
  "model_label",
  "nomor",
  "pelapor",
  "penerima",
  "tanggal",
  "status",
  "data_json",
  "created_at",
  "updated_at",
].join(", ");

/** Ubah baris database menjadi bentuk yang dipakai antarmuka. */
export function mapRow(row: DocumentRow): DocumentDto {
  let data: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(row.data_json || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      data = parsed as Record<string, unknown>;
    }
  } catch {
    data = {};
  }

  return {
    id: row.id,
    category: row.kategori,
    model: row.model,
    modelLabel: row.model_label,
    nomor: row.nomor,
    pelapor: row.pelapor,
    penerima: row.penerima,
    tanggal: row.tanggal,
    status: row.status,
    data,
    snapshotHtml: row.snapshot_html ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Varian ringkas untuk GET daftar: metadata + data form, tanpa snapshot. */
export function mapDocumentSummary(row: DocumentRow): DocumentDto {
  return {
    ...mapRow(row),
    snapshotHtml: null,
  };
}
