import { B3_PDFME_TEMPLATE } from "./b3";
import { B4_PDFME_TEMPLATE } from "./b4";
import type { PdfmeDocumentTemplate } from "./types";

export type { PdfmeDocumentTemplate };

/** Template pdfme yang sudah tersedia di aplikasi baru. */
export const PDFME_TEMPLATES: Record<string, PdfmeDocumentTemplate> = {
  B3: B3_PDFME_TEMPLATE,
  B4: B4_PDFME_TEMPLATE,
};

export function getPdfmeTemplateDefinition(model: string) {
  return PDFME_TEMPLATES[model];
}
