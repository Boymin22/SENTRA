import type { PdfmeField } from "../layout";
import type { PdfmeDocumentTemplate } from "./types";
import { BAWASLU_PSPP_LOGO } from "./logo";
import {
  baselineTop,
  blankPspp,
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
    underline?: boolean;
  } = {},
) {
  const lineHeight = options.lineHeight ?? 1.2;
  return psppText(name, content, x, baselineTop(baseline, 12, lineHeight), width, {
    lineHeight,
    align: options.align,
    height: options.height,
    underline: options.underline,
  });
}

function sumpahNoun(value: string) {
  if (value === "bersumpah") return "sumpah";
  if (value === "berjanji") return "janji";
  return "sumpah/janji";
}

export const PSPP16_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const sumpah = str(data.pspp16_sumpah) || "bersumpah/berjanji";
    const nomorRegister =
      str(data.nomor) || str(data.pspp16_nomor_register);
    return {
      nomor: nomorRegister,
      paragraf_pembuka: JSON.stringify({
        pspp16_hari: str(data.pspp16_hari),
        pspp16_tanggal: str(data.pspp16_tanggal),
        pspp16_bulan: str(data.pspp16_bulan),
        pspp16_tahun: str(data.pspp16_tahun),
        pspp16_pukul: str(data.pspp16_pukul),
        pspp16_nama: str(data.pspp16_nama),
        pspp16_sumpah: sumpah,
        pspp16_agama: str(data.pspp16_agama),
        nomor_register: nomorRegister,
      }),
      paragraf_penutup: JSON.stringify({
        pspp16_janji_noun: sumpahNoun(sumpah),
      }),
      s16_saya_janji: JSON.stringify({ pspp16_sumpah: sumpah }),
    };
  },
  fields: [
    [
      {
        name: "s16_logo",
        type: "image",
        position: { x: 25.4, y: 25.38 },
        width: 75.05,
        height: 20.27,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T("s16_judul1", "BERITA ACARA", 25.4, 57.38, 160.02, {
        align: "center",
      }),
      T(
        "s16_judul2",
        "KETERANGAN SAKSI DI BAWAH SUMPAH/JANJI",
        25.4,
        66.75,
        160.02,
        { align: "center" },
      ),

      psppParagraph({
        name: "paragraf_pembuka",
        text:
          "  Pada hari ini {pspp16_hari}, tanggal {pspp16_tanggal}, bulan {pspp16_bulan}, tahun {pspp16_tahun}, sekitar pukul {pspp16_pukul}, Saya {pspp16_nama} {pspp16_sumpah} sesuai dengan agama dan kepercayaan yang saya anut, yakni agama {pspp16_agama} sebagai Saksi yang akan memberi keterangan sesuai dengan apa yang saya dengar, lihat dan/atau alami untuk disampaikan di dalam adjudikasi Penyelesaian Sengketa Proses Pemilu pada permohonan dengan Nomor Register {nomor_register}.",
        variables: [
          "pspp16_hari",
          "pspp16_tanggal",
          "pspp16_bulan",
          "pspp16_tahun",
          "pspp16_pukul",
          "pspp16_nama",
          "pspp16_sumpah",
          "pspp16_agama",
          "nomor_register",
        ],
        sample: {
          pspp16_hari: "Senin",
          pspp16_tanggal: "16",
          pspp16_bulan: "Januari",
          pspp16_tahun: "2026",
          pspp16_pukul: "10.00 WIB",
          pspp16_nama: "Saksi Contoh",
          pspp16_sumpah: "bersumpah",
          pspp16_agama: "Islam",
          nomor_register: "001/PS.REG/Kota Pasuruan/I/2026",
        },
        x: 35.44,
        y: baselineTop(82.46, 12, 1.8),
        width: 149.3,
        height: 7 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),

      psppParagraph({
        name: "paragraf_penutup",
        text:
          "  Demikian berita acara {pspp16_janji_noun} yang akan saya pertanggungjawabkan sesuai tuntunan agama dan kepercayaan yang saya anut.",
        variables: ["pspp16_janji_noun"],
        sample: { pspp16_janji_noun: "sumpah/janji" },
        x: 35.44,
        y: baselineTop(139.33, 12, 1.8),
        width: 149.3,
        height: 3 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),

      T("s16_saya", "Saya yang", 126.33, 172.61, 65),
      psppParagraph({
        name: "s16_saya_janji",
        text: "{pspp16_sumpah},",
        variables: ["pspp16_sumpah"],
        sample: { pspp16_sumpah: "bersumpah/berjanji" },
        x: 126.33,
        y: baselineTop(178.45, 12, 1.38),
        width: 65,
        height: 5.8,
        lineHeight: 1.38,
        align: "left",
      }),
      T(
        "s16_ttd",
        "(Nama jelas dan tanda\ntangan)",
        126.33,
        201.93,
        58.4,
        { lineHeight: 1.38, height: 2 * 5.84 + 0.8 },
      ),
    ],
  ],
};
