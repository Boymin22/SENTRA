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
];

export function getLaporanModel(code: string) {
  return (
    PELANGGARAN_MODELS.find((model) => model.code === code) ||
    SENGKETA_MODELS.find((model) => model.code === code)
  );
}
