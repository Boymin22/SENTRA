import type { PdfmeField } from "../layout";
import type { PdfmeDocumentTemplate } from "./types";
import { BAWASLU_PSPP_LOGO } from "./logo";
import {
  baselineTop,
  blankPspp,
  psppInput,
  psppParagraph,
  psppText,
  psppTextHeight,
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
    height?: number;
    align?: "left" | "center" | "right" | "justify";
    lineHeight?: number;
  } = {},
) {
  const lineHeight = options.lineHeight ?? 1.2;
  return psppText(
    name,
    content,
    x,
    baselineTop(baseline, 12, lineHeight),
    width,
    {
      lineHeight,
      align: options.align,
      height: options.height,
    },
  );
}

function I(name: string, x: number, baseline: number, width: number) {
  return psppInput(name, x, baselineTop(baseline, 12), width);
}

const PARAGRAF_LINE_HEIGHT = 1.75;

export const PSPP26_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomor = str(data.nomor);
    const nomorRegister = str(data.pspp26_nomor_register) || nomor;
    return {
      nomor,
      s26_nomor: JSON.stringify({ nomor }),
      paragraf_penerimaan: JSON.stringify({
        nomor_register: nomorRegister,
      }),
      pspp26_nama_petugas: str(data.pspp26_nama_petugas),
      pspp26_instansi:
        str(data.pspp26_instansi) || "Bawaslu Kota Pasuruan",
      pspp26_kota_tanggal:
        tanggalTanpaKota(data.pspp26_kota_tanggal) ||
        tanggalTanpaKota(data.tanggal),
      pspp26_pukul: str(data.pspp26_pukul),
    };
  },
  fields: [
    [
      {
        name: "s26_logo",
        type: "image",
        position: { x: 25.4, y: 25.38 },
        width: 69.85,
        height: 20.34,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T("s26_judul1", "TANDA TERIMA", 25.4, 57.379, 160.02, {
        align: "center",
      }),
      T(
        "s26_judul2",
        "SALINAN PUTUSAN PENYELESAIAN SENGKETA PROSES PEMILU",
        25.4,
        66.746,
        160.02,
        { align: "center" },
      ),

      psppParagraph({
        name: "s26_nomor",
        text: "Nomor : {nomor}",
        variables: ["nomor"],
        sample: { nomor: "001/PS.TT/Kota Pasuruan/I/2026" },
        x: 25.4,
        y: baselineTop(76.112, 12, 1.2),
        width: 160.02,
        height: psppTextHeight(1, 12, 1.2) + 0.02,
        align: "center",
      }),

      psppParagraph({
        name: "paragraf_penerimaan",
        text:
          "Telah diterima Salinan Putusan Penyelesaian Sengketa Proses Pemilu\n" +
          "Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dengan\n" +
          "Nomor Register {nomor_register} yang diserahkan oleh:",
        variables: ["nomor_register"],
        sample: { nomor_register: "001/PS.REG/Kota Pasuruan/I/2026" },
        x: 25.44,
        y: baselineTop(87.524, 12, PARAGRAF_LINE_HEIGHT),
        width: 159.3,
        height:
          psppTextHeight(3, 12, PARAGRAF_LINE_HEIGHT) + 0.02,
        lineHeight: PARAGRAF_LINE_HEIGHT,
      }),

      T("s26_petugas_no", "1.", 31.785, 113.277, 5),
      T("s26_petugas_label", "Nama Petugas", 38.135, 113.277, 36),
      T("s26_petugas_colon", ":", 76.235, 113.277, 2.5),
      I("pspp26_nama_petugas", 78.94, 113.277, 105),

      T("s26_instansi_no", "2.", 31.785, 120.685, 5),
      T("s26_instansi_label", "Instansi", 38.135, 120.685, 36),
      T("s26_instansi_colon", ":", 76.235, 120.685, 2.5),
      I("pspp26_instansi", 78.94, 120.685, 105),

      T("s26_pasuruan", "Pasuruan,", 114.335, 135.502, 22),
      I("pspp26_kota_tanggal", 137.0, 135.502, 48),

      T("s26_pukul_label", "Pukul ,", 114.335, 142.91, 15),
      I("pspp26_pukul", 131.0, 142.91, 53),

      T("s26_menyerahkan", "Yang Menyerahkan,", 25.435, 157.727, 70),
      T("s26_menerima", "Yang Menerima,", 114.335, 157.727, 70),
      T(
        "s26_ttd_kiri",
        "(tanda tangan dan nama jelas)",
        25.435,
        180.146,
        80,
      ),
      T(
        "s26_ttd_kanan",
        "(tanda tangan dan nama jelas)",
        114.335,
        180.146,
        80,
      ),
    ],
  ],
};
