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

function I(name: string, x: number, baseline: number, width: number, lineHeight = LH_ID) {
  return psppInput(name, x, baselineTop(baseline, 12, lineHeight), width, { lineHeight });
}

function identityRow(fieldKey: number, label: string, baseline: number): PdfmeField[] {
  return [
    T(`s7_id_${fieldKey}_label`, label, 37.94, baseline, 50, { lineHeight: LH_ID }),
    T(`s7_id_${fieldKey}_colon`, ":", 88.94, baseline, 2.5, { lineHeight: LH_ID }),
    I(`pspp7_id_${fieldKey}`, 92.0, baseline, 92.0),
  ];
}

export const PSPP7_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomorTandaTerima = str(data.nomor) || str(data.pspp7_nomor_tanda_terima);
    return {
      nomor: nomorTandaTerima,
      paragraf_pembuka: JSON.stringify({
        pspp7_tanggal: str(data.pspp7_tanggal),
        pspp7_bulan: str(data.pspp7_bulan),
        pspp7_tahun: str(data.pspp7_tahun),
        pspp7_nomor_tanda_terima: nomorTandaTerima,
      }),
      pspp7_id_1: str(data.pspp7_id_1),
      pspp7_id_2: str(data.pspp7_id_2),
      pspp7_id_3: str(data.pspp7_id_3),
      pspp7_id_4: str(data.pspp7_id_4),
      pspp7_id_5: str(data.pspp7_id_5),
      pspp7_id_6: str(data.pspp7_id_6),
      pspp7_id_7: str(data.pspp7_id_7),
      pspp7_id_8: str(data.pspp7_id_8),
      pspp7_id_9: str(data.pspp7_id_9),
      pspp7_id_10: str(data.pspp7_id_10),
      pspp7_kota_tanggal:
        tanggalTanpaKota(data.pspp7_kota_tanggal) || tanggalTanpaKota(data.tanggal),
    };
  },
  fields: [
    [
      {
        name: "s7_logo",
        type: "image",
        position: { x: 25.4, y: 25.65 },
        width: 66.41,
        height: 20.33,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T("s7_judul1", "PEMBERITAHUAN", 25.4, 57.38, 160.02, { align: "center" }),
      T(
        "s7_judul2",
        "PERMOHONAN PENYELESAIAN SENGKETA PROSES PEMILU",
        25.4,
        63.96,
        160.02,
        { align: "center" },
      ),
      T("s7_judul3", "TIDAK DAPAT DITERIMA", 25.4, 70.54, 160.02, { align: "center" }),

      psppParagraph({
        name: "paragraf_pembuka",
        text:
          "  Berdasarkan Berita Acara Verifikasi, tanggal {pspp7_tanggal}, bulan {pspp7_bulan} tahun {pspp7_tahun}, terhadap dokumen permohonan dengan nomor tanda terima permohonan {pspp7_nomor_tanda_terima} yang diajukan oleh:",
        variables: ["pspp7_tanggal", "pspp7_bulan", "pspp7_tahun", "pspp7_nomor_tanda_terima"],
        sample: {
          pspp7_tanggal: "16",
          pspp7_bulan: "Januari",
          pspp7_tahun: "2026",
          pspp7_nomor_tanda_terima: "001/PS.PNM.(ONL/LG)/001/I/2026",
        },
        x: 32.95,
        y: baselineTop(83.15, 12, 1.38),
        width: 153.05,
        height: 3 * 5.84 + 0.8,
        lineHeight: 1.38,
      }),

      T("s7_id_1_label", "1. a. Nama Pekerjaan", 32.95, 104.42, 55, { lineHeight: LH_ID }),
      T("s7_id_1_colon", ":", 88.94, 104.42, 2.5, { lineHeight: LH_ID }),
      I("pspp7_id_1", 92.0, 104.42, 92.0),
      ...identityRow(2, "b. Kewarganegaraan", 111.02),
      ...identityRow(3, "c. Alamat", 117.62),
      ...identityRow(4, "d. Nomor Telepon/HP", 124.21),
      ...identityRow(5, "e. Alamat Email", 130.81),
      T("s7_id_6_label", "2. a. Nama Pekerjaan", 32.95, 137.41, 55, { lineHeight: LH_ID }),
      T("s7_id_6_colon", ":", 88.94, 137.41, 2.5, { lineHeight: LH_ID }),
      I("pspp7_id_6", 92.0, 137.41, 92.0),
      ...identityRow(7, "d. Kewarganegaraan", 144.0),
      ...identityRow(8, "c. Alamat", 150.6),
      ...identityRow(9, "d. Nomor Telepon/HP", 157.2),
      ...identityRow(10, "e. Alamat Email", 163.79),

      T(
        "s7_pernyataan",
        "dinyatakan tidak dapat diterima karena:",
        32.95,
        173.92,
        151,
      ),
      T("s7_alasan1", "objek permohonan dikecualikan;", 32.95, 183.29, 152, {
        lineHeight: 1.38,
      }),
      T("s7_alasan2", "permohonan melewati batas waktu;", 32.95, 189.12, 152, {
        lineHeight: 1.38,
      }),
      T(
        "s7_alasan3a",
        "permohonan pernah diregister pada proses penanganan",
        32.95,
        195.3,
        152,
      ),
      T(
        "s7_alasan3b",
        "pelanggaran administrasi Pemilu atau pelanggaran pidana Pemilu;",
        32.95,
        200.24,
        152,
      ),
      T(
        "s7_alasan4a",
        "permohonan merupakan sengketa yang terjadi antara calon peserta",
        32.95,
        205.48,
        152,
      ),
      T("s7_alasan4b", "Pemilu dalam satu Partai Politik;", 32.95, 210.41, 152),

      T("s7_pasuruan", "Pasuruan,", 114.34, 224.65, 26),
      I("pspp7_kota_tanggal", 137.0, 224.65, 48.0, 1.2),
      T("s7_ketua", "(Ketua/Anggota (a.n. Ketua) ),", 114.34, 234.02, 95),
    ],
    [
      T("s7_ttd", "( tanda tangan dan nama jelas )", 114.34, 29.28, 95),
    ],
  ],
};
