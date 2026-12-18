import type { PdfmeField } from "../layout";
import { PDFME_FONT_BOOKMAN } from "../fonts";
import {
  psppFill,
  psppLine,
  psppText,
  str,
} from "./pspp-layout";

export const PSPP_DOKUMEN_TETAP = [
  "Permohonan Pemohon",
  "Kartu Tanda Penduduk Pemohon",
  "Objek Sengketa",
  "Alat Bukti",
  "Daftar Alat Bukti",
  "Surat Kuasa Khusus",
  "Kartu Tanda Penduduk Kuasa Hukum",
  "Kartu Advokat",
  "Berita Acara Sumpah Advokat/Surat Keterangan Sumpah",
];

function headerText(
  name: string,
  content: string,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  return psppText(name, content, x, y + 0.97, width, {
    fontSize: 9,
    height,
    align: "center",
    valign: "middle",
    lineHeight: 1.2,
  });
}

/** Header tabel dua tingkat (No, Jenis Dokumen, Jumlah Cetak/Digital, Keterangan). */
export function psppDocumentHeaderFields(
  prefix: string,
  topY: number,
): PdfmeField[] {
  const splitY = topY + 4.92;
  const headerHeight = 13.67;
  return [
    psppFill(
      `${prefix}_header_bg`,
      25.4,
      topY,
      160.02,
      headerHeight,
      "#B6DDE8",
      0.18,
    ),
    psppLine(`${prefix}_head_v1`, 35.42, topY, 0, headerHeight),
    psppLine(`${prefix}_head_v2`, 97.93, topY, 0, headerHeight),
    psppLine(`${prefix}_head_v3`, 117.93, topY, 0, headerHeight),
    psppLine(`${prefix}_head_v4`, 137.94, topY, 0, headerHeight),
    psppLine(`${prefix}_head_h1`, 97.93, splitY, 40.01, 0),
    headerText(`${prefix}_head_no`, "No", 25.4, topY, 10.02, headerHeight),
    headerText(
      `${prefix}_head_jenis`,
      "Jenis Dokumen",
      35.42,
      topY,
      62.51,
      headerHeight,
    ),
    headerText(
      `${prefix}_head_jumlah`,
      "Jumlah",
      97.93,
      topY,
      40.01,
      4.92,
    ),
    headerText(
      `${prefix}_head_cetak`,
      "Dokumen\nCetak",
      97.93,
      splitY,
      20.0,
      8.75,
    ),
    headerText(
      `${prefix}_head_digital`,
      "Dokumen\nDigital",
      117.93,
      splitY,
      20.01,
      8.75,
    ),
    headerText(
      `${prefix}_head_ket`,
      "Keterangan",
      137.94,
      topY,
      47.48,
      headerHeight,
    ),
  ];
}

export function psppDocumentTableField({
  name,
  y,
  rows,
}: {
  name: string;
  y: number;
  rows: string[][];
}): PdfmeField {
  return {
    name,
    type: "table",
    position: { x: 25.4, y },
    width: 160.02,
    height: 69.07,
    content: JSON.stringify(rows),
    showHead: false,
    repeatHead: false,
    head: ["No", "Jenis Dokumen", "Dokumen Cetak", "Dokumen Digital", "Keterangan"],
    headWidthPercentages: [6.2617, 39.0639, 12.4984, 12.5047, 29.6713],
    tableStyles: { borderColor: "#000000", borderWidth: 0.18 },
    headStyles: {
      fontName: PDFME_FONT_BOOKMAN,
      fontSize: 9,
      lineHeight: 1.2,
      alignment: "center",
      verticalAlignment: "middle",
      fontColor: "#000000",
      backgroundColor: "",
      borderColor: "#000000",
      borderWidth: { top: 0.18, right: 0.18, bottom: 0.18, left: 0.18 },
      padding: { top: 1.02, right: 1.75, bottom: 1.02, left: 1.75 },
    },
    bodyStyles: {
      fontName: PDFME_FONT_BOOKMAN,
      fontSize: 9,
      lineHeight: 1.2,
      alignment: "left",
      verticalAlignment: "middle",
      fontColor: "#000000",
      backgroundColor: "",
      borderColor: "#000000",
      borderWidth: { top: 0.18, right: 0.18, bottom: 0.18, left: 0.18 },
      padding: { top: 1.02, right: 1.75, bottom: 1.02, left: 1.75 },
      alternateBackgroundColor: "",
    },
    columnStyles: {
      alignment: {
        "0": "center",
        "1": "left",
        "2": "center",
        "3": "center",
        "4": "left",
      },
      verticalAlignment: {
        "0": "middle",
        "1": "middle",
        "2": "middle",
        "3": "middle",
        "4": "middle",
      },
    },
    required: false,
    readOnly: false,
  } as PdfmeField;
}

export function parseDokumenTambahan(value: unknown): string[][] {
  return str(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      return [parts[0] || line, parts[1] || "", parts[2] || "", parts[3] || ""];
    });
}

export function buildDokumenRows(
  data: Record<string, unknown>,
  prefix: string,
  fallbackKeterangan: string,
): string[][] {
  const rows: string[][] = [];
  for (let index = 0; index < PSPP_DOKUMEN_TETAP.length; index += 1) {
    const n = index + 1;
    rows.push([
      String(n),
      PSPP_DOKUMEN_TETAP[index],
      str(data[`${prefix}_r${n}_cetak`]),
      str(data[`${prefix}_r${n}_digital`]),
      str(data[`${prefix}_r${n}_keterangan`]) || fallbackKeterangan,
    ]);
  }
  rows.push([
    "10",
    str(data[`${prefix}_r10_jenis`]),
    str(data[`${prefix}_r10_cetak`]),
    str(data[`${prefix}_r10_digital`]),
    str(data[`${prefix}_r10_keterangan`]) || fallbackKeterangan,
  ]);
  parseDokumenTambahan(data[`${prefix}_dokumen_tambahan`]).forEach(
    ([jenis, cetak, digital, keterangan], index) => {
      rows.push([
        String(11 + index),
        jenis,
        cetak,
        digital,
        keterangan || fallbackKeterangan,
      ]);
    },
  );
  return rows;
}

export function sampleDokumenRows(
  fallbackKeterangan: string,
): string[][] {
  const rows = PSPP_DOKUMEN_TETAP.map((jenis, index) => [
    String(index + 1),
    jenis,
    "",
    "",
    fallbackKeterangan,
  ]);
  rows.push(["10", "", "", "", fallbackKeterangan]);
  return rows;
}
