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

const LH_ID = 1.55;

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
  options: { number?: string; labelX?: number } = {},
): PdfmeField[] {
  const labelX = options.labelX ?? 35.44;
  return [
    T(`s6_id_${fieldKey}_label`, label, labelX, baseline, 53, {
      lineHeight: LH_ID,
    }),
    T(`s6_id_${fieldKey}_colon`, ":", 88.94, baseline, 2.5, {
      lineHeight: LH_ID,
    }),
    I(`pspp6_id_${fieldKey}`, 92.0, baseline, 92.0),
  ];
}

export const PSPP6_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomorRegister =
      str(data.nomor) || str(data.pspp6_nomor_register) || "";
    const instansi =
      str(data.pspp6_instansi) ||
      "Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota";
    return {
      nomor: nomorRegister,
      paragraf_pembuka: JSON.stringify({
        pspp6_ba_verif: str(data.pspp6_ba_verif),
        pspp6_tanggal: str(data.pspp6_tanggal),
        pspp6_bulan: str(data.pspp6_bulan),
        pspp6_tahun: str(data.pspp6_tahun),
        pspp6_nomor_tanda_terima: str(data.pspp6_nomor_tanda_terima),
      }),
      pspp6_id_1: str(data.pspp6_id_1),
      pspp6_id_2: str(data.pspp6_id_2),
      pspp6_id_3: str(data.pspp6_id_3),
      pspp6_id_4: str(data.pspp6_id_4),
      pspp6_id_5: str(data.pspp6_id_5),
      pspp6_id_6: str(data.pspp6_id_6),
      pspp6_id_7: str(data.pspp6_id_7),
      pspp6_id_8: str(data.pspp6_id_8),
      pspp6_id_9: str(data.pspp6_id_9),
      pspp6_id_10: str(data.pspp6_id_10),
      paragraf_status: JSON.stringify({
        pspp6_status: str(data.pspp6_status) || "memenuhi/tidak memenuhi",
      }),
      paragraf_bahwa: JSON.stringify({
        pspp6_diregister:
          str(data.pspp6_diregister) ||
          "dapat diregister/tidak dapat diregister",
        pspp6_instansi: instansi,
        pspp6_pasal: str(data.pspp6_pasal),
        pspp6_perbawaslu_nomor: str(data.pspp6_perbawaslu_nomor),
        pspp6_perbawaslu_tahun: str(data.pspp6_perbawaslu_tahun),
      }),
      paragraf_register: JSON.stringify({
        pspp6_nomor_register: nomorRegister,
      }),
      pspp6_kota_tanggal:
        tanggalTanpaKota(data.pspp6_kota_tanggal) ||
        tanggalTanpaKota(data.tanggal),
    };
  },
  fields: [
    [
      {
        name: "s6_logo",
        type: "image",
        position: { x: 25.4, y: 25.65 },
        width: 64.56,
        height: 20.33,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T("s6_judul1", "PEMBERITAHUAN", 25.4, 57.38, 159.98, {
        align: "center",
      }),
      T(
        "s6_judul2",
        "REGISTRASI PERMOHONAN PENYELESAIAN SENGKETA PROSES PEMILU",
        25.4,
        65.99,
        159.98,
        { align: "center" },
      ),

      psppParagraph({
        name: "paragraf_pembuka",
        text:
          "    Berdasarkan Berita Acara Verifikasi {pspp6_ba_verif}, tanggal {pspp6_tanggal},\n" +
          "bulan {pspp6_bulan}, tahun {pspp6_tahun}, terhadap dokumen permohonan dengan\n" +
          "nomor tanda terima permohonan {pspp6_nomor_tanda_terima} yang diajukan oleh:",
        variables: [
          "pspp6_ba_verif",
          "pspp6_tanggal",
          "pspp6_bulan",
          "pspp6_tahun",
          "pspp6_nomor_tanda_terima",
        ],
        sample: {
          pspp6_ba_verif: "001/BA/PSPP/2026",
          pspp6_tanggal: "14",
          pspp6_bulan: "Januari",
          pspp6_tahun: "2026",
          pspp6_nomor_tanda_terima: "001/PS.PNM.(ONL/LG)/001/I/2026",
        },
        x: 30.44,
        y: baselineTop(83.4, 12, LH_ID),
        width: 153.88,
        height: 3 * 6.59 + 0.8,
        lineHeight: LH_ID,
      }),

      // Identitas 1
      T("s6_id_1_label", "1. a. Nama Pekerjaan", 30.44, 107.02, 58, {
        lineHeight: LH_ID,
      }),
      T("s6_id_1_colon", ":", 88.94, 107.02, 2.5, { lineHeight: LH_ID }),
      I("pspp6_id_1", 92.0, 107.02, 92.0),
      ...identityRow(2, "b. Kewarganegaraan", 113.61),
      ...identityRow(3, "c. Alamat", 120.21),
      ...identityRow(4, "d. Nomor Telepon/HP", 126.81),
      ...identityRow(5, "e. Alamat Email", 133.4),

      // Identitas 2
      T("s6_id_6_label", "2. a. Nama Pekerjaan", 30.44, 140.0, 58, {
        lineHeight: LH_ID,
      }),
      T("s6_id_6_colon", ":", 88.94, 140.0, 2.5, { lineHeight: LH_ID }),
      I("pspp6_id_6", 92.0, 140.0, 92.0),
      ...identityRow(7, "d. Kewarganegaraan", 146.6),
      ...identityRow(8, "c. Alamat", 153.19),
      ...identityRow(9, "d. Nomor Telepon/HP", 159.79),
      ...identityRow(10, "e. Alamat Email", 166.39),

      psppParagraph({
        name: "paragraf_status",
        text: "dinyatakan {pspp6_status} syarat formal dan materiel",
        variables: ["pspp6_status"],
        sample: { pspp6_status: "memenuhi/tidak memenuhi" },
        x: 30.44,
        y: baselineTop(176.51, 12, LH_ID),
        width: 153.88,
        height: 5.8,
        lineHeight: LH_ID,
        align: "left",
      }),

      psppParagraph({
        name: "paragraf_bahwa",
        text:
          "    Bahwa permohonan penyelesaian Sengketa Proses Pemilu tersebut\n" +
          "dinyatakan {pspp6_diregister} oleh\n" +
          "{pspp6_instansi}\n" +
          "sesuai dengan ketentuan Pasal {pspp6_pasal} Ayat Perbawaslu Nomor {pspp6_perbawaslu_nomor} Tahun\n" +
          "{pspp6_perbawaslu_tahun} Tentang Tata Cara Penyelesaian sengketa proses pemilu",
        variables: [
          "pspp6_diregister",
          "pspp6_instansi",
          "pspp6_pasal",
          "pspp6_perbawaslu_nomor",
          "pspp6_perbawaslu_tahun",
        ],
        sample: {
          pspp6_diregister: "dapat diregister/tidak dapat diregister",
          pspp6_instansi: "Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota",
          pspp6_pasal: "25",
          pspp6_perbawaslu_nomor: "3",
          pspp6_perbawaslu_tahun: "2022",
        },
        x: 30.44,
        y: baselineTop(186.64, 12, 1.79),
        width: 153.88,
        height: 5 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),

      psppParagraph({
        name: "paragraf_register",
        text:
          "    Bahwa petugas penerima permohonan penyelesaian Sengketa Proses\n" +
          "Pemilu telah mencatat permohonan Pemohon di dalam Buku Register\n" +
          "Penyelesaian Sengketa Proses Pemilu dengan Nomor\n" +
          "Register {pspp6_nomor_register}",
        variables: ["pspp6_nomor_register"],
        sample: {
          pspp6_nomor_register: "001/PS.REG/Kota Pasuruan/I/2026",
        },
        x: 30.44,
        y: baselineTop(228.0, 12, 1.79),
        width: 153.88,
        height: 4 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),
    ],
    [
      T("s6_pasuruan", "Pasuruan,", 114.34, 29.28, 26),
      I("pspp6_kota_tanggal", 137.0, 29.28, 48.0, 1.2),
      T(
        "s6_sig_jabatan",
        "(Ketua/Anggota (a.n. Ketua))",
        114.34,
        34.36,
        85,
      ),
      T(
        "s6_sig_nama",
        "( Tanda tangan nama jelas )",
        114.34,
        59.76,
        85,
      ),
    ],
  ],
};
