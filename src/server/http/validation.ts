/** Batas panjang dasar untuk kolom teks dokumen. */
export const FIELD_LIMITS = {
  id: 120,
  nomor: 200,
  pelapor: 200,
  penerima: 200,
  model: 40,
  modelLabel: 200,
  tanggal: 120,
  status: 20,
  kategori: 20,
} as const;

/** Rapikan spasi berlebih, trim, lalu potong agar tidak melebihi kolom. */
export function trimText(value: unknown, maxLength: number): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/** Kembalikan kategori yang dikenal, atau null bila nilainya tidak valid. */
export function normalizeCategory(
  value: unknown,
): "pelanggaran" | "sengketa" | null {
  const kategori = trimText(value, FIELD_LIMITS.kategori).toLowerCase();
  if (kategori === "pelanggaran" || kategori === "sengketa") return kategori;
  return null;
}

/** Kembalikan status yang dikenal (huruf besar), atau null bila tidak valid. */
export function normalizeStatus(value: unknown): string | null {
  const status = trimText(value, FIELD_LIMITS.status).toUpperCase();
  if (status === "DRAF" || status === "PROSES" || status === "SELESAI") {
    return status;
  }
  return null;
}
