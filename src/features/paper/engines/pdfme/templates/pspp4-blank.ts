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
} from "./pspp-layout";
import {
  buildDokumenRows,
  psppDocumentHeaderFields,
  psppDocumentTableField,
  sampleDokumenRows,
} from "./pspp-document-table";

const LH_155 = 1.545;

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
  options: { lineHeight?: number } = {},
) {
  const lineHeight = options.lineHeight ?? 1.2;
  return psppInput(name, x, baselineTop(baseline, 12, lineHeight), width, {
    lineHeight,
  });
}

export const PSPP4_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomorTandaTerima =
      str(data.nomor) || str(data.pspp4_nomor_tanda_terima);
    const instansi =
      str(data.pspp4_instansi) ||
      "Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota";
    return {
      nomor: nomorTandaTerima,
      paragraf_pembuka: JSON.stringify({
        pspp4_hari: str(data.pspp4_hari),
        pspp4_tanggal: str(data.pspp4_tanggal),
        pspp4_bulan: str(data.pspp4_bulan),
        pspp4_tahun: str(data.pspp4_tahun),
        pspp4_pukul: str(data.pspp4_pukul),
        pspp4_instansi: instansi,
        pspp4_nomor_tanda_terima: nomorTandaTerima,
      }),
      tabel_dokumen: JSON.stringify(
        buildDokumenRows(data, "pspp4", "Lengkap/Tidak Lengkap"),
      ),
      paragraf_hasil: JSON.stringify({
        pspp4_status:
          str(data.pspp4_status) || "tidak dapat diterima/tidak lengkap/lengkap",
      }),
      paragraf_alasan: JSON.stringify({
        pspp4_alasan:
          str(data.pspp4_alasan) ||
          "keputusan merupakan objek sengketa yang dikecualikan/permohonan diajukan melawati jangka waktu",
      }),
      paragraf_perbaikan: JSON.stringify({
        pspp4_perbaikan:
          str(data.pspp4_perbaikan) || "(hasil verifikasi materiel)",
      }),
      paragraf_penyerahan: JSON.stringify({
        pspp4_tanggal_penetapan: str(data.pspp4_tanggal_penetapan),
      }),
      paragraf_karena: JSON.stringify({
        pspp4_instansi: instansi,
      }),
    };
  },
  fields: [
    [
      {
        name: "s4_logo",
        type: "image",
        position: { x: 25.4, y: 25.59 },
        width: 63.24,
        height: 20.32,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T("s4_judul1", "BERITA ACARA", 25.4, 57.38, 160.02, {
        align: "center",
      }),
      T(
        "s4_judul2",
        "VERIFIKASI PERMOHONAN PENYELESAIAN SENGKETA PROSES PEMILU",
        25.4,
        63.22,
        160.02,
        { align: "center" },
      ),

      psppParagraph({
        name: "paragraf_pembuka",
        text:
          "    Pada hari ini, {pspp4_hari} tanggal {pspp4_tanggal} bulan {pspp4_bulan} tahun {pspp4_tahun} pukul {pspp4_pukul},\n" +
          "{pspp4_instansi} telah\n" +
          "melakukan verifikasi dokumen Permohonan Penyelesaian Sengketa\n" +
          "Proses Pemilu dengan Nomor Tanda Terima {pspp4_nomor_tanda_terima} dengan hasil sebagai\n" +
          "berikut,",
        variables: [
          "pspp4_hari",
          "pspp4_tanggal",
          "pspp4_bulan",
          "pspp4_tahun",
          "pspp4_pukul",
          "pspp4_instansi",
          "pspp4_nomor_tanda_terima",
        ],
        sample: {
          pspp4_hari: "Senin",
          pspp4_tanggal: "14",
          pspp4_bulan: "Januari",
          pspp4_tahun: "2026",
          pspp4_pukul: "10.00 WIB",
          pspp4_instansi: "Bawaslu Kota Pasuruan",
          pspp4_nomor_tanda_terima: "001/PS.PNM.(ONL/LG)/001/I/2026",
        },
        x: 30.44,
        y: baselineTop(75.09, 12, LH_155),
        width: 153.88,
        height: 5 * 6.54 + 0.8,
        lineHeight: LH_155,
      }),

      ...psppDocumentHeaderFields("s4", 108.02),
      psppDocumentTableField({
        name: "tabel_dokumen",
        y: 121.8,
        rows: sampleDokumenRows("Lengkap/Tidak Lengkap"),
      }),

      psppParagraph({
        name: "paragraf_hasil",
        text:
          "    Berdasarkan hasil verifikasi formal dan materiel terhadap dokumen\n" +
          "permohonan yang diajukan oleh Pemohon, permohonan penyelesaian\n" +
          "Sengketa Proses Pemilu dinyatakan {pspp4_status};",
        variables: ["pspp4_status"],
        sample: { pspp4_status: "tidak dapat diterima/tidak lengkap/lengkap" },
        x: 30.44,
        y: baselineTop(204.89, 12, LH_155),
        width: 153.88,
        height: 4 * 6.54 + 0.8,
        lineHeight: LH_155,
      }),

      psppParagraph({
        name: "paragraf_alasan",
        text: "Karena {pspp4_alasan}",
        variables: ["pspp4_alasan"],
        sample: {
          pspp4_alasan:
            "keputusan merupakan objek sengketa yang dikecualikan/permohonan diajukan melawati jangka waktu",
        },
        x: 30.44,
        y: baselineTop(234.6, 12, LH_155),
        width: 153.88,
        height: 2 * 6.54 + 0.8,
        lineHeight: LH_155,
      }),

      T(
        "s4_point1_line1",
        "1. Pemohon wajib melengkapi dokumen permohonan yang tidak",
        37.41,
        251.21,
        147.3,
      ),
      T(
        "s4_point1_line2",
        "lengkap sebagaimana tabel di atas.",
        43.76,
        256.29,
        141,
      ),
      T(
        "s4_point2_line1",
        "2. Pemohon wajib memperbaiki dokumen permohonan",
        37.41,
        261.44,
        147.3,
      ),
      psppParagraph({
        name: "paragraf_perbaikan",
        text: "berupa {pspp4_perbaikan}",
        variables: ["pspp4_perbaikan"],
        sample: { pspp4_perbaikan: "(hasil verifikasi materiel)" },
        x: 43.76,
        y: baselineTop(266.38, 12, 1.2),
        width: 141,
        height: 5.8,
        align: "left",
      }),
    ],
    [
      psppParagraph({
        name: "paragraf_penyerahan",
        text:
          "Pemohon menyerahkan dokumen permohonan berdasarkan hasil\n" +
          "verifikasi formal dan materiel kepada Petugas Penerima Permohonan\n" +
          "paling lama 3 (tiga) hari kerja terhitung sejak tanggal penetapan\n" +
          "Surat Keputusan/ Berita Acara yaitu pada tanggal {pspp4_tanggal_penetapan}",
        variables: ["pspp4_tanggal_penetapan"],
        sample: { pspp4_tanggal_penetapan: "14 Januari 2026" },
        x: 37.41,
        y: baselineTop(39.9, 12, 1.79),
        width: 147.3,
        height: 4 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),

      psppParagraph({
        name: "paragraf_karena",
        text:
          "Karena Permohonan telah memenuhi syarat formal dan materiel\n" +
          "maka dapat diterima oleh {pspp4_instansi}",
        variables: ["pspp4_instansi"],
        sample: {
          pspp4_instansi: "Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota",
        },
        x: 37.41,
        y: baselineTop(71.0, 12, 1.38),
        width: 147.3,
        height: 3 * 5.84 + 0.8,
        lineHeight: 1.38,
      }),

      T("s4_sig_jabatan", "( Ketua/anggota )", 101.64, 91.98, 80),
      T(
        "s4_sig_nama",
        "( Nama dan tanda tangan )",
        101.64,
        120.08,
        80,
      ),
    ],
  ],
};
