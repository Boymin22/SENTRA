import type { PdfmeField } from "../layout";
import { PDFME_FONT_BOOKMAN } from "../fonts";
import type { PdfmeDocumentTemplate } from "./types";
import { BAWASLU_PSPP_LOGO } from "./logo";
import {
  baselineTop,
  blankPspp,
  psppExpandText,
  psppFill,
  psppInput,
  psppLine,
  psppParagraph,
  psppText,
  psppTextHeight,
  str,
} from "./pspp-layout";

function T(
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    fontSize?: number;
    height?: number;
    align?: "left" | "center" | "right" | "justify";
    lineHeight?: number;
    valign?: "top" | "middle" | "bottom";
  } = {},
) {
  const fontSize = options.fontSize ?? 12;
  const lineHeight = options.lineHeight ?? 1.2;
  return psppText(name, content, x, baselineTop(baseline, fontSize, lineHeight), width, {
    ...options,
    fontSize,
    lineHeight,
  });
}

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

const DOKUMEN_TETAP = [
  "Permohonan Pemohon / Jawaban Termohon / Permohonan Pihak terkait",
  "Kartu Tanda Penduduk Pemohon",
  "Objek Sengketa",
  "Alat Bukti",
  "Daftar Alat Bukti",
  "Surat Kuasa Khusus",
  "Kartu Tanda Penduduk Kuasa Hukum",
  "Kartu Advokat",
  "Berita Acara Sumpah Advokat/SuratKeterangan Sumpah",
];

const SAMPLE_ROWS = [
  [
    "1",
    DOKUMEN_TETAP[0],
    "",
    "",
    "",
  ],
  ["2", DOKUMEN_TETAP[1], "1", "", ""],
  ["3", DOKUMEN_TETAP[2], "1", "1", ""],
  ["4", DOKUMEN_TETAP[3], "1", "1", ""],
  ["5", DOKUMEN_TETAP[4], "1", "", ""],
  ["6", DOKUMEN_TETAP[5], "1", "", ""],
  ["7", DOKUMEN_TETAP[6], "", "", ""],
  ["8", DOKUMEN_TETAP[7], "", "", ""],
  ["9", DOKUMEN_TETAP[8], "", "", ""],
  ["10", "", "", "", ""],
  ["11", "", "", "", ""],
];

function parseBarisTambahan(value: unknown): string[][] {
  return str(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      return [
        parts[0] || line,
        parts[1] || "",
        parts[2] || "",
        parts[3] || "",
      ];
    });
}

function buildTableRows(data: Record<string, unknown>) {
  const rows: string[][] = [];
  for (let index = 0; index < DOKUMEN_TETAP.length; index += 1) {
    const n = index + 1;
    rows.push([
      String(n),
      DOKUMEN_TETAP[index],
      str(data[`pspp3_r${n}_cetak`]),
      str(data[`pspp3_r${n}_digital`]),
      str(data[`pspp3_r${n}_keterangan`]),
    ]);
  }
  for (const n of [10, 11]) {
    rows.push([
      String(n),
      str(data[`pspp3_r${n}_jenis`]),
      str(data[`pspp3_r${n}_cetak`]),
      str(data[`pspp3_r${n}_digital`]),
      str(data[`pspp3_r${n}_keterangan`]),
    ]);
  }
  const tambahan = parseBarisTambahan(data.pspp3_dokumen_tambahan);
  tambahan.forEach(([jenis, cetak, digital, keterangan], index) => {
    rows.push([String(12 + index), jenis, cetak, digital, keterangan]);
  });
  return rows;
}

function daftarNama(data: Record<string, unknown>) {
  const names = [
    str(data.pelapor) || str(data.pspp3_nama_1),
    str(data.pspp3_nama_2),
    str(data.pspp3_nama_3),
  ].filter(Boolean);
  return names.map((name, index) => `${index + 1}. ${name}`).join("\n");
}

export const PSPP3_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => ({
    nomor: str(data.nomor),
    paragraf_penerimaan: JSON.stringify({
      pspp3_hari: str(data.pspp3_hari),
      pspp3_tanggal: str(data.pspp3_tanggal),
      pspp3_bulan: str(data.pspp3_bulan),
      pspp3_tahun: str(data.pspp3_tahun),
      pspp3_pukul: str(data.pspp3_pukul),
    }),
    pspp3_nama_list: daftarNama(data),
    paragraf_sebagai: JSON.stringify({
      pspp3_diserahkan_oleh: str(data.pspp3_diserahkan_oleh),
    }),
    tabel_dokumen: JSON.stringify(buildTableRows(data)),
  }),
  fields: [
    [
      {
        name: "s3_logo",
        type: "image",
        position: { x: 25.4, y: 25.95 },
        width: 62.78,
        height: 16.93,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,

      T("s3_judul", "TANDA TERIMA DOKUMEN", 25.4, 55.23, 160.02, {
        align: "center",
      }),

      T("s3_nomor_label", "Nomor", 30.22, 62.78, 14),
      T("s3_nomor_colon", ":", 45.28, 62.78, 3),
      psppInput("nomor", 48.0, baselineTop(62.78), 132.0),

      psppParagraph({
        name: "paragraf_penerimaan",
        text:
          "Pada hari ini, {pspp3_hari} tanggal {pspp3_tanggal} bulan {pspp3_bulan} tahun {pspp3_tahun} pukul {pspp3_pukul}, telah diterima\n" +
          "dokumen permohonan Pemohon/jawaban Termohon/Permohonan Pihak\n" +
          "Terkait atas nama:",
        variables: [
          "pspp3_hari",
          "pspp3_tanggal",
          "pspp3_bulan",
          "pspp3_tahun",
          "pspp3_pukul",
        ],
        sample: {
          pspp3_hari: "Senin",
          pspp3_tanggal: "14",
          pspp3_bulan: "Januari",
          pspp3_tahun: "2026",
          pspp3_pukul: "10.00 WIB",
        },
        x: 30.44,
        y: baselineTop(72.83, 12, 1.4125),
        width: 153.88,
        height: psppTextHeight(3, 12, 1.4125) + 0.02,
        lineHeight: 1.4125,
      }),

      psppExpandText(
        "pspp3_nama_list",
        "1. Pemohon Contoh",
        30.44,
        baselineTop(90.77, 12, 1.4125),
        153.88,
        psppTextHeight(2, 12, 1.4125) + 0.02,
        { lineHeight: 1.4125 },
      ),

      psppParagraph({
        name: "paragraf_sebagai",
        text:
          "sebagai Pemohon/Termohon/Pihak Terkait dalam Penyelesaian\n" +
          "Sengketa Proses Pemilu yang diserahkan oleh {pspp3_diserahkan_oleh} dengan rincian sebagai\n" +
          "berikut,",
        variables: ["pspp3_diserahkan_oleh"],
        sample: { pspp3_diserahkan_oleh: "Pemohon Contoh" },
        x: 30.44,
        y: baselineTop(102.92, 12, 1.25),
        width: 153.88,
        height: psppTextHeight(3, 12, 1.25) + 0.02,
        lineHeight: 1.25,
      }),

      // Header tabel (dua tingkat) digambar manual agar persis seperti blangko.
      psppFill("s3_header_bg", 25.4, 119.77, 160.02, 13.67, "#B6DDE8", 0.18),
      psppLine("s3_head_v1", 35.42, 119.77, 0, 13.67),
      psppLine("s3_head_v2", 97.93, 119.77, 0, 13.67),
      psppLine("s3_head_v3", 117.93, 119.77, 0, 13.67),
      psppLine("s3_head_v4", 137.94, 119.77, 0, 13.67),
      psppLine("s3_head_h1", 97.93, 124.69, 40.01, 0),
      headerText("s3_head_no", "No", 25.4, 119.77, 10.02, 13.67),
      headerText(
        "s3_head_jenis",
        "Jenis Dokumen",
        35.42,
        119.77,
        62.51,
        13.67,
      ),
      headerText("s3_head_jumlah", "Jumlah", 97.93, 119.77, 40.01, 4.92),
      headerText(
        "s3_head_cetak",
        "Dokumen\nCetak",
        97.93,
        124.69,
        20.0,
        8.75,
      ),
      headerText(
        "s3_head_digital",
        "Dokumen\nDigital",
        117.93,
        124.69,
        20.01,
        8.75,
      ),
      headerText(
        "s3_head_ket",
        "Keterangan",
        137.94,
        119.77,
        47.48,
        13.67,
      ),

      {
        name: "tabel_dokumen",
        type: "table",
        position: { x: 25.4, y: 133.54 },
        width: 160.02,
        height: 93.07,
        content: JSON.stringify(SAMPLE_ROWS),
        showHead: false,
        repeatHead: false,
        head: [
          "No",
          "Jenis Dokumen",
          "Dokumen Cetak",
          "Dokumen Digital",
          "Keterangan",
        ],
        headWidthPercentages: [
          6.2617, 39.0639, 12.4984, 12.5047, 29.6713,
        ],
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
          padding: { top: 1.28, right: 1.75, bottom: 1.28, left: 1.75 },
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
          padding: { top: 1.457, right: 1.75, bottom: 1.457, left: 1.75 },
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
      } as PdfmeField,

      T(
        "s3_penutup",
        "yang diserahkan saat pengajuan permohonan secara langsung/tidak\n" +
          "langsung/perbaikan dokumen oleh Pemohon/Termohon/Pihak Terkait,\n" +
          "Petugas Penerima permohonan telah menerima, memeriksa dan mencatat\n" +
          "dokumen di atas.",
        30.44,
        236.8,
        153.88,
        {
          fontSize: 11,
          align: "justify",
          height: 4 * 4.65 + 0.6,
        },
      ),
    ],
    [
      // Halaman 2
      T("s3_menyerahkan", "Yang Menyerahkan", 43.14, 47.22, 60),
      T("s3_petugas", "Petugas Penerima", 127.04, 47.22, 60),
      T("s3_ttd_kiri", "( Tanda Tangan dan nama)", 25.44, 71.14, 90),
      T("s3_ttd_kanan", "( tanda tangan dan nama )", 127.04, 71.14, 60),
    ],
  ],
};
