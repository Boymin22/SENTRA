import type { BlankPdf } from "@pdfme/common";
import { PDFME_FONT_BOOKMAN } from "../fonts";
import { blankPaper, textField, type PdfmeField } from "../layout";

/** Ukuran halaman blangko PSPP (210 x 294 mm), sesuai contoh resmi. */
export const PSPP_WIDTH = 210;
export const PSPP_HEIGHT = 294;
export const PSPP_PADDING: [number, number, number, number] = [0, 0, 0, 0];

/** Tinggi satu baris 12pt dengan lineHeight 1.2 (mm). */
export const PSPP_LINE = 5.08;

export function blankPspp(): BlankPdf {
  return blankPaper(PSPP_WIDTH, PSPP_HEIGHT, PSPP_PADDING);
}

export function psppText(
  name: string,
  content: string,
  x: number,
  y: number,
  width: number,
  options: {
    fontSize?: number;
    height?: number;
    italic?: boolean;
    bold?: boolean;
    align?: "left" | "center" | "right" | "justify";
    lineHeight?: number;
    underline?: boolean;
    valign?: "top" | "middle" | "bottom";
  } = {},
): PdfmeField {
  return textField(name, content, x, y, width, options.height ?? 5.4, {
    bookman: true,
    italic: options.italic,
    bold: options.bold,
    fontSize: options.fontSize ?? 12,
    lineHeight: options.lineHeight ?? 1.2,
    align: options.align ?? "left",
    valign: options.valign ?? "top",
    underline: options.underline,
  });
}

/** Field isian tunggal tanpa garis bawah; tinggi mengembang bila teks panjang. */
export function psppInput(
  name: string,
  x: number,
  y: number,
  width: number,
  options: {
    fontSize?: number;
    height?: number;
    align?: "left" | "center" | "right";
    lineHeight?: number;
    valign?: "top" | "middle" | "bottom";
  } = {},
): PdfmeField {
  return textField(name, "", x, y, width, options.height ?? 5.2, {
    bookman: true,
    fontSize: options.fontSize ?? 12,
    lineHeight: options.lineHeight ?? 1.2,
    align: options.align ?? "left",
    valign: options.valign ?? "top",
    overflow: "expand",
    readOnly: false,
  });
}

/** Paragraf dengan placeholder {variabel} yang mengalir dan menambah tinggi. */
export function psppParagraph({
  name,
  text,
  variables,
  sample,
  x,
  y,
  width,
  height,
  fontSize = 12,
  lineHeight = 1.2,
  align = "justify",
}: {
  name: string;
  text: string;
  variables: string[];
  sample: Record<string, string>;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize?: number;
  lineHeight?: number;
  align?: "left" | "center" | "right" | "justify";
}): PdfmeField {
  return {
    name,
    type: "multiVariableText",
    text,
    variables,
    content: JSON.stringify(sample),
    position: { x, y },
    width,
    height,
    fontSize,
    fontName: PDFME_FONT_BOOKMAN,
    fontColor: "#000000",
    alignment: align,
    verticalAlignment: "top",
    lineHeight,
    overflow: "expand",
    required: false,
    readOnly: false,
  } as PdfmeField;
}

/** Kotak resmi (meterai/tanda tangan) tanpa isian. */
export function psppBox(
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  borderWidth = 0.27,
): PdfmeField {
  return {
    name,
    type: "rectangle",
    position: { x, y },
    width,
    height,
    color: "",
    borderColor: "#000000",
    borderWidth,
  } as PdfmeField;
}

/** Isi warna kotak (mis. latar header tabel PSPP 3). */
export function psppFill(
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
  borderWidth = 0,
): PdfmeField {
  return {
    name,
    type: "rectangle",
    position: { x, y },
    width,
    height,
    color,
    borderColor: borderWidth > 0 ? "#000000" : "",
    borderWidth,
  } as PdfmeField;
}

/** Garis tipis solid untuk border tabel/kotak resmi. */
export function psppLine(
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  thickness = 0.18,
): PdfmeField {
  if (height <= 0.5) {
    return psppFill(name, x, y - thickness / 2, width, thickness, "#000000");
  }
  return psppFill(
    name,
    x - thickness / 2,
    y,
    thickness,
    height,
    "#000000",
  );
}

/** Teks dinamis tanpa variabel (mis. daftar bernomor) yang tingginya mengembang. */
export function psppExpandText(
  name: string,
  content: string,
  x: number,
  y: number,
  width: number,
  height: number,
  options: {
    fontSize?: number;
    lineHeight?: number;
    align?: "left" | "center" | "right" | "justify";
  } = {},
): PdfmeField {
  return textField(name, content, x, y, width, height, {
    bookman: true,
    fontSize: options.fontSize ?? 12,
    lineHeight: options.lineHeight ?? 1.2,
    align: options.align ?? "left",
    valign: "top",
    overflow: "expand",
    readOnly: false,
  });
}

export function str(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Tinggi terukur pdfme untuk sejumlah baris teks Bookman (mm).
 * Baris pertama memakai tinggi ascent font, baris berikutnya 1 em.
 * Dipakai sebagai tinggi field agar penambahan baris menggeser field
 * berikutnya tepat satu baris.
 */
export function psppTextHeight(
  lines: number,
  fontSize = 12,
  lineHeight = 1.2,
) {
  const pt =
    (0.717 * fontSize + Math.max(0, lines - 1) * fontSize) * lineHeight;
  return (pt * 25.4) / 72;
}

/**
 * Posisi atas field agar baseline teks jatuh di baseline target (mm).
 * Metrik ascent URW Bookman Light = 717/1000 em.
 */
export function baselineTop(
  baseline: number,
  fontSize = 12,
  lineHeight = 1.2,
) {
  const ascentPt = 0.717 * fontSize;
  const halfLeadPt = ((lineHeight - 1) * fontSize) / 2;
  return baseline - (ascentPt + halfLeadPt) * (25.4 / 72);
}

/** Buang awalan "Pasuruan," agar tanggal bisa berdiri sendiri. */
export function tanggalTanpaKota(value: unknown) {
  return str(value).replace(/^pasuruan\s*,?\s*/i, "");
}
