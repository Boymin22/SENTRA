import { B1_BLANK_TEMPLATE } from "./b1-blank";
import { B3_BLANK_TEMPLATE } from "./b3-blank";
import { B4_BLANK_TEMPLATE } from "./b4-blank";
import type { PdfmeDocumentTemplate } from "./types";

export type { PdfmeDocumentTemplate };

/** Template pdfme yang sudah tersedia di aplikasi baru. */
export const PDFME_TEMPLATES: Record<string, PdfmeDocumentTemplate> = {
  B1: B1_BLANK_TEMPLATE,
  B3: B3_BLANK_TEMPLATE,
  B4: B4_BLANK_TEMPLATE,
};

export function getPdfmeTemplateDefinition(model: string) {
  return PDFME_TEMPLATES[model];
}
