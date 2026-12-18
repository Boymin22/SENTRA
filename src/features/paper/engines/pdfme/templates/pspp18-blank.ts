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
  } = {},
) {
  const lineHeight = options.lineHeight ?? 1.2;
  return psppText(name, content, x, baselineTop(baseline, 12, lineHeight), width, {
    lineHeight,
    align: options.align,
    height: options.height,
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

export const PSPP18_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomor = str(data.nomor) || str(data.pspp18_nomor_register);
    return {
      nomor,
      s18_nomor_register: JSON.stringify({ nomor }),
      paragraf_pembuka: JSON.stringify({
        pspp18_hari: str(data.pspp18_hari),
        pspp18_tanggal: str(data.pspp18_tanggal),
        pspp18_bulan: str(data.pspp18_bulan),
        pspp18_tahun: str(data.pspp18_tahun),
      }),
      pspp18_ketua: str(data.pspp18_ketua),
      pspp18_anggota_1: str(data.pspp18_anggota_1),
      pspp18_anggota_2: str(data.pspp18_anggota_2),
      pspp18_pemohon_list: letterList(data.pspp18_pemohon),
      pspp18_termohon_list: letterList(data.pspp18_termohon),
      pspp18_saksi_pemohon_list: letterList(data.pspp18_saksi_pemohon),
      pspp18_saksi_termohon_list: letterList(data.pspp18_saksi_termohon),
      pspp18_saksi_terkait_list: letterList(data.pspp18_saksi_terkait),
    };
  },
  fields: [
    [
      {
        name: "s18_logo",
        type: "image",
        position: { x: 25.4, y: 25.38 },
        width: 73.62,
        height: 20.27,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T(
        "s18_judul",
        "BERITA ACARA ADJUDIKASI",
        25.4,
        57.38,
        160.02,
        { align: "center" },
      ),
      psppParagraph({
        name: "s18_nomor_register",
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
          "Bahwa pada hari ini {pspp18_hari} tanggal {pspp18_tanggal} bulan {pspp18_bulan} tahun {pspp18_tahun} bertempat di Bawaslu Kota Pasuruan telah melaksanakan adjudikasi Penyelesaian Sengketa Proses Pemilu yang dipimpin oleh :",
        variables: [
          "pspp18_hari",
          "pspp18_tanggal",
          "pspp18_bulan",
          "pspp18_tahun",
        ],
        sample: {
          pspp18_hari: "Senin",
          pspp18_tanggal: "16",
          pspp18_bulan: "Januari",
          pspp18_tahun: "2026",
        },
        x: 30.44,
        y: baselineTop(87.52, 12, 1.75),
        width: 154.24,
        height: 3 * 7.41 + 0.8,
        lineHeight: 1.75,
      }),

      T("s18_ketua_label", "Ketua Majelis", 37.94, 111.23, 36),
      T("s18_ketua_colon", ":", 76.24, 111.23, 2.5),
      I("pspp18_ketua", 80.0, 111.23, 104.0),
      T("s18_anggota1_label", "Anggota Majelis", 37.94, 120.03, 36),
      T("s18_anggota1_colon", ":", 76.24, 120.03, 2.5),
      I("pspp18_anggota_1", 80.0, 120.03, 104.0),
      T("s18_anggota2_label", "Anggota Majelis", 37.94, 128.64, 36),
      T("s18_anggota2_colon", ":", 76.24, 128.64, 2.5),
      I("pspp18_anggota_2", 80.0, 128.64, 104.0),

      T("s18_hadir", "dan dihadiri oleh,", 30.44, 145.86, 154.24),
      T(
        "s18_pemohon_label",
        "1. Pemohon dan/atau Kuasa Hukum terdiri dari:",
        36.6,
        155.22,
        148,
      ),
      psppExpandText(
        "pspp18_pemohon_list",
        "a. Pemohon Contoh",
        42.95,
        baselineTop(162.84, 12, 1.79),
        141,
        2 * 7.62 + 0.8,
        { lineHeight: 1.79 },
      ),
      T(
        "s18_termohon_label",
        "2. Termohon dan/atau Kuasa Hukum terdiri dari:",
        36.6,
        178.08,
        148,
      ),
      psppExpandText(
        "pspp18_termohon_list",
        "a. Termohon Contoh",
        42.95,
        baselineTop(185.7, 12, 1.79),
        141,
        7.62 + 0.8,
        { lineHeight: 1.79 },
      ),
      T(
        "s18_saksi_pemohon_label",
        "1. saksi/ahli yang diajukan oleh Pemohon yaitu,",
        36.6,
        193.32,
        148,
      ),
      psppExpandText(
        "pspp18_saksi_pemohon_list",
        "a. Saksi Pemohon",
        42.95,
        baselineTop(200.94, 12, 1.79),
        141,
        2 * 7.62 + 0.8,
        { lineHeight: 1.79 },
      ),
      T(
        "s18_saksi_termohon_label",
        "2. saksi/ahli yang diajukan oleh Termohon yaitu,",
        36.6,
        216.18,
        148,
      ),
      psppExpandText(
        "pspp18_saksi_termohon_list",
        "a. Saksi Termohon",
        42.95,
        baselineTop(223.8, 12, 1.79),
        141,
        7.62 + 0.8,
        { lineHeight: 1.79 },
      ),
      T(
        "s18_saksi_terkait_label",
        "3. saksi/ahli yang diajukan oleh Pihak Terkait yaitu,",
        36.6,
        231.42,
        148,
      ),
      psppExpandText(
        "pspp18_saksi_terkait_list",
        "a. Saksi Pihak Terkait",
        42.95,
        baselineTop(239.04, 12, 1.79),
        141,
        7.62 + 0.8,
        { lineHeight: 1.79 },
      ),
    ],
    [
      T(
        "s18_penutup",
        "Demikian berita acara adjudikasi ini dibuat untuk dipergunakan sebagaimana mestinya.",
        35.44,
        29.28,
        149.04,
        { lineHeight: 1.79, height: 2 * 7.57 + 0.8, align: "justify" },
      ),
      T("s18_sekretaris", "Sekretaris,", 37.41, 63.08, 95),
      T("s18_ttd_sekretaris", "(Nama, NIP)", 37.41, 91.1, 95),
    ],
  ],
};
