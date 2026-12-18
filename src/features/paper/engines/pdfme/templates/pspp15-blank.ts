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

export const PSPP15_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const sumpah = str(data.pspp15_sumpah) || "bersumpah/berjanji";
    const nomorRegister =
      str(data.nomor) || str(data.pspp15_nomor_register);
    return {
      nomor: nomorRegister,
      paragraf_pembuka: JSON.stringify({
        pspp15_hari: str(data.pspp15_hari),
        pspp15_tanggal: str(data.pspp15_tanggal),
        pspp15_bulan: str(data.pspp15_bulan),
        pspp15_tahun: str(data.pspp15_tahun),
        pspp15_pukul: str(data.pspp15_pukul),
        pspp15_nama: str(data.pspp15_nama),
        pspp15_sumpah: sumpah,
        pspp15_agama: str(data.pspp15_agama),
        nomor_register: nomorRegister,
      }),
      paragraf_penutup: JSON.stringify({
        pspp15_janji_noun: sumpahNoun(sumpah),
      }),
      s15_saya_janji: JSON.stringify({ pspp15_sumpah: sumpah }),
    };
  },
  fields: [
    [
      {
        name: "s15_logo",
        type: "image",
        position: { x: 25.4, y: 26.11 },
        width: 73.91,
        height: 20.25,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T("s15_judul1", "BERITA ACARA", 25.4, 57.64, 160.02, {
        align: "center",
      }),
      T(
        "s15_judul2",
        "KETERANGAN AHLI DI BAWAH SUMPAH /JANJI",
        25.4,
        67.01,
        160.02,
        { align: "center" },
      ),

      psppParagraph({
        name: "paragraf_pembuka",
        text:
          "  Pada hari ini {pspp15_hari}, tanggal {pspp15_tanggal}, bulan {pspp15_bulan}, tahun {pspp15_tahun}, sekitar pukul {pspp15_pukul}, Saya {pspp15_nama} {pspp15_sumpah} sesuai dengan agama dan kepercayaan yang saya anut, yakni agama {pspp15_agama} sebagai Ahli yang akan memberi keterangan sesuai dengan keahlian saya di dalam adjudikasi Penyelesaian Sengketa Proses Pemilu pada permohonan dengan Nomor Register {nomor_register}.",
        variables: [
          "pspp15_hari",
          "pspp15_tanggal",
          "pspp15_bulan",
          "pspp15_tahun",
          "pspp15_pukul",
          "pspp15_nama",
          "pspp15_sumpah",
          "pspp15_agama",
          "nomor_register",
        ],
        sample: {
          pspp15_hari: "Senin",
          pspp15_tanggal: "16",
          pspp15_bulan: "Januari",
          pspp15_tahun: "2026",
          pspp15_pukul: "10.00 WIB",
          pspp15_nama: "Ahli Contoh, S.H.",
          pspp15_sumpah: "bersumpah",
          pspp15_agama: "Islam",
          nomor_register: "001/PS.REG/Kota Pasuruan/I/2026",
        },
        x: 32.95,
        y: baselineTop(78.16, 12, 1.8),
        width: 151.75,
        height: 6 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),

      psppParagraph({
        name: "paragraf_penutup",
        text:
          "  Demikian berita acara {pspp15_janji_noun} yang akan saya pertanggungjawabkan sesuai tuntunan agama dan kepercayaan yang saya anut.",
        variables: ["pspp15_janji_noun"],
        sample: { pspp15_janji_noun: "sumpah/janji" },
        x: 32.95,
        y: baselineTop(127.41, 12, 1.8),
        width: 151.75,
        height: 3 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),

      T("s15_saya", "Saya yang", 120.46, 164.94, 70),
      psppParagraph({
        name: "s15_saya_janji",
        text: "{pspp15_sumpah},",
        variables: ["pspp15_sumpah"],
        sample: { pspp15_sumpah: "bersumpah/berjanji" },
        x: 120.46,
        y: baselineTop(170.78, 12, 1.38),
        width: 70,
        height: 5.8,
        lineHeight: 1.38,
        align: "left",
      }),
      T(
        "s15_ttd",
        "(Nama jelas dan tanda tangan)",
        120.46,
        201.31,
        70,
      ),
    ],
  ],
};
