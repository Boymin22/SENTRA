import type { Template, BlankPdf } from "@pdfme/common";

export interface PdfmeDocumentTemplate {
  /** PDF blangko bersih tanpa nilai isian. */
  basePdfUrl?: string;
  /** Halaman kosong pdfme; dipakai kalau dokumen dibangun ulang. */
  basePdf?: BlankPdf;
  /** Ubah data formulir menjadi nilai field pdfme. */
  mapInput?: (data: Record<string, unknown>) => Record<string, unknown>;
  fields: Template["schemas"][number];
}
