import type { PdfmeField } from "../layout";
import type { PdfmeDocumentTemplate } from "./types";
import { BAWASLU_PSPP_LOGO } from "./logo";
import {
  baselineTop,
  blankPspp,
  psppExpandText,
  psppInput,
  psppParagraph,
  psppText,
  str,
} from "./pspp-layout";

function T(
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    height?: number;
    align?: "left" | "center" | "right" | "justify";
    lineHeight?: number;
    italic?: boolean;
  } = {},
) {
  const lineHeight = options.lineHeight ?? 1.2;
  return psppText(name, content, x, baselineTop(baseline, 12, lineHeight), width, {
    lineHeight,
    align: options.align,
    height: options.height,
    italic: options.italic,
  });
}

function I(
  name: string,
  x: number,
  baseline: number,
  width: number,
  lineHeight = 1.2,
) {
  return psppInput(name, x, baselineTop(baseline, 12, lineHeight), width, {
    lineHeight,
  });
}

function parseLines(value: unknown) {
  return str(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function letterList(value: unknown) {
  return parseLines(value)
    .map((line, index) => `${String.fromCharCode(97 + index)}. ${line}`)
    .join("\n");
}

function numberedList(value: unknown) {
  return parseLines(value)
    .map((line, index) => `${index + 1}. ${line}`)
    .join("\n");
}

function catatanBlock(value: unknown) {
  const items = parseLines(value);
  if (items.length === 0) return "";
  return [
    "dengan catatan atas jalannya proses mediasi sebagai berikut:",
    ...items.map((line, index) => `${index + 1}. ${line}`),
  ].join("\n");
}

function hasilBlock(value: unknown) {
  const items = parseLines(value);
  if (items.length === 0) return "";
  return [
    "dengan hasil kesepakatan para pihak sebagai berikut:",
    ...items.map((line, index) => `${index + 1}. ${line}`),
  ].join("\n");
}

export const PSPP17_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomor = str(data.nomor) || str(data.pspp17_nomor_register);
    return {
      nomor,
      s17_nomor_register: JSON.stringify({ nomor }),
      paragraf_pembuka: JSON.stringify({
        pspp17_hari: str(data.pspp17_hari),
        pspp17_tanggal: str(data.pspp17_tanggal),
        pspp17_bulan: str(data.pspp17_bulan),
        pspp17_tahun: str(data.pspp17_tahun),
      }),
      pspp17_pimpinan_1: str(data.pspp17_pimpinan_1),
      pspp17_pimpinan_2: str(data.pspp17_pimpinan_2),
      pspp17_pimpinan_3: str(data.pspp17_pimpinan_3),
      pspp17_pemohon_list: letterList(data.pspp17_pemohon),
      pspp17_termohon_list: letterList(data.pspp17_termohon),
      paragraf_status: JSON.stringify({
        pspp17_status: str(data.pspp17_status) || "tidak/telah",
      }),
      pspp17_catatan_block: catatanBlock(data.pspp17_catatan),
      pspp17_hasil_block: hasilBlock(data.pspp17_hasil),
    };
  },
  fields: [
    [
      {
        name: "s17_logo",
        type: "image",
        position: { x: 25.4, y: 25.38 },
        width: 74.49,
        height: 20.27,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T("s17_judul", "BERITA ACARA MEDIASI", 25.4, 57.38, 160.02, {
        align: "center",
      }),
      psppParagraph({
        name: "s17_nomor_register",
        text: "Nomor Register : {nomor}",
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/Kota Pasuruan/I/2026" },
        x: 25.4,
        y: baselineTop(66.75, 12, 1.2),
        width: 160.02,
        height: 5.8,
        lineHeight: 1.2,
        align: "center",
      }),

      psppParagraph({
        name: "paragraf_pembuka",
        text:
          "Bahwa pada hari ini {pspp17_hari}, tanggal {pspp17_tanggal}, bulan {pspp17_bulan}, tahun {pspp17_tahun}, bertempat di Bawaslu Kota Pasuruan telah melaksanakan mediasi Penyelesaian Sengketa Proses Pemilu yang dipimpin oleh :",
        variables: [
          "pspp17_hari",
          "pspp17_tanggal",
          "pspp17_bulan",
          "pspp17_tahun",
        ],
        sample: {
          pspp17_hari: "Senin",
          pspp17_tanggal: "16",
          pspp17_bulan: "Januari",
          pspp17_tahun: "2026",
        },
        x: 37.41,
        y: baselineTop(76.11, 12, 1.38),
        width: 147.27,
        height: 3 * 5.84 + 0.8,
        lineHeight: 1.38,
      }),

      T("s17_pimpinan_1_label", "Pimpinan Mediasi :", 45.44, 97.16, 42),
      I("pspp17_pimpinan_1", 90.0, 97.16, 94.0),
      T("s17_pimpinan_2_label", "Pimpinan Mediasi :", 45.44, 106.73, 42),
      I("pspp17_pimpinan_2", 90.0, 106.73, 94.0),
      T("s17_pimpinan_3_label", "Pimpinan Mediasi :", 45.44, 116.1, 42),
      I("pspp17_pimpinan_3", 90.0, 116.1, 94.0),

      T("s17_hadir", "yang dihadiri oleh,", 37.41, 125.47, 147.27),
      T(
        "s17_pemohon_label",
        "1. Pemohon dan/atau Kuasa Hukum terdiri dari:",
        37.41,
        136.61,
        147.27,
      ),
      psppExpandText(
        "pspp17_pemohon_list",
        "a. Pemohon Contoh",
        43.76,
        baselineTop(144.23, 12, 1.8),
        140,
        3 * 7.62 + 0.8,
        { lineHeight: 1.8 },
      ),
      T(
        "s17_termohon_label",
        "2. Termohon dan/atau Kuasa Hukum terdiri dari:",
        37.41,
        167.09,
        147.27,
      ),
      psppExpandText(
        "pspp17_termohon_list",
        "a. Termohon Contoh",
        43.76,
        baselineTop(174.71, 12, 1.8),
        140,
        3 * 7.62 + 0.8,
        { lineHeight: 1.8 },
      ),

      psppParagraph({
        name: "paragraf_status",
        text:
          "Bahwa pada mediasi yang telah dilakukan Para Pihak {pspp17_status} dicapai kesepakatan",
        variables: ["pspp17_status"],
        sample: { pspp17_status: "tidak/telah" },
        x: 37.94,
        y: baselineTop(197.57, 12, 1.79),
        width: 146.81,
        height: 2 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),

      psppExpandText(
        "pspp17_catatan_block",
        "dengan catatan atas jalannya proses mediasi sebagai berikut:",
        37.94,
        baselineTop(218.55, 12, 1.38),
        146.81,
        3 * 5.84 + 0.8,
        { lineHeight: 1.38 },
      ),
      psppExpandText(
        "pspp17_hasil_block",
        "dengan hasil kesepakatan para pihak sebagai berikut:",
        37.94,
        baselineTop(241.51, 12, 1.38),
        146.81,
        3 * 5.84 + 0.8,
        { lineHeight: 1.38 },
      ),
    ],
    [
      T(
        "s17_penutup",
        "masing-masing pihak menerangkan dan menyatakan menyutujui seluruh hasil kesepakatan tersebut. Demikian berita acara ini dibuat untuk dipergunakan sebagaimana mestinya.",
        37.41,
        38.65,
        147.27,
        { lineHeight: 1.8, height: 3 * 7.62 + 0.8, align: "justify" },
      ),

      T(
        "s17_mengetahui",
        "Mengetahui,",
        25.4,
        70.49,
        160.02,
        { align: "center" },
      ),
      T(
        "s17_pimpinan",
        "Pimpinan Mediasi",
        25.4,
        75.57,
        160.02,
        { align: "center" },
      ),
      T(
        "s17_ttd_pimpinan",
        "(nama dan tanda tangan)",
        25.4,
        95.09,
        160.02,
        { align: "center" },
      ),

      T("s17_sekretaris", "Sekretaris,", 37.41, 111.13, 95),
      T(
        "s17_ttd_sekretaris",
        "(nama, NIP dan tanda tangan)",
        37.41,
        135.66,
        95,
      ),

      T("s17_pemohon", "Pemohon", 50.84, 151.89, 60),
      T("s17_termohon", "Termohon", 127.04, 151.89, 60),
      T("s17_ttd_pemohon", "(nama dan ttd)", 25.44, 176.23, 70, {
        align: "center",
      }),
      T("s17_ttd_termohon", "( Nama dan ttd)", 102.04, 176.23, 70, {
        align: "center",
      }),
    ],
  ],
};
