import type { Template, BlankPdf } from "@pdfme/common";

/** Kumpulan halaman field pdfme; setiap halaman berisi daftar field. */
export type PdfmePages = Template["schemas"];
export type PdfmePage = PdfmePages[number];
export type PdfmeField = PdfmePage[number];

export interface PdfmeDocumentTemplate {
  /** PDF blangko bersih tanpa nilai isian. */
  basePdfUrl?: string;
  /** Halaman kosong pdfme; dipakai kalau dokumen dibangun ulang. */
  basePdf?: BlankPdf;
  /** Ukuran halaman blangko (mm) untuk halaman tambahan seperti lampiran. */
  pageSize?: { width: number; height: number };
  /** Ubah data formulir menjadi nilai field pdfme. */
  mapInput?: (data: Record<string, unknown>) => Record<string, unknown>;
  /** Satu halaman atau lebih field pdfme. */
  fields: PdfmePages;
}
