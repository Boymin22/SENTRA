import type { BlankPdf, Template } from "@pdfme/common";
import {
  PDFME_FONT,
  PDFME_FONT_BOOKMAN,
  PDFME_FONT_BOOKMAN_DEMI,
  PDFME_FONT_BOOKMAN_ITALIC,
  PDFME_FONT_BOLD,
  PDFME_FONT_SERIF,
  PDFME_FONT_SERIF_BOLD,
} from "./fonts";
import { BAWASLU_HEADER_LOGO } from "./templates/logo";

export const F4_WIDTH = 215;
export const F4_HEIGHT = 330;
/** [atas, kanan, bawah, kiri] dalam milimeter. */
export const F4_PADDING: [number, number, number, number] = [18, 20, 18, 22];

export type PdfmeField = Template["schemas"][number][number];
export type StaticPdfmeField = NonNullable<BlankPdf["staticSchema"]>[number];

interface TextOptions {
  fontSize?: number;
  bold?: boolean;
  serif?: boolean;
  align?: "left" | "center" | "right" | "justify";
  valign?: "top" | "middle" | "bottom";
  lineHeight?: number;
  overflow?: "visible" | "expand";
  readOnly?: boolean;
  underline?: boolean;
  italic?: boolean;
  /** Font Bookman (dipakai blangko PSPP). */
  bookman?: boolean;
  /** Garis bawah tipis ala isian formulir. */
  bottomBorder?: boolean;
  /** Jarak antarkarakter dalam point (dipakai untuk menyesuaikan lebar baris). */
  characterSpacing?: number;
}

function fontNameFor(options: TextOptions) {
  if (options.bookman) {
    if (options.bold) return PDFME_FONT_BOOKMAN_DEMI;
    if (options.italic) return PDFME_FONT_BOOKMAN_ITALIC;
    return PDFME_FONT_BOOKMAN;
  }
  if (options.serif) {
    return options.bold ? PDFME_FONT_SERIF_BOLD : PDFME_FONT_SERIF;
  }
  return options.bold ? PDFME_FONT_BOLD : PDFME_FONT;
}

export function textField(
  name: string,
  content: string,
  x: number,
  y: number,
  width: number,
  height: number,
  options: TextOptions = {},
): PdfmeField {
  return {
    name,
    type: "text",
    content,
    position: { x, y },
    width,
    height,
    fontSize: options.fontSize ?? 12,
    fontName: fontNameFor(options),
    fontColor: "#000000",
    alignment: options.align ?? "left",
    verticalAlignment: options.valign ?? "middle",
    lineHeight: options.lineHeight ?? 1.35,
    ...(options.characterSpacing ? { characterSpacing: options.characterSpacing } : {}),
    ...(options.overflow ? { overflow: options.overflow } : {}),
    ...(options.readOnly ? { readOnly: true } : {}),
    ...(options.underline ? { underline: true } : {}),
    ...(options.bottomBorder
      ? {
          borderColor: "#000000",
          borderWidth: { top: 0, right: 0, bottom: 0.25, left: 0 },
        }
      : {}),
  };
}

export function blankPaper(
  width: number,
  height: number,
  padding: [number, number, number, number],
  staticSchema: StaticPdfmeField[] = [],
): BlankPdf {
  return {
    width,
    height,
    padding,
    staticSchema,
  };
}

export function blankF4(staticSchema: StaticPdfmeField[] = []): BlankPdf {
  return blankPaper(F4_WIDTH, F4_HEIGHT, F4_PADDING, staticSchema);
}

/** Kop resmi sebagai field biasa supaya bisa diedit di Designer. */
export function headerFields(
  model: string,
  boxX: number,
  boxWidth: number,
): PdfmeField[] {
  return [
    {
      name: "kop_logo",
      type: "image",
      position: { x: 22, y: 18 },
      width: 41,
      height: 9.6,
      content: BAWASLU_HEADER_LOGO,
      objectFit: "contain",
    } as PdfmeField,
    {
      name: "kop_kotak",
      type: "rectangle",
      position: { x: boxX, y: 19.6 },
      width: boxWidth,
      height: 8.8,
      color: "",
      borderColor: "#000000",
      borderWidth: 0.3,
    } as PdfmeField,
    textField(
      "kop_model",
      `FORMULIR MODEL ${model}`,
      boxX,
      19.8,
      boxWidth,
      8.4,
      { fontSize: 10.5, bold: true, align: "center" },
    ),
  ];
}

export function tableStyles() {
  const border = { top: 0.3, right: 0.3, bottom: 0.3, left: 0.3 };
  const padding = { top: 1.2, right: 1.5, bottom: 1.2, left: 1.5 };

  return {
    tableStyles: { borderColor: "#000000", borderWidth: 0.3 },
    headStyles: {
      fontName: PDFME_FONT,
      fontSize: 11,
      lineHeight: 1.2,
      alignment: "center" as const,
      verticalAlignment: "middle" as const,
      fontColor: "#000000",
      backgroundColor: "",
      borderColor: "#000000",
      borderWidth: border,
      padding,
    },
    bodyStyles: {
      fontName: PDFME_FONT,
      fontSize: 11,
      lineHeight: 1.2,
      alignment: "left" as const,
      verticalAlignment: "middle" as const,
      fontColor: "#000000",
      backgroundColor: "",
      borderColor: "#000000",
      borderWidth: border,
      padding,
      alternateBackgroundColor: "",
    },
  };
}
