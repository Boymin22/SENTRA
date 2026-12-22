import type { PdfmeField } from "../layout";
import { PDFME_FONT_BOOKMAN } from "../fonts";
import type { PdfmeDocumentTemplate } from "./types";
import { BAWASLU_PSPP_LOGO } from "./logo";
import { PSPP27_LEGALISASI_IMAGE } from "./pspp27-legalisasi";
import {
  baselineTop,
  blankPspp,
  psppFill,
  psppText,
  psppTextHeight,
  str,
} from "./pspp-layout";

const PAGE_WIDTH = 210;
const LH = 1.2;

/** Batas kolom tabel PSPP 27 sesuai blangko resmi (mm). */
const COL_X = [
  12.7, 22.1192, 45.2967, 69.6383, 89.1822, 109.22, 130.5631, 156.6686,
  175.6481, 199.2489,
];
const COL_W = COL_X.slice(1).map((x, index) =>
  Number((x - COL_X[index]).toFixed(4)),
);

const TABLE_X = COL_X[0];
const TABLE_TOP = 49.0891;
const TABLE_Y = 58.1908;
const TABLE_BOTTOM = 72.7958;
const TABLE_WIDTH = Number(
  (COL_X[COL_X.length - 1] - COL_X[0]).toFixed(4),
);
const ROW_COUNT = 3;

/** Tebal garis tabel (mm): 0,5 pt seperti blangko resmi. */
const LINE_W = 0.18;

/**
 * Geometri baris isi buku pencatatan:
 * - tinggi baris 4,8683 mm (14,605 / 3) sama seperti blangko resmi;
 * - teks 10 pt rata atas dengan baseline pertama 3,7747 mm dari garis atas
 *   baris seperti blangko resmi;
 * - padding bawah kecil dikompensasi padding atas agar tinggi baris tetap
 *   4,8683 mm tanpa mengubah posisi baseline.
 */
const BODY_FONT = 10;
const BODY_LH = 1;
const ROW_H = Number(((TABLE_BOTTOM - TABLE_Y) / ROW_COUNT).toFixed(4));
const PAD_LEFT = 1;
const PAD_RIGHT = 1;
const PAD_TOP = 1.0653;
const PAD_BOTTOM = 0.0952;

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
 * Judul kolom (10 pt) ditulis per baris dengan baseline persis seperti
 * blangko resmi karena posisi baris tiap kolom tidak seragam.
 */
const HEADERS: Array<{
  key: string;
  lines: Array<{ text: string; baseline: number }>;
}> = [
  { key: "no", lines: [{ text: "No", baseline: 54.9805 }] },
  {
    key: "nomor_pencatatan",
    lines: [
      { text: "Nomor", baseline: 52.8638 },
      { text: "Pencatatan", baseline: 57.0972 },
    ],
  },
  {
    key: "tanggal_penerimaan",
    lines: [
      { text: "Tanggal", baseline: 52.8638 },
      { text: "Penerimaan", baseline: 57.0972 },
    ],
  },
  {
    key: "perihal_sengketa",
    lines: [
      { text: "Perihal", baseline: 52.8638 },
      { text: "sengketa", baseline: 57.0972 },
    ],
  },
  { key: "pemohon", lines: [{ text: "Pemohon", baseline: 54.9805 }] },
  { key: "termohon", lines: [{ text: "Termohon", baseline: 54.9805 }] },
  {
    key: "hasil_penyelesaian",
    lines: [
      { text: "Hasil", baseline: 52.8638 },
      { text: "Penyelesaian", baseline: 57.0972 },
    ],
  },
  { key: "putusan", lines: [{ text: "Putusan", baseline: 54.9805 }] },
  { key: "keterangan", lines: [{ text: "Keterangan", baseline: 54.9805 }] },
];

const HEAD = HEADERS.map((header) =>
  header.lines.map((line) => line.text).join(" "),
);

const EMPTY_CELLS = Array.from({ length: HEAD.length - 1 }, () => "");

const SAMPLE_ROWS = Array.from({ length: ROW_COUNT }, (_, index) => [
  String(index + 1),
  ...EMPTY_CELLS,
]);

function buildRows(data: Record<string, unknown>) {
  const lines = str(data.pspp27_buku)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return SAMPLE_ROWS;
  const rows = lines.map((line, index) => {
    const parts = line.split("|").map((part) => part.trim());
    return [String(index + 1), ...EMPTY_CELLS.map((_, i) => parts[i] || "")];
  });
  while (rows.length < ROW_COUNT) {
    rows.push([String(rows.length + 1), ...EMPTY_CELLS]);
  }
  return rows;
}

export const PSPP27_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => ({
    nomor: str(data.nomor),
    pspp27_buku: JSON.stringify(buildRows(data)),
  }),
  fields: [
    [
      {
        name: "s27_logo",
        type: "image",
        position: { x: 12.7, y: 12.6824 },
        width: 73.8187,
        height: 20.3377,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,

      T(
        "s27_judul",
        "BUKU PENCATATAN PENYELESAIAN SENGKETA ANTARPESERTA PEMILU",
        0,
        43.515,
        PAGE_WIDTH,
        { align: "center" },
      ),

      ...HEADERS.flatMap((header, index) =>
        header.lines.map((line, lineIndex) =>
          T(
            `s27_head_${header.key}_${lineIndex}`,
            line.text,
            COL_X[index],
            line.baseline,
            COL_W[index],
            { fontSize: 10, align: "center" },
          ),
        ),
      ),

      // Garis kepala tabel digambar manual dengan konvensi yang sama seperti
      // border sel pdfme (mengisi ke dalam kotak) agar garis menyambung mulus.
      psppFill("s27_garis_atas", TABLE_X, TABLE_TOP, TABLE_WIDTH, LINE_W, "#000000"),
      ...COL_X.map((x, index) =>
        psppFill(
          `s27_garis_kepala_${index}`,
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
        name: "pspp27_buku",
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
          fontSize: BODY_FONT,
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

      {
        name: "s27_legalisasi",
        type: "image",
        position: { x: 12.8235, y: 154.9577 },
        width: 45.4907,
        height: 26.476,
        content: PSPP27_LEGALISASI_IMAGE,
        objectFit: "contain",
      } as PdfmeField,

      T(
        "s27_ketua_1",
        "KETUA BADAN PENGAWAS PEMILIHAN",
        100.259,
        86.589,
        109.74,
      ),
      T(
        "s27_ketua_2",
        "UMUM REPUBLIK INDONESIA,",
        100.259,
        92.428,
        109.74,
      ),
      T("s27_ttd", "ttd.", 101.635, 109.908, 60),
      T("s27_nama_ketua", "RAHMAT BAGJA", 101.635, 123.596, 100),

      T(
        "s27_nases_1",
        "Sesuai dengan naskah aslinya",
        12.735,
        137.284,
        180,
      ),
      T(
        "s27_nases_2",
        "SEKRETARIAT JENDERAL",
        12.735,
        143.122,
        180,
      ),
      T(
        "s27_nases_3",
        "BADAN PENGAWAS PEMILIHAN UMUM",
        12.735,
        148.96,
        180,
      ),
      T(
        "s27_nases_4",
        "Kepala Biro Hukum dan Humas",
        12.735,
        154.799,
        180,
      ),
      T(
        "s27_nama_nases",
        "Agung Bagus Gede Bhayu Indra Atmaja",
        12.735,
        183.991,
        180,
      ),
    ],
  ],
};
