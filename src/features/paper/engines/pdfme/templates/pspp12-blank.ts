import type { PdfmeField } from "../layout";
import type { PdfmeDocumentTemplate } from "./types";
import { BAWASLU_PSPP_LOGO } from "./logo";
import {
  baselineTop,
  blankPspp,
  psppInput,
  psppParagraph,
  psppText,
  str,
  tanggalTanpaKota,
} from "./pspp-layout";

const LH_ID = 1.38;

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

function I(
  name: string,
  x: number,
  baseline: number,
  width: number,
  lineHeight = LH_ID,
) {
  return psppInput(name, x, baselineTop(baseline, 12, lineHeight), width, {
    lineHeight,
  });
}

function identityRow(
  fieldKey: number,
  label: string,
  baseline: number,
): PdfmeField[] {
  return [
    T(`s12_id_${fieldKey}_label`, label, 38.14, baseline, 48, {
      lineHeight: LH_ID,
    }),
    T(`s12_id_${fieldKey}_colon`, ":", 88.94, baseline, 2.5, {
      lineHeight: LH_ID,
    }),
    I(`pspp12_id_${fieldKey}`, 92.0, baseline, 92.0),
  ];
}

export const PSPP12_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomorRegister =
      str(data.nomor) || str(data.pspp12_nomor_register);
    return {
      nomor: nomorRegister,
      paragraf_pembuka: JSON.stringify({
        pspp12_tanggal: str(data.pspp12_tanggal),
        pspp12_bulan: str(data.pspp12_bulan),
        pspp12_tahun: str(data.pspp12_tahun),
        nomor_register: nomorRegister,
      }),
      pspp12_id_1: str(data.pspp12_id_1),
      pspp12_id_2: str(data.pspp12_id_2),
      pspp12_id_3: str(data.pspp12_id_3),
      pspp12_id_4: str(data.pspp12_id_4),
      pspp12_id_5: str(data.pspp12_id_5),
      pspp12_id_6: str(data.pspp12_id_6),
      pspp12_id_7: str(data.pspp12_id_7),
      pspp12_id_8: str(data.pspp12_id_8),
      pspp12_id_9: str(data.pspp12_id_9),
      pspp12_id_10: str(data.pspp12_id_10),
      paragraf_status: JSON.stringify({
        pspp12_status:
          str(data.pspp12_status) || "diterima/tidak dapat diterima",
      }),
      paragraf_alasan: JSON.stringify({
        pspp12_perbawaslu_nomor: str(data.pspp12_perbawaslu_nomor),
        pspp12_perbawaslu_tahun: str(data.pspp12_perbawaslu_tahun),
      }),
      pspp12_kota_tanggal:
        tanggalTanpaKota(data.pspp12_kota_tanggal) ||
        tanggalTanpaKota(data.tanggal),
    };
  },
  fields: [
    [
      {
        name: "s12_logo",
        type: "image",
        position: { x: 25.4, y: 25.38 },
        width: 68.53,
        height: 20.34,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T("s12_judul1", "PEMBERITAHUAN", 25.4, 57.38, 160.02, {
        align: "center",
      }),
      T(
        "s12_judul2",
        "STATUS PERMOHONAN PIHAK TERKAIT PENYELESAIAN SENGKETA",
        25.4,
        66.82,
        160.02,
        { align: "center" },
      ),
      T("s12_judul3", "PROSES PEMILU", 25.4, 71.76, 160.02, {
        align: "center",
      }),

      psppParagraph({
        name: "paragraf_pembuka",
        text:
          "  Berdasarkan hasil pemeriksaan Majelis Adjudikasi Penyelesaian Sengketa Proses Pemilu Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota pada tanggal {pspp12_tanggal}, bulan {pspp12_bulan}, tahun {pspp12_tahun}, terhadap dokumen permohonan sebagai Pihak Terkait pada penyelesaian Sengketa Proses Pemilu dengan permohonan Nomor Register {nomor_register} yang diajukan oleh:",
        variables: [
          "pspp12_tanggal",
          "pspp12_bulan",
          "pspp12_tahun",
          "nomor_register",
        ],
        sample: {
          pspp12_tanggal: "16",
          pspp12_bulan: "Januari",
          pspp12_tahun: "2026",
          nomor_register: "001/PS.REG/Kota Pasuruan/I/2026",
        },
        x: 25.44,
        y: baselineTop(88.62, 12, 1.55),
        width: 158.95,
        height: 6 * 6.56 + 0.8,
        lineHeight: 1.55,
      }),

      T("s12_id_1_label", "1. a. Nama Pekerjaan", 31.79, 131.96, 55, {
        lineHeight: LH_ID,
      }),
      T("s12_id_1_colon", ":", 88.94, 131.96, 2.5, {
        lineHeight: LH_ID,
      }),
      I("pspp12_id_1", 92.0, 131.96, 92.0),
      ...identityRow(2, "b. Kewarganegaraan", 137.8),
      ...identityRow(3, "c. Alamat", 143.63),
      ...identityRow(4, "d. Nomor Telepon/HP", 149.47),
      ...identityRow(5, "e. Alamat e-mail", 155.31),
      T("s12_id_6_label", "2. a. Nama Pekerjaan", 31.79, 161.15, 55, {
        lineHeight: LH_ID,
      }),
      T("s12_id_6_colon", ":", 88.94, 161.15, 2.5, {
        lineHeight: LH_ID,
      }),
      I("pspp12_id_6", 92.0, 161.15, 92.0),
      ...identityRow(7, "b. Kewarganegaraan", 166.99),
      ...identityRow(8, "c. Alamat", 172.83),
      ...identityRow(9, "d. Nomor Telepon/HP", 178.66),
      ...identityRow(10, "e. Alamat e-mail", 184.5),

      psppParagraph({
        name: "paragraf_status",
        text: "dinyatakan {pspp12_status}.",
        variables: ["pspp12_status"],
        sample: { pspp12_status: "diterima/tidak dapat diterima" },
        x: 32.95,
        y: baselineTop(198.81, 12, 1.2),
        width: 151.4,
        height: 5.8,
        lineHeight: 1.2,
        align: "left",
      }),

      psppParagraph({
        name: "paragraf_alasan",
        text:
          "karena tidak dapat memenuhi kelengkapan dokumen permohonan dan/atau melewati jangka waktu pengajuan permohonan sebagai Pihak Terkait sesuai dengan ketentuan Peraturan Bawaslu Nomor {pspp12_perbawaslu_nomor} Tahun {pspp12_perbawaslu_tahun} tentang Tata Cara Penyelesaian Sengketa Proses Pemilu.",
        variables: ["pspp12_perbawaslu_nomor", "pspp12_perbawaslu_tahun"],
        sample: {
          pspp12_perbawaslu_nomor: "3",
          pspp12_perbawaslu_tahun: "2022",
        },
        x: 32.95,
        y: baselineTop(214.52, 12, 1.38),
        width: 151.4,
        height: 4 * 5.84 + 0.8,
        lineHeight: 1.38,
      }),

      T("s12_pasuruan", "Pasuruan,", 127.04, 238.39, 26),
      I("pspp12_kota_tanggal", 149.0, 238.39, 40.0, 1.2),
      T(
        "s12_ketua",
        "( Ketua/Anggota (a.n. Ketua) ),",
        114.34,
        244.74,
        88,
      ),
    ],
    [
      T(
        "s12_ttd",
        "( nama dan tanda tangan )",
        114.34,
        29.28,
        95,
      ),
    ],
  ],
};
