import type { PdfmeField } from "../layout";
import { blankPaper } from "../layout";
import { PDFME_FONT_BOOKMAN } from "../fonts";
import type { PdfmeDocumentTemplate } from "./types";
import { BAWASLU_PSPP_LOGO } from "./logo";
import {
  baselineTop,
  psppFill,
  psppText,
  psppTextHeight,
  str,
} from "./pspp-layout";

/** Blangko PSPP 25 resmi memakai kertas A4 mendatar (294 x 210 mm). */
const PAGE_WIDTH = 294;
const PAGE_HEIGHT = 210;

const LH = 1.38;

/** Batas kolom tabel PSPP 25 sesuai blangko resmi (mm). */
const COL_X = [
  27.023, 42.051, 79.551, 109.502, 137.654, 165.982, 200.519, 230.576,
  267.582,
];
const COL_W = COL_X.slice(1).map((x, index) =>
  Number((x - COL_X[index]).toFixed(3)),
);

const TABLE_X = COL_X[0];
const TABLE_TOP = 49.107;
const TABLE_Y = 67.981;
const TABLE_BOTTOM = 93.698;
const TABLE_WIDTH = Number(
  (COL_X[COL_X.length - 1] - COL_X[0]).toFixed(3),
);
const ROW_COUNT = 5;

/** Tebal garis tabel (mm): 0,6 pt seperti blangko resmi. */
const LINE_W = 0.21;

/**
 * Geometri baris isi buku register:
 * - tinggi baris 5,1434 mm (25,717 / 5) sama seperti blangko resmi;
 * - teks rata atas 12 pt: baseline baris pertama jatuh 4,04 mm dari garis
 *   atas baris seperti blangko resmi;
 * - padding bawah sedikit negatif dikompensasi padding atas agar tinggi
 *   baris tetap 5,1434 mm tanpa mengubah posisi baseline;
 * - padding kanan 1,92 mm memperhitungkan border kiri 0,21 mm sehingga
 *   nomor urut yang rata tengah jatuh di tengah kolom.
 */
const BODY_FONT = 12;
const BODY_LH = 1;
const ROW_H = Number(((TABLE_BOTTOM - TABLE_Y) / ROW_COUNT).toFixed(4));
const PAD_LEFT = 1.71;
const PAD_RIGHT = 1.92;
const PAD_TOP = 0.7946;
const PAD_BOTTOM = Number(
  (ROW_H - (BODY_FONT * 25.4) / 72 - LINE_W - PAD_TOP).toFixed(4),
);

function T(
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    fontSize?: number;
    lineHeight?: number;
    align?: "left" | "center" | "right" | "justify";
    lines?: number;
  } = {},
) {
  const fontSize = options.fontSize ?? 12;
  const lineHeight = options.lineHeight ?? LH;
  return psppText(
    name,
    content,
    x,
    baselineTop(baseline, fontSize, lineHeight),
    width,
    {
      fontSize,
      lineHeight,
      align: options.align,
      height: psppTextHeight(options.lines ?? 1, fontSize, lineHeight) + 0.02,
    },
  );
}

/**
 * Judul kolom (12 pt) ditulis per baris dengan baseline persis seperti
 * blangko resmi karena jarak antarbaris tiap kolom tidak seragam.
 */
const HEADERS: Array<{
  key: string;
  lines: Array<{ text: string; baseline: number }>;
}> = [
  { key: "no", lines: [{ text: "No", baseline: 58.068 }] },
  {
    key: "nomor_terima",
    lines: [
      { text: "Nomor Tanda", baseline: 53.164 },
      { text: "Terima", baseline: 58.05 },
      { text: "Permohonan", baseline: 63.959 },
    ],
  },
  {
    key: "nomor_register",
    lines: [
      { text: "Nomor", baseline: 55.563 },
      { text: "Register", baseline: 61.419 },
    ],
  },
  {
    key: "tanggal_register",
    lines: [
      { text: "Tanggal", baseline: 55.563 },
      { text: "Register", baseline: 61.419 },
    ],
  },
  { key: "pemohon", lines: [{ text: "Pemohon", baseline: 58.068 }] },
  { key: "termohon", lines: [{ text: "Termohon", baseline: 58.068 }] },
  {
    key: "pihak_terkait",
    lines: [
      { text: "Pihak", baseline: 53.164 },
      { text: "Terkait (Jika", baseline: 58.156 },
      { text: "ada)", baseline: 63.095 },
    ],
  },
  { key: "keterangan", lines: [{ text: "Keterangan", baseline: 58.068 }] },
];

const HEAD = HEADERS.map((header) =>
  header.lines.map((line) => line.text).join(" "),
);

const EMPTY_CELLS = Array.from({ length: HEAD.length - 1 }, () => "");

const SAMPLE_ROWS = [
  ["1", ...EMPTY_CELLS],
  ["2", ...EMPTY_CELLS],
  ["3", ...EMPTY_CELLS],
  ["4", ...EMPTY_CELLS],
  ["dst", ...EMPTY_CELLS],
];

/** Nomor baris sisa tabel: 1..4 lalu "dst" seperti blangko resmi. */
function rowLabel(index: number) {
  return index < ROW_COUNT - 1 ? String(index + 1) : "dst";
}

function buildRows(data: Record<string, unknown>) {
  const lines = str(data.pspp25_register)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return SAMPLE_ROWS;
  const rows = lines.map((line, index) => {
    const parts = line.split("|").map((part) => part.trim());
    return [String(index + 1), ...EMPTY_CELLS.map((_, i) => parts[i] || "")];
  });
  while (rows.length < ROW_COUNT) {
    rows.push([rowLabel(rows.length), ...EMPTY_CELLS]);
  }
  return rows;
}

export const PSPP25_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPaper(PAGE_WIDTH, PAGE_HEIGHT, [0, 0, 0, 0]),
  mapInput: (data) => ({
    nomor: str(data.nomor),
    pspp25_register: JSON.stringify(buildRows(data)),
  }),
  fields: [
    [
      {
        name: "s25_logo",
        type: "image",
        position: { x: 12.7, y: 12.68 },
        width: 77.26,
        height: 20.88,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,

      T(
        "s25_judul",
        "BUKU REGISTER PERMOHONAN PENYELESAIAN SENGKETA",
        0.55,
        43.515,
        PAGE_WIDTH,
        { align: "center" },
      ),

      ...HEADERS.flatMap((header, index) =>
        header.lines.map((line, lineIndex) =>
          T(
            `s25_head_${header.key}_${lineIndex}`,
            line.text,
            COL_X[index],
            line.baseline,
            COL_W[index],
            { align: "center" },
          ),
        ),
      ),

      // Garis kepala tabel digambar manual dengan konvensi yang sama seperti
      // border sel pdfme (mengisi ke dalam kotak) agar garis menyambung mulus.
      psppFill("s25_garis_atas", TABLE_X, TABLE_TOP, TABLE_WIDTH, LINE_W, "#000000"),
      ...COL_X.map((x, index) =>
        psppFill(
          `s25_garis_kepala_${index}`,
          index === COL_X.length - 1 ? x - LINE_W : x,
          TABLE_TOP,
          LINE_W,
          TABLE_Y - TABLE_TOP,
          "#000000",
        ),
      ),

      // Judul kolom digambar sebagai teks statis di atas, jadi tabel pdfme
      // hanya memuat baris isi (showHead: false). Garis grid mengikuti
      // pertumbuhan baris saat sel terisi.
      {
        name: "pspp25_register",
        type: "table",
        position: { x: TABLE_X, y: TABLE_Y },
        width: TABLE_WIDTH,
        height: Number((ROW_H * ROW_COUNT).toFixed(2)),
        content: JSON.stringify(SAMPLE_ROWS),
        showHead: false,
        repeatHead: false,
        head: HEAD,
        headWidthPercentages: COL_W.map((w) => (w / TABLE_WIDTH) * 100),
        tableStyles: { borderColor: "#000000", borderWidth: LINE_W },
        headStyles: {
          fontName: PDFME_FONT_BOOKMAN,
          fontSize: 12,
          lineHeight: LH,
          alignment: "center",
          verticalAlignment: "middle",
          fontColor: "#000000",
          backgroundColor: "",
          borderColor: "#000000",
          borderWidth: { top: 0, right: 0, bottom: 0, left: 0 },
          padding: { top: 0, right: 0, bottom: 0, left: 0 },
        },
        bodyStyles: {
          fontName: PDFME_FONT_BOOKMAN,
          fontSize: BODY_FONT,
          lineHeight: BODY_LH,
          alignment: "left",
          verticalAlignment: "top",
          fontColor: "#000000",
          backgroundColor: "",
          borderColor: "#000000",
          borderWidth: { top: LINE_W, right: 0, bottom: 0, left: LINE_W },
          padding: {
            top: PAD_TOP,
            right: PAD_RIGHT,
            bottom: PAD_BOTTOM,
            left: PAD_LEFT,
          },
          alternateBackgroundColor: "",
        },
        columnStyles: {
          alignment: Object.fromEntries(
            COL_W.map((_, index) => [
              String(index),
              index === 0 ? "center" : "left",
            ]),
          ),
          verticalAlignment: Object.fromEntries(
            COL_W.map((_, index) => [String(index), "top"]),
          ),
        },
        required: false,
        readOnly: false,
      } as PdfmeField,
    ],
  ],
};
