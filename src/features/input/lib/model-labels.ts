export interface LaporanModelOption {
  code: string;
  label: string;
}

export const PELANGGARAN_MODELS: LaporanModelOption[] = [
  { code: "B1", label: "B.1 — Formulir Laporan" },
  { code: "B3", label: "B.3 — Tanda Bukti Penyampaian Laporan" },
  { code: "B3_1", label: "B.3.1 — Tanda Bukti Perbaikan Laporan" },
  { code: "B4", label: "B.4 — Pencabutan Laporan" },
];

export const SENGKETA_MODELS: LaporanModelOption[] = [
  {
    code: "PSPP1",
    label: "PSPP 1 — Permohonan Penyelesaian Sengketa Proses Pemilu",
  },
  { code: "PSPP2", label: "PSPP 2 — Surat Kuasa Khusus" },
  { code: "PSPP3", label: "PSPP 3 — Tanda Terima Dokumen" },
  {
    code: "PSPP4",
    label: "PSPP 4 — Berita Acara Verifikasi Permohonan",
  },
  {
    code: "PSPP5",
    label: "PSPP 5 — Berita Acara Verifikasi Hasil Perbaikan",
  },
  {
    code: "PSPP6",
    label: "PSPP 6 — Pemberitahuan Registrasi Permohonan",
  },
  {
    code: "PSPP7",
    label: "PSPP 7 — Pemberitahuan Permohonan Tidak Dapat Diterima",
  },
  { code: "PSPP10", label: "PSPP 10 — Daftar Alat Bukti" },
  {
    code: "PSPP11",
    label: "PSPP 11 — Putusan Gugur Permohonan Pihak Terkait",
  },
  {
    code: "PSPP12",
    label: "PSPP 12 — Pemberitahuan Status Permohonan Pihak Terkait",
  },
  { code: "PSPP13", label: "PSPP 13 — Surat Panggilan Mediasi/Adjudikasi" },
  { code: "PSPP14", label: "PSPP 14 — Jadwal Pelaksanaan Penyelesaian Sengketa" },
  { code: "PSPP15", label: "PSPP 15 — Berita Acara Keterangan Ahli" },
  { code: "PSPP16", label: "PSPP 16 — Berita Acara Keterangan Saksi" },
  { code: "PSPP17", label: "PSPP 17 — Berita Acara Mediasi" },
  { code: "PSPP18", label: "PSPP 18 — Berita Acara Adjudikasi" },
  {
    code: "PSPP19",
    label: "PSPP 19 — Putusan Terjadinya Kesepakatan Penyelesaian Sengketa",
  },
  {
    code: "PSPP20",
    label: "PSPP 20 — Putusan Gugur Penyelesaian Sengketa Proses Pemilu",
  },
  {
    code: "PSPP21",
    label:
      "PSPP 21 — Putusan Penyelesaian Sengketa Proses Pemilu",
  },
  {
    code: "PSPP22",
    label:
      "PSPP 22 — Formulir Penyelesaian Sengketa Antarpeserta Pemilu",
  },
  {
    code: "PSPP23",
    label: "PSPP 23 — Petikan Putusan Penyelesaian Sengketa Proses Pemilu",
  },
  {
    code: "PSPP24",
    label: "PSPP 24 — Buku Penerimaan Permohonan",
  },
  {
    code: "PSPP25",
    label: "PSPP 25 — Buku Register Permohonan Penyelesaian Sengketa",
  },
  {
    code: "PSPP26",
    label:
      "PSPP 26 — Tanda Terima Salinan Putusan Penyelesaian Sengketa Proses Pemilu",
  },
  {
    code: "PSPP27",
    label:
      "PSPP 27 — Buku Pencatatan Penyelesaian Sengketa Antarpeserta Pemilu",
  },
];

export function getLaporanModel(code: string) {
  return (
    PELANGGARAN_MODELS.find((model) => model.code === code) ??
    SENGKETA_MODELS.find((model) => model.code === code)
  );
}
