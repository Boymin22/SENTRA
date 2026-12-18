import type { PdfmeField } from "../layout";
import { PDFME_FONT_BOOKMAN } from "../fonts";
import type { PdfmeDocumentTemplate } from "./types";
import { BAWASLU_PSPP_LOGO } from "./logo";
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
    fontSize?: number;
    lineHeight?: number;
    height?: number;
    align?: "left" | "center" | "right" | "justify";
    underline?: boolean;
  } = {},
) {
  const fontSize = options.fontSize ?? 12;
  const lineHeight = options.lineHeight ?? 1.2;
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
      height: options.height,
      underline: options.underline,
    },
  );
}

const SAMPLE_ROWS = [
  ["1", "", "", "", "", ""],
  ["2", "", "", "", "", ""],
  ["dst", "", "", "", "", ""],
];

function buildRows(data: Record<string, unknown>) {
  const lines = str(data.pspp14_jadwal)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return SAMPLE_ROWS;
  return lines.map((line, index) => {
    const parts = line.split("|").map((part) => part.trim());
    return [
      String(index + 1),
      parts[0] || "",
      parts[1] || "",
      parts[2] || "",
      parts[3] || "",
      parts[4] || "",
    ];
  });
}

export const PSPP14_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomor = str(data.nomor) || str(data.pspp14_nomor_register);
    return {
      nomor,
      s14_judul_nomor: JSON.stringify({ nomor }),
      pspp14_jadwal: JSON.stringify(buildRows(data)),
      pspp14_kota_tanggal:
        tanggalTanpaKota(data.pspp14_kota_tanggal) ||
        tanggalTanpaKota(data.tanggal),
    };
  },
  fields: [
    [
      {
        name: "s14_logo",
        type: "image",
        position: { x: 25.4, y: 25.38 },
        width: 77.63,
        height: 20.27,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T("s14_judul1", "JADWAL PELAKSANAAN", 25.4, 57.38, 160.02, {
        align: "center",
      }),
      T("s14_judul2", "PENYELESAIAN SENGKETA PROSES", 25.4, 63.22, 160.02, {
        align: "center",
      }),
      psppParagraph({
        name: "s14_judul_nomor",
        text: "PEMILU Nomor Register: {nomor}",
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/Kota Pasuruan/I/2026" },
        x: 25.4,
        y: baselineTop(69.06, 12, 1.2),
        width: 160.02,
        height: 5.8,
        lineHeight: 1.2,
        align: "center",
      }),

      psppFill("s14_header_bg", 6.84, 74.54, 196.96, 9.09, "#B6DDE8", 0.18),
      psppLine("s14_head_v1", 17.11, 74.54, 0, 9.09),
      psppLine("s14_head_v2", 52.21, 74.54, 0, 9.09),
      psppLine("s14_head_v3", 69.74, 74.54, 0, 9.09),
      psppLine("s14_head_v4", 120.44, 74.54, 0, 9.09),
      psppLine("s14_head_v5", 158.96, 74.54, 0, 9.09),
      T("s14_head_no", "No", 6.84, 78.7, 10.27, {
        fontSize: 11,
        align: "center",
      }),
      T("s14_head_hari", "HARI/TANGGAL", 17.11, 78.7, 35.1, {
        fontSize: 11,
        align: "center",
      }),
      T("s14_head_jam", "JAM", 52.21, 78.7, 17.53, {
        fontSize: 11,
        align: "center",
      }),
      T("s14_head_pimpinan1", "PIMPINAN MEDIASI/", 69.74, 78.35, 50.7, {
        fontSize: 11,
        align: "center",
      }),
      T("s14_head_pimpinan2", "MAJELIS ADJUDIKASI", 69.74, 82.81, 50.7, {
        fontSize: 11,
        align: "center",
      }),
      T("s14_head_agenda", "AGENDA", 120.44, 78.7, 38.52, {
        fontSize: 11,
        align: "center",
      }),
      T("s14_head_tempat", "TEMPAT", 158.96, 78.7, 44.84, {
        fontSize: 11,
        align: "center",
      }),

      {
        name: "pspp14_jadwal",
        type: "table",
        position: { x: 6.84, y: 83.63 },
        width: 196.96,
        height: 23.2,
        content: JSON.stringify(SAMPLE_ROWS),
        showHead: false,
        repeatHead: false,
        head: ["No", "HARI/TANGGAL", "JAM", "PIMPINAN", "AGENDA", "TEMPAT"],
        headWidthPercentages: [
          5.2143, 17.8209, 8.9003, 25.7412, 19.5572, 22.7661,
        ],
        tableStyles: { borderColor: "#000000", borderWidth: 0.18 },
        headStyles: {
          fontName: PDFME_FONT_BOOKMAN,
          fontSize: 11,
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
          alignment: {
            "0": "center",
            "1": "left",
            "2": "center",
            "3": "left",
            "4": "left",
            "5": "left",
          },
          verticalAlignment: {
            "0": "middle",
            "1": "middle",
            "2": "middle",
            "3": "middle",
            "4": "middle",
            "5": "middle",
          },
        },
        required: false,
        readOnly: false,
      } as PdfmeField,

      T("s14_pasuruan", "Pasuruan,", 114.34, 120.09, 26),
      psppInput("pspp14_kota_tanggal", 137.0, baselineTop(120.09, 12, 1.2), 48.0),
      T("s14_sig_1", "(Sekjen/Deputi/Kepala", 115.45, 129.45, 82),
      T(
        "s14_sig_2",
        "Biro/Kepala Sekretariat/ Kepala",
        115.45,
        135.29,
        82,
      ),
      T(
        "s14_sig_3",
        "Bagian/ Kepala Subbagian ),",
        115.45,
        141.13,
        82,
      ),
      T("s14_ttd", "ttd", 115.45, 159.86, 82),
      T("s14_nama", "(nama lengkap)", 115.45, 178.59, 70, {
        underline: true,
      }),
      T("s14_nip", "NIP", 115.45, 184.43, 82),
    ],
  ],
};
