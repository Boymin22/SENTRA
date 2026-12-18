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
import {
  buildDokumenRows,
  psppDocumentHeaderFields,
  psppDocumentTableField,
  sampleDokumenRows,
} from "./pspp-document-table";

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

export const PSPP5_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomorTandaTerima =
      str(data.nomor) || str(data.pspp5_nomor_tanda_terima);
    const instansi =
      str(data.pspp5_instansi) ||
      "Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota";
    const catatan = str(data.pspp5_catatan);
    return {
      nomor: nomorTandaTerima,
      paragraf_pembuka: JSON.stringify({
        pspp5_hari: str(data.pspp5_hari),
        pspp5_tanggal: str(data.pspp5_tanggal),
        pspp5_bulan: str(data.pspp5_bulan),
        pspp5_tahun: str(data.pspp5_tahun),
        pspp5_pukul: str(data.pspp5_pukul),
        pspp5_instansi: instansi,
        pspp5_nomor_tanda_terima: nomorTandaTerima,
      }),
      tabel_dokumen: JSON.stringify(
        buildDokumenRows(data, "pspp5", "Lengkap/Tidak Lengkap"),
      ),
      paragraf_hasil: JSON.stringify({
        pspp5_status: str(data.pspp5_status) || "tidak/telah",
        pspp5_register:
          str(data.pspp5_register) ||
          "tidak dapat diregister/dapat diregister",
        pspp5_catatan_frasa: catatan ? `dengan catatan ${catatan}` : "",
      }),
    };
  },
  fields: [
    [
      {
        name: "s5_logo",
        type: "image",
        position: { x: 25.4, y: 25.38 },
        width: 63.5,
        height: 20.34,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T("s5_judul1", "BERITA ACARA VERIFIKASI", 25.4, 57.38, 160.02, {
        align: "center",
      }),
      T("s5_judul2", "HASIL PERBAIKAN", 25.4, 63.22, 160.02, {
        align: "center",
      }),
      T(
        "s5_judul3",
        "PERMOHONAN PENYELESAIAN SENGKETA PROSES PEMILU",
        25.4,
        69.06,
        160.02,
        { align: "center" },
      ),

      psppParagraph({
        name: "paragraf_pembuka",
        text:
          "      Pada hari ini, {pspp5_hari} tanggal {pspp5_tanggal} bulan {pspp5_bulan} tahun {pspp5_tahun} pukul {pspp5_pukul},\n" +
          "{pspp5_instansi} telah\n" +
          "melakukan verifikasi kelengkapan dokumen Permohonan Penyelesaian\n" +
          "Sengketa Proses Pemilu dengan Nomor Tanda Terima {pspp5_nomor_tanda_terima} dengan hasil\n" +
          "sebagai berikut,",
        variables: [
          "pspp5_hari",
          "pspp5_tanggal",
          "pspp5_bulan",
          "pspp5_tahun",
          "pspp5_pukul",
          "pspp5_instansi",
          "pspp5_nomor_tanda_terima",
        ],
        sample: {
          pspp5_hari: "Selasa",
          pspp5_tanggal: "16",
          pspp5_bulan: "Januari",
          pspp5_tahun: "2026",
          pspp5_pukul: "09.00 WIB",
          pspp5_instansi: "Bawaslu Kota Pasuruan",
          pspp5_nomor_tanda_terima: "001/PS.PNM.(ONL/LG)/001/I/2026",
        },
        x: 27.94,
        y: baselineTop(80.93, 12, 1.55),
        width: 156.8,
        height: 5 * 6.56 + 0.8,
        lineHeight: 1.55,
      }),

      ...psppDocumentHeaderFields("s5", 113.84),
      psppDocumentTableField({
        name: "tabel_dokumen",
        y: 127.62,
        rows: sampleDokumenRows("Lengkap/Tidak Lengkap"),
      }),

      psppParagraph({
        name: "paragraf_hasil",
        text:
          "Berdasarkan hasil verifikasi dokumen permohonan, permohonan\n" +
          "Pemohon dinyatakan {pspp5_status} memenuhi syarat formal dan materil\n" +
          "Permohonan Penyelesaian Sengketa Proses Pemilu sehingga Permohonan\n" +
          "dinyatakan {pspp5_register} {pspp5_catatan_frasa}",
        variables: ["pspp5_status", "pspp5_register", "pspp5_catatan_frasa"],
        sample: {
          pspp5_status: "tidak/telah",
          pspp5_register: "tidak dapat diregister/dapat diregister",
          pspp5_catatan_frasa: "",
        },
        x: 27.94,
        y: baselineTop(210.73, 12, 1.38),
        width: 156.8,
        height: 4 * 5.84 + 0.8,
        lineHeight: 1.38,
      }),

      T(
        "s5_sig_page1",
        "(Ketua/Anggota (a.n. Ketua))",
        114.34,
        243.45,
        75,
      ),
    ],
    [
      T(
        "s5_sig_page2",
        "( Tanda Tangan dan Nama Jelas)",
        114.34,
        29.28,
        75,
      ),
    ],
  ],
};
