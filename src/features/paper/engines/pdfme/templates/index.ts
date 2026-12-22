import { B1_BLANK_TEMPLATE } from "./b1-blank";
import { B3_BLANK_TEMPLATE } from "./b3-blank";
import { B3_1_BLANK_TEMPLATE } from "./b3-1-blank";
import { B4_BLANK_TEMPLATE } from "./b4-blank";
import { PSPP1_BLANK_TEMPLATE } from "./pspp1-blank";
import { PSPP2_BLANK_TEMPLATE } from "./pspp2-blank";
import { PSPP3_BLANK_TEMPLATE } from "./pspp3-blank";
import { PSPP4_BLANK_TEMPLATE } from "./pspp4-blank";
import { PSPP5_BLANK_TEMPLATE } from "./pspp5-blank";
import { PSPP6_BLANK_TEMPLATE } from "./pspp6-blank";
import { PSPP7_BLANK_TEMPLATE } from "./pspp7-blank";
import { PSPP10_BLANK_TEMPLATE } from "./pspp10-blank";
import { PSPP11_BLANK_TEMPLATE } from "./pspp11-blank";
import { PSPP12_BLANK_TEMPLATE } from "./pspp12-blank";
import { PSPP13_BLANK_TEMPLATE } from "./pspp13-blank";
import { PSPP14_BLANK_TEMPLATE } from "./pspp14-blank";
import { PSPP15_BLANK_TEMPLATE } from "./pspp15-blank";
import { PSPP16_BLANK_TEMPLATE } from "./pspp16-blank";
import { PSPP17_BLANK_TEMPLATE } from "./pspp17-blank";
import { PSPP18_BLANK_TEMPLATE } from "./pspp18-blank";
import { PSPP19_BLANK_TEMPLATE } from "./pspp19-blank";
import { PSPP20_BLANK_TEMPLATE } from "./pspp20-blank";
import { PSPP21_BLANK_TEMPLATE } from "./pspp21-blank";
import { PSPP22_BLANK_TEMPLATE } from "./pspp22-blank";
import { PSPP23_BLANK_TEMPLATE } from "./pspp23-blank";
import { PSPP24_BLANK_TEMPLATE } from "./pspp24-blank";
import { PSPP25_BLANK_TEMPLATE } from "./pspp25-blank";
import { PSPP26_BLANK_TEMPLATE } from "./pspp26-blank";
import { PSPP27_BLANK_TEMPLATE } from "./pspp27-blank";
import type { PdfmeDocumentTemplate } from "./types";

export type { PdfmeDocumentTemplate };

/** Template pdfme yang tersedia di aplikasi. */
export const PDFME_TEMPLATES: Record<string, PdfmeDocumentTemplate> = {
  B1: B1_BLANK_TEMPLATE,
  B3: B3_BLANK_TEMPLATE,
  B3_1: B3_1_BLANK_TEMPLATE,
  B4: B4_BLANK_TEMPLATE,
  PSPP1: PSPP1_BLANK_TEMPLATE,
  PSPP2: PSPP2_BLANK_TEMPLATE,
  PSPP3: PSPP3_BLANK_TEMPLATE,
  PSPP4: PSPP4_BLANK_TEMPLATE,
  PSPP5: PSPP5_BLANK_TEMPLATE,
  PSPP6: PSPP6_BLANK_TEMPLATE,
  PSPP7: PSPP7_BLANK_TEMPLATE,
  PSPP10: PSPP10_BLANK_TEMPLATE,
  PSPP11: PSPP11_BLANK_TEMPLATE,
  PSPP12: PSPP12_BLANK_TEMPLATE,
  PSPP13: PSPP13_BLANK_TEMPLATE,
  PSPP14: PSPP14_BLANK_TEMPLATE,
  PSPP15: PSPP15_BLANK_TEMPLATE,
  PSPP16: PSPP16_BLANK_TEMPLATE,
  PSPP17: PSPP17_BLANK_TEMPLATE,
  PSPP18: PSPP18_BLANK_TEMPLATE,
  PSPP19: PSPP19_BLANK_TEMPLATE,
  PSPP20: PSPP20_BLANK_TEMPLATE,
  PSPP21: PSPP21_BLANK_TEMPLATE,
  PSPP22: PSPP22_BLANK_TEMPLATE,
  PSPP23: PSPP23_BLANK_TEMPLATE,
  PSPP24: PSPP24_BLANK_TEMPLATE,
  PSPP25: PSPP25_BLANK_TEMPLATE,
  PSPP26: PSPP26_BLANK_TEMPLATE,
  PSPP27: PSPP27_BLANK_TEMPLATE,
};

export function getPdfmeTemplateDefinition(model: string) {
  return PDFME_TEMPLATES[model];
}
