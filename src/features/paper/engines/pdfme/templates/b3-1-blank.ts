import { createB3BlankTemplate } from "./b3-blank";

const B3_1_SAMPLE_ROWS = [
  ["1.", "Dokumen Perbaikan Kelengkapan Laporan", "1 (satu) berkas"],
  ["2.", "Alat Bukti Tambahan", "1 (satu) berkas"],
];

/**
 * B.3.1 Tanda Bukti Perbaikan Laporan (Lampiran Perbawaslu 7/2022).
 *
 * Susunannya sama dengan B.3; perbedaannya ada pada judul, kotak model,
 * dan keterangan. Tanda bintang pada nomor tidak dicetak di PDF karena
 * keterangannya ditampilkan di panel kiri Input Laporan.
 */
export const B3_1_BLANK_TEMPLATE = createB3BlankTemplate({
  model: "B.3.1",
  judul: "TANDA BUKTI PERBAIKAN LAPORAN",
  keterangan:
    "Keterangan:\n**   diisi sesuai dengan jenis pemilunya\n***  diisi tempat, tanggal, bulan dan tahun",
  sampleRows: B3_1_SAMPLE_ROWS,
  defaultDok1: "Dokumen Perbaikan Kelengkapan Laporan",
  defaultDok1Jml: "1 (satu) berkas",
  headerBoxX: 145.9,
  headerBoxWidth: 49.5,
  nomorBintang: false,
});
