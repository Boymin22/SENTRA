/* Skema formulir input laporan B.1, B.3, B.3.1, dan B.4. */

export interface LaporanField {
  key: string;
  label: string;
  type: "text" | "textarea" | "select";
  options?: string[];
  /**
   * Sumber pilihan dinamis. `"staff"` memakai daftar pegawai aktif dari
   * Pengaturan → Pegawai; bila daftar kosong, field kembali menjadi
   * isian teks biasa.
   */
  optionsSource?: "staff";
  span?: number;
  placeholder?: string;
  hint?: string;
  rows?: number;
}

export interface LaporanSection {
  title: string;
  fields: LaporanField[];
}

export type LaporanSchemas = Record<string, LaporanSection[]>;

export const LAPORAN_FORM_SCHEMAS: LaporanSchemas = {
  B1: [
    {
      title: "Identitas Laporan",
      fields: [
        {
          key: "nomor",
          label: "Nomor Laporan",
          type: "text",
          span: 2,
          placeholder: "Contoh: 001/LP/PL/Kota-Pasuruan/…",
        },
      ],
    },
    {
      title: "1. Identitas Pelapor",
      fields: [
        {
          key: "pelapor_nama",
          label: "Nama",
          type: "text",
          placeholder: "Nama lengkap pelapor",
        },
        {
          key: "pelapor_ttl",
          label: "Tempat/Tgl Lahir",
          type: "text",
          placeholder: "Contoh: Pasuruan, 1 Januari 1990",
        },
        {
          key: "pelapor_jk",
          label: "Jenis Kelamin",
          type: "select",
          options: ["Laki-laki", "Perempuan"],
        },
        { key: "pelapor_pekerjaan", label: "Pekerjaan", type: "text" },
        {
          key: "pelapor_wni",
          label: "Kewarganegaraan",
          type: "text",
          placeholder: "WNI / WNA",
        },
        {
          key: "pelapor_alamat",
          label: "Alamat",
          type: "textarea",
          span: 2,
        },
        { key: "pelapor_hp", label: "No.Telp/HP", type: "text" },
        { key: "pelapor_email", label: "E-Mail", type: "text" },
      ],
    },
    {
      title: "2. Identitas Terlapor",
      fields: [
        { key: "terlapor_nama", label: "Nama", type: "text" },
        {
          key: "terlapor_alamat",
          label: "Alamat",
          type: "textarea",
          span: 2,
        },
        { key: "terlapor_hp", label: "No. Telp/HP", type: "text" },
      ],
    },
    {
      title: "3. Peristiwa yang Dilaporkan",
      fields: [
        {
          key: "peristiwa_nama",
          label: "Peristiwa",
          type: "text",
          span: 2,
        },
        {
          key: "peristiwa_tempat",
          label: "Tempat Kejadian",
          type: "text",
          span: 2,
        },
        {
          key: "peristiwa_tgl_kejadian",
          label: "Hari dan Tanggal Kejadian",
          type: "text",
        },
        {
          key: "peristiwa_tgl_diketahui",
          label: "Hari dan Tanggal Diketahui",
          type: "text",
        },
      ],
    },
    {
      title: "4. Saksi-saksi",
      fields: [
        { key: "saksi1_nama", label: "Saksi 1 — Nama", type: "text" },
        {
          key: "saksi1_hp",
          label: "Saksi 1 — No. Telp / HP",
          type: "text",
        },
        {
          key: "saksi1_alamat",
          label: "Saksi 1 — Alamat",
          type: "text",
          span: 2,
        },
        { key: "saksi2_nama", label: "Saksi 2 — Nama", type: "text" },
        {
          key: "saksi2_hp",
          label: "Saksi 2 — No. Telp / HP",
          type: "text",
        },
        {
          key: "saksi2_alamat",
          label: "Saksi 2 — Alamat",
          type: "text",
          span: 2,
        },
        { key: "saksi3_nama", label: "Saksi 3 — Nama", type: "text" },
        {
          key: "saksi3_hp",
          label: "Saksi 3 — No. Telp / HP",
          type: "text",
        },
        {
          key: "saksi3_alamat",
          label: "Saksi 3 — Alamat",
          type: "text",
          span: 2,
        },
      ],
    },
    {
      title: "5. Bukti-Bukti",
      fields: [
        { key: "bukti_a", label: "Bukti a", type: "text", span: 2 },
        { key: "bukti_b", label: "Bukti b", type: "text", span: 2 },
      ],
    },
    {
      title: "6. Uraian Singkat Kejadian",
      fields: [
        {
          key: "uraian",
          label: "Uraian kronologis",
          type: "textarea",
          span: 2,
          rows: 6,
        },
      ],
    },
    {
      title: "7. Tempat, Tanggal & Tanda Tangan",
      fields: [
        { key: "dilaporkan_di", label: "Dilaporkan di", type: "text" },
        { key: "dilaporkan_pukul", label: "Pukul", type: "text" },
        {
          key: "tanggal",
          label: "Hari dan Tanggal Laporan",
          type: "text",
          span: 2,
        },
        {
          key: "penerima",
          label: "Nama Penerima Laporan",
          type: "select",
          optionsSource: "staff",
          hint: "Pilih dari daftar pegawai di Pengaturan → Pegawai.",
        },
      ],
    },
  ],
  B3: [
    {
      title: "Identitas Penerima Laporan",
      fields: [
        {
          key: "nomor",
          label: "Nomor Tanda Bukti",
          type: "text",
          span: 2,
        },
        { key: "pelapor", label: "Nama", type: "text" },
        { key: "ttl", label: "Tempat / Tanggal Lahir", type: "text" },
        { key: "hp", label: "No. Telp / HP", type: "text" },
        { key: "waktu", label: "Waktu", type: "text" },
        { key: "alamat", label: "Alamat", type: "textarea", span: 2 },
        { key: "tanggal", label: "Hari & Tanggal", type: "text" },
      ],
    },
    {
      title: "Dokumen yang Disampaikan",
      fields: [
        {
          key: "dok1",
          label: "Dokumen 1 — Bentuk",
          type: "text",
          span: 2,
        },
        { key: "dok1_jml", label: "Dokumen 1 — Jumlah", type: "text" },
        {
          key: "bukti_a",
          label: "Dokumen 2 — Bentuk",
          type: "text",
          span: 2,
        },
        { key: "dok2_jml", label: "Dokumen 2 — Jumlah", type: "text" },
        {
          key: "bukti_b",
          label: "Dokumen 3 — Bentuk",
          type: "text",
          span: 2,
        },
        { key: "dok3_jml", label: "Dokumen 3 — Jumlah", type: "text" },
        {
          key: "dokumen_tambahan",
          label: "Dokumen Tambahan",
          type: "textarea",
          span: 2,
          rows: 3,
          placeholder:
            "Satu dokumen per baris, contoh: Fotokopi KTP | 1 lembar",
        },
      ],
    },
    {
      title: "Tempat, Tanggal & Tanda Tangan",
      fields: [
        {
          key: "tempat_tgl_ttd",
          label: "Tempat & Tanggal",
          type: "text",
          span: 2,
        },
        {
          key: "penerima",
          label: "Nama Penerima Laporan",
          type: "select",
          optionsSource: "staff",
          hint: "Pilih dari daftar pegawai di Pengaturan → Pegawai.",
        },
      ],
    },
  ],
  B4: [
    {
      title: "Tujuan Pencabutan",
      fields: [
        {
          key: "di_tempat",
          label: "Ditujukan ke (di)",
          type: "text",
          span: 2,
        },
      ],
    },
    {
      title: "Isi Pencabutan Laporan",
      fields: [
        { key: "hari_lapor", label: "Hari Laporan", type: "text" },
        { key: "tanggal", label: "Tanggal Laporan", type: "text" },
        {
          key: "nomor",
          label: "Nomor Tanda Bukti Penyampaian Laporan",
          type: "text",
          span: 2,
        },
        {
          key: "alasan",
          label: "Alasan Pencabutan",
          type: "textarea",
          span: 2,
          rows: 4,
        },
      ],
    },
    {
      title: "Tanda Tangan",
      fields: [
        {
          key: "tempat_tgl_ttd",
          label: "Tempat & Tanggal",
          type: "text",
          span: 2,
        },
        { key: "pelapor", label: "Nama Pelapor", type: "text" },
      ],
    },
  ],
};

// B.3.1 memakai susunan isian yang sama dengan B.3, tetapi label
// disesuaikan dengan formulir Tanda Bukti Perbaikan Laporan.
function cloneSections(
  sections: LaporanSection[],
  overrides: Record<
    string,
    Partial<Pick<LaporanField, "label" | "placeholder" | "hint">>
  > = {},
): LaporanSection[] {
  return sections.map((section) => ({
    title: section.title,
    fields: section.fields.map((field) => ({
      ...field,
      ...(overrides[field.key] ?? {}),
    })),
  }));
}

LAPORAN_FORM_SCHEMAS.B3_1 = cloneSections(LAPORAN_FORM_SCHEMAS.B3, {
  nomor: {
    label: "Nomor Tanda Bukti Penyampaian Laporan",
    placeholder: "Nomor sama dengan Tanda Bukti Penyampaian Laporan (B.3)",
    hint: "* diberi nomor yang sama dengan Tanda Bukti Penyampaian Laporan",
  },
  dok1: {
    label: "Dokumen 1 — Bentuk",
    placeholder: "Dokumen Perbaikan Kelengkapan Laporan",
  },
  dok1_jml: { placeholder: "1 (satu) berkas" },
  bukti_a: { placeholder: "Alat Bukti Tambahan" },
}).map((section) =>
  section.title === "Dokumen yang Disampaikan"
    ? { ...section, title: "Dokumen Perbaikan yang Disampaikan" }
    : section,
);

// PSPP 1 — Permohonan Penyelesaian Sengketa Proses Pemilu.
LAPORAN_FORM_SCHEMAS.PSPP1 = [
  {
    title: "Nomor & Lampiran",
    fields: [
      {
        key: "nomor",
        label: "Nomor Surat",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PSPP/KOTA/2026",
        hint: "* diisi sesuai dengan nomor permohonan Pemohon",
      },
      {
        key: "lampiran",
        label: "Lampiran",
        type: "text",
        span: 2,
        placeholder: "Contoh: 1 berkas",
      },
    ],
  },
  {
    title: "1. Identitas Pemohon",
    fields: [
      {
        key: "pspp1_id_1",
        label: "a. Nama Pekerjaan",
        type: "text",
        span: 2,
        placeholder: "Nama lengkap / pekerjaan pemohon",
      },
      {
        key: "pspp1_id_2",
        label: "b. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp1_id_3", label: "c. Alamat", type: "text", span: 2 },
      { key: "pspp1_id_4", label: "d. Nomor Telepen/HP", type: "text" },
      { key: "pspp1_id_5", label: "e. Alamat e-mail", type: "text" },
    ],
  },
  {
    title: "2. Identitas Termohon",
    fields: [
      {
        key: "pspp1_id_6",
        label: "a. Nama Pekerjaan",
        type: "text",
        span: 2,
        placeholder: "Contoh: KPU Kota Pasuruan",
      },
      {
        key: "pspp1_id_7",
        label: "b. Kewarganegaraan",
        type: "text",
      },
      { key: "pspp1_id_8", label: "c. Alamat", type: "text", span: 2 },
      { key: "pspp1_id_9", label: "d. Nomor Telepon/HP", type: "text" },
      { key: "pspp1_id_10", label: "e. Alamat e-mail", type: "text" },
    ],
  },
  {
    title: "3. Kuasa & Advokat",
    fields: [
      {
        key: "pspp1_partai",
        label: "Partai Politik",
        type: "text",
        span: 2,
      },
      {
        key: "pspp1_surat_kuasa_nomor",
        label: "Nomor Surat Kuasa Khusus",
        type: "text",
      },
      {
        key: "pspp1_surat_kuasa_tanggal",
        label: "Tanggal Surat Kuasa Khusus",
        type: "text",
      },
      { key: "pspp1_kuasa_1", label: "Penerima Kuasa 1", type: "text" },
      { key: "pspp1_kuasa_2", label: "Penerima Kuasa 2", type: "text" },
      {
        key: "pspp1_advokat_kedudukan",
        label: "Advokat — Kedudukan",
        type: "text",
      },
      {
        key: "pspp1_advokat_alamat",
        label: "Advokat — Alamat",
        type: "text",
        span: 2,
      },
      { key: "pspp1_advokat_telp", label: "Advokat — Telp/HP", type: "text" },
      { key: "pspp1_advokat_nomor", label: "Advokat — Nomor", type: "text" },
      { key: "pspp1_advokat_email", label: "Advokat — Email", type: "text" },
    ],
  },
  {
    title: "4. Objek Sengketa",
    fields: [
      {
        key: "pspp1_objek_nomor",
        label: "Nomor Keputusan/Berita Acara",
        type: "text",
      },
      { key: "pspp1_objek_tahun", label: "Tahun", type: "text" },
      {
        key: "pspp1_objek_tentang",
        label: "Tentang",
        type: "text",
        span: 2,
      },
      { key: "pspp1_objek_tanggal", label: "Tanggal", type: "text" },
    ],
  },
  {
    title: "5. Pihak Termohon (KPU)",
    fields: [
      {
        key: "pspp1_termohon_kedudukan",
        label: "Kedudukan",
        type: "text",
      },
      {
        key: "pspp1_termohon_alamat",
        label: "Alamat",
        type: "text",
        span: 2,
      },
      {
        key: "pspp1_termohon_telp",
        label: "Nomor Telepon",
        type: "text",
      },
    ],
  },
  {
    title: "6. Tanda Tangan & Tanggal",
    fields: [
      {
        key: "pspp1_kota_tanggal",
        label: "Tempat & Tanggal Surat",
        type: "text",
        span: 2,
        placeholder: "Contoh: Pasuruan, 14 Januari 2026",
        hint: "Ditulis lengkap di kanan atas tanda tangan.",
      },
    ],
  },
];

// PSPP 2 — Surat Kuasa Khusus.
LAPORAN_FORM_SCHEMAS.PSPP2 = [
  {
    title: "Informasi Surat Kuasa",
    fields: [
      {
        key: "nomor",
        label: "Nomor Surat Kuasa",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/SK/PSPP/2026",
        hint: "* diisi sesuai dengan nomor surat kuasa khusus",
      },
      {
        key: "pspp2_kota_tanggal",
        label: "Tanggal Surat Kuasa",
        type: "text",
        span: 2,
        placeholder: "Contoh: 14 Januari 2026",
        hint: "Ditulis setelah “Pasuruan, ” di halaman 2; tanda **) hilang setelah diisi.",
      },
    ],
  },
  {
    title: "Pemberi Kuasa 1",
    fields: [
      {
        key: "pspp2_p1_nama",
        label: "Nama",
        type: "text",
        span: 2,
        placeholder: "Nama lengkap Pemberi Kuasa 1",
      },
      {
        key: "pspp2_p1_jabatan",
        label: "Jabatan",
        type: "text",
        span: 2,
        placeholder: "Contoh: Ketua Umum DPC Partai …",
        hint: "** diisi jabatan Pemberi Kuasa; pilihan bawaan blangko diganti seluruhnya.",
      },
      {
        key: "pspp2_p1_ttl",
        label: "Tempat/Tgl Lahir",
        type: "text",
        span: 2,
      },
      {
        key: "pspp2_p1_wn",
        label: "Warga Negara",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp2_p1_pekerjaan", label: "Pekerjaan", type: "text" },
      {
        key: "pspp2_p1_alamat",
        label: "Alamat",
        type: "textarea",
        span: 2,
      },
    ],
  },
  {
    title: "Pemberi Kuasa 2",
    fields: [
      {
        key: "pspp2_p2_nama",
        label: "Nama",
        type: "text",
        span: 2,
        placeholder: "Nama lengkap Pemberi Kuasa 2",
      },
      {
        key: "pspp2_p2_jabatan",
        label: "Jabatan",
        type: "text",
        span: 2,
        placeholder: "Contoh: Sekretaris DPC Partai …",
        hint: "** diisi jabatan Pemberi Kuasa; pilihan bawaan blangko diganti seluruhnya.",
      },
      {
        key: "pspp2_p2_ttl",
        label: "Tempat/Tgl Lahir",
        type: "text",
        span: 2,
      },
      {
        key: "pspp2_p2_wn",
        label: "Warga Negara",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp2_p2_pekerjaan", label: "Pekerjaan", type: "text" },
      {
        key: "pspp2_p2_alamat",
        label: "Alamat",
        type: "textarea",
        span: 2,
      },
    ],
  },
  {
    title: "Daftar Penerima Kuasa",
    fields: [
      { key: "pspp2_kuasa_1", label: "Penerima Kuasa 1", type: "text", span: 2 },
      { key: "pspp2_kuasa_2", label: "Penerima Kuasa 2", type: "text", span: 2 },
      { key: "pspp2_kuasa_3", label: "Penerima Kuasa 3", type: "text", span: 2 },
      {
        key: "pspp2_alamat_kantor",
        label: "Alamat Kantor Advokat/Konsultan Hukum",
        type: "text",
        span: 2,
      },
    ],
  },
];
