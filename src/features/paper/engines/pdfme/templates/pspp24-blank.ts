import type { PdfmeField } from "../layout";
import { blankPaper } from "../layout";
import { PDFME_FONT_BOOKMAN } from "../fonts";
import type { PdfmeDocumentTemplate } from "./types";
import { BAWASLU_PSPP_LOGO } from "./logo";
import {
  baselineTop,
  psppFill,
  psppLine,
  psppText,
  psppTextHeight,
  str,
} from "./pspp-layout";

/** Blangko PSPP 24 resmi memakai kertas A4 mendatar (294 x 210 mm). */
const PAGE_WIDTH = 294;
const PAGE_HEIGHT = 210;

const LH = 1.38;

/** Batas kolom tabel PSPP 24 sesuai blangko resmi (mm). */
const COL_X = [
  12.74, 25.26, 55.25, 85.27, 107.77, 137.8, 162.74, 190.25, 217.77,
  245.25, 277.78,
];
const COL_W = COL_X.slice(1).map((x, index) =>
  Number((x - COL_X[index]).toFixed(2)),
);

const TABLE_X = COL_X[0];
const TABLE_TOP = 50.55;
const TABLE_Y = 73.17;
const TABLE_BOTTOM = 98.92;
const TABLE_WIDTH = 265.04;
const ROW_COUNT = 5;

/** Tebal garis tabel (mm): 0,6 pt seperti blangko resmi. */
const LINE_W = 0.21;

/**
 * Geometri baris isi buku penerimaan:
 * - tinggi baris 5,15 mm (25,75 / 5) sama seperti blangko resmi;
 * - teks rata atas 12 pt: baseline baris pertama jatuh 4,04 mm dari garis
 *   atas baris (sama seperti blangko resmi) dan baris berikutnya 4,23 mm;
 * - padding bawah sedikit negatif dikompensasi padding atas agar tinggi
 *   baris tetap 5,15 mm tanpa mengubah posisi baseline.
 */
const BODY_FONT = 12;
const BODY_LH = 1;
const ROW_H = Number(((TABLE_BOTTOM - TABLE_Y) / ROW_COUNT).toFixed(2));
const PAD_LEFT = 1.71;
const PAD_RIGHT = 0.8;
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

/** Judul kolom (11 pt) beserta baseline baris pertamanya pada blangko resmi. */
const HEADERS: Array<{
  key: string;
  content: string;
  baseline: number;
  lines: number;
}> = [
  { key: "no", content: "No", baseline: 61.88, lines: 1 },
  {
    key: "hari",
    content: "Hari,\nTanggal,\nBulan,\nTahun",
    baseline: 54.2,
    lines: 4,
  },
  {
    key: "nomor_terima",
    content: "Nomor\nTanda\nTerima\nPermohonan",
    baseline: 54.2,
    lines: 4,
  },
  { key: "pemohon", content: "Pemohon", baseline: 64.82, lines: 1 },
  {
    key: "dokumen_pemohon",
    content: "Dokumen\nyang\ndisampaikan",
    baseline: 55.63,
    lines: 3,
  },
  { key: "termohon", content: "Termohon", baseline: 64.82, lines: 1 },
  {
    key: "dokumen_termohon",
    content: "Dokumen\nyang\ndisampaikan",
    baseline: 55.63,
    lines: 3,
  },
  {
    key: "pihak_terkait",
    content: "Pihak\nTerkait (jika\nada)",
    baseline: 55.63,
    lines: 3,
  },
  {
    key: "dokumen_terkait",
    content: "Dokumen\nyang\ndisampaikan",
    baseline: 55.63,
    lines: 3,
  },
  {
    key: "keterangan",
    content: "Keterangan\n(jika ada\nproses\nperbaikan)",
    baseline: 54.2,
    lines: 4,
  },
];

const HEAD = HEADERS.map((header) => header.content.replace(/\n/g, " "));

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
  const lines = str(data.pspp24_buku)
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

export const PSPP24_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPaper(PAGE_WIDTH, PAGE_HEIGHT, [0, 0, 0, 0]),
  mapInput: (data) => ({
    nomor: str(data.nomor),
    pspp24_buku: JSON.stringify(buildRows(data)),
  }),
  fields: [
    [
      {
        name: "s24_logo",
        type: "image",
        position: { x: 12.7, y: 12.68 },
        width: 75.27,
        height: 20.34,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,

      T("s24_judul", "BUKU PENERIMAAN PERMOHONAN", 0.55, 44.94, PAGE_WIDTH, {
        align: "center",
      }),

      ...HEADERS.map((header, index) =>
        T(
          `s24_head_${header.key}`,
          header.content,
          COL_X[index],
          header.baseline,
          COL_W[index],
          {
            fontSize: 11,
            align: "center",
            lines: header.lines,
          },
        ),
      ),

      // Garis kepala tabel digambar manual dengan konvensi yang sama seperti
      // border sel pdfme (mengisi ke dalam kotak) agar garis menyambung mulus.
      psppFill("s24_garis_atas", TABLE_X, TABLE_TOP, TABLE_WIDTH, LINE_W, "#000000"),
      ...COL_X.map((x, index) =>
        psppFill(
          `s24_garis_kepala_${index}`,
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
        name: "pspp24_buku",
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
          fontSize: 11,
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
            COL_X.map((_, index) => [String(index), "left"]),
          ),
          verticalAlignment: Object.fromEntries(
            COL_X.map((_, index) => [String(index), "top"]),
          ),
        },
        required: false,
        readOnly: false,
      } as PdfmeField,
    ],
  ],
};
