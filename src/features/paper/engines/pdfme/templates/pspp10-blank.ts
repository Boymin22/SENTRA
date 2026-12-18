import type { PdfmeField } from "../layout";
import type { PdfmeDocumentTemplate } from "./types";
import { PDFME_FONT_BOOKMAN } from "../fonts";
import {
  baselineTop,
  blankPspp,
  psppFill,
  psppInput,
  psppLine,
  psppParagraph,
  psppText,
  str,
  tanggalTanpaKota,
} from "./pspp-layout";

function T(
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    lineHeight?: number;
    align?: "left" | "center" | "right" | "justify";
    height?: number;
  } = {},
) {
  const lineHeight = options.lineHeight ?? 1.2;
  return psppText(name, content, x, baselineTop(baseline, 12, lineHeight), width, {
    lineHeight,
    align: options.align,
    height: options.height,
  });
}

function headerText(
  name: string,
  content: string,
  x: number,
  width: number,
) {
  return psppText(name, content, x, 123.51 + 0.75, width, {
    fontSize: 12,
    height: 8.06,
    align: "center",
    valign: "middle",
    lineHeight: 1.2,
  });
}

const SAMPLE_ROWS = [
  ["", "", ""],
  ["", "", ""],
  ["", "", ""],
  ["", "", ""],
  ["", "", ""],
];

function buildRows(data: Record<string, unknown>) {
  const lines = str(data.pspp10_alat_bukti)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return SAMPLE_ROWS;
  const rows = lines.map((line, index) => {
    const [nama, keterangan] = line.split("|").map((part) => part.trim());
    return [String(index + 1), nama || line, keterangan || ""];
  });
  while (rows.length < 5) rows.push(["", "", ""]);
  return rows;
}

export const PSPP10_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomor = str(data.nomor) || str(data.pspp10_nomor_register);
    return {
      nomor,
      judul: JSON.stringify({ nomor }),
      paragraf_pembuka: JSON.stringify({ nomor }),
      paragraf_penutup: JSON.stringify({ nomor }),
      pspp10_di: str(data.pspp10_di),
      tabel_alat_bukti: JSON.stringify(buildRows(data)),
      pspp10_kota_tanggal:
        tanggalTanpaKota(data.pspp10_kota_tanggal) ||
        tanggalTanpaKota(data.tanggal),
    };
  },
  fields: [
    [
      psppParagraph({
        name: "judul",
        text:
          "DAFTAR ALAT BUKTI PEMOHON/TERMOHON/PIHAK TERKAIT DALAM\n" +
          "PERMOHONAN PENYELESAIAN SENGKETA PROSES PEMILU NOMOR\n" +
          "REGISTER {nomor}",
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/Kota Pasuruan/I/2026" },
        x: 25.4,
        y: baselineTop(29.74, 12, 1.79),
        width: 160.02,
        height: 3 * 7.57 + 0.8,
        lineHeight: 1.79,
        align: "center",
      }),

      T("s10_kepada", "Kepada Yth.", 35.44, 60.47, 80),
      T("s10_ketua", "Ketua Bawaslu Kota Pasuruan", 35.44, 68.02, 100),
      T("s10_di_label", "di", 35.44, 76.04, 6),
      psppInput("pspp10_di", 41.0, baselineTop(76.04), 90),
      T("s10_hormat", "Dengan hormat,", 35.44, 91.63, 80),

      psppParagraph({
        name: "paragraf_pembuka",
        text:
          "Sehubungan dengan Permohonan Penyelesaian Sengketa Nomor Register {nomor}, dengan ini kami selaku Pemohon/Termohon/Pihak Terkait mengajukan bukti sebagai berikut:",
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/Kota Pasuruan/I/2026" },
        x: 35.44,
        y: baselineTop(99.27, 12, 1.75),
        width: 149.25,
        height: 3 * 7.41 + 0.8,
        lineHeight: 1.75,
      }),

      psppFill("s10_header_bg", 35.42, 123.51, 145.03, 8.06, "#B6DDE8", 0.18),
      psppLine("s10_head_v1", 70.41, 123.51, 0, 8.06),
      psppLine("s10_head_v2", 127.92, 123.51, 0, 8.06),
      headerText("s10_head_no", "NO", 35.42, 34.99),
      headerText("s10_head_nama", "NAMA ALAT BUKTI", 70.41, 57.51),
      headerText("s10_head_ket", "KETERANGAN", 127.92, 52.51),

      {
        name: "tabel_alat_bukti",
        type: "table",
        position: { x: 35.42, y: 131.67 },
        width: 145.03,
        height: 40.5,
        content: JSON.stringify(SAMPLE_ROWS),
        showHead: false,
        repeatHead: false,
        head: ["NO", "NAMA ALAT BUKTI", "KETERANGAN"],
        headWidthPercentages: [24.127, 39.654, 36.219],
        tableStyles: { borderColor: "#000000", borderWidth: 0.18 },
        headStyles: {
          fontName: PDFME_FONT_BOOKMAN,
          fontSize: 12,
          lineHeight: 1.2,
          alignment: "center",
          verticalAlignment: "middle",
          fontColor: "#000000",
          backgroundColor: "",
          borderColor: "#000000",
          borderWidth: { top: 0.18, right: 0.18, bottom: 0.18, left: 0.18 },
          padding: { top: 1.33, right: 1.5, bottom: 1.33, left: 1.5 },
        },
        bodyStyles: {
          fontName: PDFME_FONT_BOOKMAN,
          fontSize: 12,
          lineHeight: 1.2,
          alignment: "left",
          verticalAlignment: "middle",
          fontColor: "#000000",
          backgroundColor: "",
          borderColor: "#000000",
          borderWidth: { top: 0.18, right: 0.18, bottom: 0.18, left: 0.18 },
          padding: { top: 1.33, right: 1.5, bottom: 1.33, left: 1.5 },
          alternateBackgroundColor: "",
        },
        columnStyles: {
          alignment: { "0": "center", "1": "left", "2": "left" },
          verticalAlignment: { "0": "middle", "1": "middle", "2": "middle" },
        },
        required: false,
        readOnly: false,
      } as PdfmeField,

      psppParagraph({
        name: "paragraf_penutup",
        text:
          "Demikian daftar alat bukti Pemohon/Termohon/Pihak Terkait\n" +
          "dalam Permohonan Penyelesaian Sengketa Nomor Register {nomor} atas\n" +
          "perkenannya diucapkan terima kasih.",
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/Kota Pasuruan/I/2026" },
        x: 35.44,
        y: baselineTop(184.5, 12, 1.79),
        width: 144.68,
        height: 3 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),

      T("s10_pasuruan", "Pasuruan,", 127.04, 215.69, 26),
      psppInput("pspp10_kota_tanggal", 149.0, baselineTop(215.69), 44.0),
      T("s10_hormat_kami", "Hormat Kami,", 114.34, 223.71, 80),
      T("s10_ttd", "( Nama jelas dan tanda tangan )", 101.64, 247.79, 90),
    ],
  ],
};
