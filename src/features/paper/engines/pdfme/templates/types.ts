import type { Template } from "@pdfme/common";

export interface PdfmeDocumentTemplate {
  /** PDF blangko bersih tanpa nilai isian. */
  basePdfUrl: string;
  /** Ubah data formulir menjadi nilai field pdfme. */
  mapInput?: (data: Record<string, unknown>) => Record<string, unknown>;
  fields: Template["schemas"][number];
}
