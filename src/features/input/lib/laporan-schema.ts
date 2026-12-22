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
        {
          key: "bukti_a",
          label: "Bukti a",
          type: "text",
          span: 2,
          placeholder: "Deskripsi bukti a, mis. Foto dokumentasi lokasi",
        },
        {
          key: "bukti_a_drive",
          label: "Link Google Drive Bukti a (opsional)",
          type: "text",
          span: 2,
          placeholder: "https://drive.google.com/...",
          hint: "Tempel tautan Google Drive untuk bukti a; tautan dicetak pada halaman Lampiran Alat Bukti.",
        },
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

// ---------------------------------------------------------------------
// Formulir Sengketa (PSPP 1–3)
// ---------------------------------------------------------------------

LAPORAN_FORM_SCHEMAS.PSPP1 = [
  {
    title: "Identitas Surat Permohonan",
    fields: [
      {
        key: "nomor",
        label: "Nomor Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PSPP/KOTA/2026",
        hint: "Diisi sesuai nomor permohonan Pemohon.",
      },
      {
        key: "lampiran",
        label: "Lampiran",
        type: "text",
        placeholder: "Contoh: 1 berkas",
      },
      {
        key: "pspp1_kota_tanggal",
        label: "Tempat, Tanggal Surat (setelah \"Pasuruan,\")",
        type: "text",
        placeholder: "Contoh: 14 Januari 2026",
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
      { key: "pspp1_id_4", label: "d. Nomor Telepen/HP", type: "text" },
      {
        key: "pspp1_id_3",
        label: "c. Alamat",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp1_id_5",
        label: "e. Alamat e-mail",
        type: "text",
        span: 2,
      },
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
      { key: "pspp1_id_7", label: "b. Kewarganegaraan", type: "text" },
      { key: "pspp1_id_9", label: "d. Nomor Telepon/HP", type: "text" },
      {
        key: "pspp1_id_8",
        label: "c. Alamat",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp1_id_10",
        label: "e. Alamat e-mail",
        type: "text",
        span: 2,
      },
    ],
  },
  {
    title: "Kedudukan, Surat Kuasa & Advokat",
    fields: [
      {
        key: "pspp1_partai",
        label: "Partai Politik (bila bertindak atas nama partai)",
        type: "text",
        span: 2,
      },
      { key: "pspp1_surat_kuasa_nomor", label: "Nomor Surat Kuasa Khusus", type: "text" },
      { key: "pspp1_surat_kuasa_tanggal", label: "Tanggal Surat Kuasa Khusus", type: "text" },
      { key: "pspp1_kuasa_1", label: "Penerima Kuasa 1", type: "text", span: 2 },
      { key: "pspp1_kuasa_2", label: "Penerima Kuasa 2", type: "text", span: 2 },
      { key: "pspp1_kuasa_3", label: "Penerima Kuasa 3 (opsional)", type: "text", span: 2 },
      { key: "pspp1_advokat_kedudukan", label: "Kedudukan Advokat", type: "text" },
      { key: "pspp1_advokat_nomor", label: "Nomor Advokat", type: "text" },
      { key: "pspp1_advokat_telp", label: "Nomor Telepon/HP Advokat", type: "text" },
      {
        key: "pspp1_advokat_email",
        label: "Alamat e-mail Advokat",
        type: "text",
      },
      {
        key: "pspp1_advokat_alamat",
        label: "Alamat Advokat",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
  {
    title: "Objek Sengketa & Termohon",
    fields: [
      { key: "pspp1_objek_nomor", label: "Nomor Keputusan / Berita Acara", type: "text" },
      { key: "pspp1_objek_tahun", label: "Tahun", type: "text" },
      {
        key: "pspp1_objek_tentang",
        label: "Tentang",
        type: "text",
        span: 2,
      },
      { key: "pspp1_objek_tanggal", label: "Tanggal Keputusan / Berita Acara", type: "text" },
      { key: "pspp1_termohon_kedudukan", label: "Kedudukan Termohon", type: "text" },
      { key: "pspp1_termohon_telp", label: "Nomor Telepon Termohon", type: "text" },
      {
        key: "pspp1_termohon_alamat",
        label: "Alamat Termohon",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
  {
    title: "Isi Permohonan (Bagian II–VIII)",
    fields: [
      {
        key: "pspp1_bagian_2",
        label: "II. Kewenangan Bawaslu Kota Pasuruan",
        type: "textarea",
        span: 2,
        rows: 3,
      },
      {
        key: "pspp1_bagian_3",
        label: "III. Kedudukan Hukum Pemohon",
        type: "textarea",
        span: 2,
        rows: 3,
      },
      {
        key: "pspp1_bagian_4",
        label: "IV. Kedudukan Hukum Termohon",
        type: "textarea",
        span: 2,
        rows: 3,
      },
      {
        key: "pspp1_bagian_5",
        label: "V. Tenggat Waktu Pengajuan Permohonan",
        type: "textarea",
        span: 2,
        rows: 3,
      },
      {
        key: "pspp1_bagian_6",
        label: "VI. Pokok Permohonan",
        type: "textarea",
        span: 2,
        rows: 3,
      },
      {
        key: "pspp1_bagian_7",
        label: "VII. Alasan Permohonan",
        type: "textarea",
        span: 2,
        rows: 3,
      },
      {
        key: "pspp1_bagian_8",
        label: "VIII. Petitum (hal-hal yang dimohonkan Pemohon)",
        type: "textarea",
        span: 2,
        rows: 3,
      },
    ],
  },
  {
    title: "Penandatanganan",
    fields: [
      { key: "pspp1_nama_pemohon", label: "Nama Pemohon (tanda tangan)", type: "text" },
      {
        key: "pspp1_nama_kuasa_hukum",
        label: "Nama Kuasa Hukum (tanda tangan)",
        type: "text",
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP2 = [
  {
    title: "Identitas Surat Kuasa",
    fields: [
      {
        key: "nomor",
        label: "Nomor Surat Kuasa",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/SK/PSPP/2026",
        hint: "Diisi sesuai nomor surat kuasa khusus.",
      },
      {
        key: "pspp2_kota_tanggal",
        label: "Tempat, Tanggal Surat (setelah \"Pasuruan,\")",
        type: "text",
        span: 2,
        placeholder: "Contoh: 14 Januari 2026",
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
      },
      { key: "pspp2_p1_ttl", label: "Tempat/Tgl Lahir", type: "text" },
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
        rows: 2,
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
      },
      { key: "pspp2_p2_ttl", label: "Tempat/Tgl Lahir", type: "text" },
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
        rows: 2,
      },
    ],
  },
  {
    title: "Penerima Kuasa & Kantor Advokat",
    fields: [
      { key: "pspp2_kuasa_1", label: "Penerima Kuasa 1", type: "text", span: 2 },
      { key: "pspp2_kuasa_2", label: "Penerima Kuasa 2", type: "text", span: 2 },
      { key: "pspp2_kuasa_3", label: "Penerima Kuasa 3", type: "text", span: 2 },
      {
        key: "pspp2_alamat_kantor",
        label: "Alamat Kantor Advokat/Konsultan Hukum",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
];

const PSPP3_DOKUMEN = [
  "Permohonan / Jawaban",
  "Kartu Tanda Penduduk Pemohon",
  "Objek Sengketa",
  "Alat Bukti",
  "Daftar Alat Bukti",
  "Surat Kuasa Khusus",
  "Kartu Tanda Penduduk Kuasa Hukum",
  "Kartu Advokat",
  "Berita Acara Sumpah Advokat",
];

function pspp3RincianFields(): LaporanField[] {
  const fields: LaporanField[] = [];
  PSPP3_DOKUMEN.forEach((nama, index) => {
    const n = index + 1;
    fields.push(
      {
        key: `pspp3_r${n}_cetak`,
        label: `${n}. ${nama} — Dok. Cetak`,
        type: "text",
        placeholder: "Jumlah",
      },
      {
        key: `pspp3_r${n}_digital`,
        label: `${n}. ${nama} — Dok. Digital`,
        type: "text",
        placeholder: "Jumlah",
      },
      {
        key: `pspp3_r${n}_keterangan`,
        label: `${n}. ${nama} — Keterangan`,
        type: "text",
        span: 2,
        placeholder: "Bentuk/format dokumen, mis. asli/fotokopi/doc/pdf",
      },
    );
  });
  return fields;
}

function pspp3BarisTambahan(n: number): LaporanField[] {
  return [
    {
      key: `pspp3_r${n}_jenis`,
      label: `Baris ${n} — Jenis Dokumen`,
      type: "text",
      span: 2,
    },
    {
      key: `pspp3_r${n}_cetak`,
      label: `Baris ${n} — Dok. Cetak`,
      type: "text",
      placeholder: "Jumlah",
    },
    {
      key: `pspp3_r${n}_digital`,
      label: `Baris ${n} — Dok. Digital`,
      type: "text",
      placeholder: "Jumlah",
    },
    {
      key: `pspp3_r${n}_keterangan`,
      label: `Baris ${n} — Keterangan`,
      type: "text",
      span: 2,
    },
  ];
}

LAPORAN_FORM_SCHEMAS.PSPP3 = [
  {
    title: "Identitas Tanda Terima",
    fields: [
      {
        key: "nomor",
        label: "Nomor Tanda Terima",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.PNM.(ONL/LG)/Kota Pasuruan/I/2026",
      },
      {
        key: "pelapor",
        label: "Nama Pemohon / Pihak Terkait (Baris 1)",
        type: "text",
        span: 2,
      },
      {
        key: "pspp3_nama_2",
        label: "Nama Tambahan (Baris 2)",
        type: "text",
      },
      {
        key: "pspp3_nama_3",
        label: "Nama Tambahan (Baris 3, opsional)",
        type: "text",
      },
      { key: "pspp3_hari", label: "Hari", type: "text", placeholder: "Senin" },
      { key: "pspp3_tanggal", label: "Tanggal (angka)", type: "text", placeholder: "14" },
      { key: "pspp3_bulan", label: "Bulan", type: "text", placeholder: "Januari" },
      { key: "pspp3_tahun", label: "Tahun", type: "text", placeholder: "2026" },
      { key: "pspp3_pukul", label: "Pukul", type: "text", placeholder: "10.00 WIB" },
      {
        key: "pspp3_diserahkan_oleh",
        label: "Diserahkan oleh",
        type: "text",
        span: 2,
      },
    ],
  },
  {
    title: "Rincian Dokumen 1–9",
    fields: pspp3RincianFields(),
  },
  {
    title: "Rincian Dokumen 10–11 & Tambahan",
    fields: [
      ...pspp3BarisTambahan(10),
      ...pspp3BarisTambahan(11),
      {
        key: "pspp3_dokumen_tambahan",
        label: "Dokumen Tambahan (mulai baris 12)",
        type: "textarea",
        span: 2,
        rows: 3,
        placeholder:
          "Satu dokumen per baris: Jenis Dokumen | Cetak | Digital | Keterangan",
      },
    ],
  },
];

function psppDokumenRincianFields(
  prefix: string,
  keteranganPlaceholder = "Bentuk/format dokumen",
): LaporanField[] {
  const fields: LaporanField[] = [];
  PSPP3_DOKUMEN.forEach((nama, index) => {
    const n = index + 1;
    fields.push(
      {
        key: `${prefix}_r${n}_cetak`,
        label: `${n}. ${nama} — Dok. Cetak`,
        type: "text",
        placeholder: "Jumlah",
      },
      {
        key: `${prefix}_r${n}_digital`,
        label: `${n}. ${nama} — Dok. Digital`,
        type: "text",
        placeholder: "Jumlah",
      },
      {
        key: `${prefix}_r${n}_keterangan`,
        label: `${n}. ${nama} — Keterangan`,
        type: "text",
        span: 2,
        placeholder: keteranganPlaceholder,
      },
    );
  });
  return fields;
}

function psppDokumenBarisTambahan(
  prefix: string,
  n: number,
  keteranganPlaceholder = "Keterangan",
): LaporanField[] {
  return [
    {
      key: `${prefix}_r${n}_jenis`,
      label: `Baris ${n} — Jenis Dokumen`,
      type: "text",
      span: 2,
    },
    {
      key: `${prefix}_r${n}_cetak`,
      label: `Baris ${n} — Dok. Cetak`,
      type: "text",
      placeholder: "Jumlah",
    },
    {
      key: `${prefix}_r${n}_digital`,
      label: `Baris ${n} — Dok. Digital`,
      type: "text",
      placeholder: "Jumlah",
    },
    {
      key: `${prefix}_r${n}_keterangan`,
      label: `Baris ${n} — Keterangan`,
      type: "text",
      span: 2,
      placeholder: keteranganPlaceholder,
    },
  ];
}

const KETERANGAN_VERIFIKASI = "Lengkap/Tidak Lengkap";

LAPORAN_FORM_SCHEMAS.PSPP4 = [
  {
    title: "Identitas Arsip",
    fields: [
      {
        key: "pelapor",
        label: "Nama Pemohon / Kuasa Hukum (untuk arsip)",
        type: "text",
        span: 2,
        hint: "Dipakai untuk pengelompokan arsip; tidak dicetak di PDF.",
      },
    ],
  },
  {
    title: "Waktu & Instansi Verifikasi",
    fields: [
      {
        key: "nomor",
        label: "Nomor Tanda Terima Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.PNM.(ONL/LG)/001/I/2026",
      },
      { key: "pspp4_hari", label: "Hari", type: "text", placeholder: "Senin" },
      { key: "pspp4_tanggal", label: "Tanggal (angka)", type: "text", placeholder: "14" },
      { key: "pspp4_bulan", label: "Bulan", type: "text", placeholder: "Januari" },
      { key: "pspp4_tahun", label: "Tahun", type: "text", placeholder: "2026" },
      { key: "pspp4_pukul", label: "Pukul", type: "text", placeholder: "10.00 WIB" },
      {
        key: "pspp4_instansi",
        label: "Instansi Bawaslu",
        type: "text",
        span: 2,
        placeholder: "Contoh: Bawaslu Kota Pasuruan",
        hint: "Bila dikosongkan, dicetak pilihan \"Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota\".",
      },
    ],
  },
  {
    title: "Hasil Verifikasi",
    fields: [
      {
        key: "pspp4_status",
        label: "Status Permohonan",
        type: "select",
        options: ["tidak dapat diterima", "tidak lengkap", "lengkap"],
      },
      {
        key: "pspp4_alasan",
        label: "Alasan Verifikasi",
        type: "textarea",
        span: 2,
        rows: 2,
        placeholder:
          "keputusan merupakan objek sengketa yang dikecualikan/permohonan diajukan melawati jangka waktu",
      },
      {
        key: "pspp4_perbaikan",
        label: "Perbaikan yang Diperlukan",
        type: "text",
        span: 2,
        placeholder: "(hasil verifikasi materiel)",
      },
      {
        key: "pspp4_tanggal_penetapan",
        label: "Tanggal Penetapan (halaman 2)",
        type: "text",
        placeholder: "Contoh: 14 Januari 2026",
      },
    ],
  },
  {
    title: "Rincian Dokumen 1–9",
    fields: psppDokumenRincianFields("pspp4", KETERANGAN_VERIFIKASI),
  },
  {
    title: "Rincian Dokumen 10 & Tambahan",
    fields: [
      ...psppDokumenBarisTambahan("pspp4", 10, KETERANGAN_VERIFIKASI),
      {
        key: "pspp4_dokumen_tambahan",
        label: "Dokumen Tambahan (mulai baris 11)",
        type: "textarea",
        span: 2,
        rows: 3,
        placeholder:
          "Satu dokumen per baris: Jenis Dokumen | Cetak | Digital | Keterangan",
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP5 = [
  {
    title: "Identitas Arsip",
    fields: [
      {
        key: "pelapor",
        label: "Nama Pemohon / Kuasa Hukum (untuk arsip)",
        type: "text",
        span: 2,
        hint: "Dipakai untuk pengelompokan arsip; tidak dicetak di PDF.",
      },
    ],
  },
  {
    title: "Waktu & Instansi Verifikasi",
    fields: [
      {
        key: "nomor",
        label: "Nomor Tanda Terima Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.PNM.(ONL/LG)/001/I/2026",
      },
      { key: "pspp5_hari", label: "Hari", type: "text", placeholder: "Selasa" },
      { key: "pspp5_tanggal", label: "Tanggal (angka)", type: "text", placeholder: "16" },
      { key: "pspp5_bulan", label: "Bulan", type: "text", placeholder: "Januari" },
      { key: "pspp5_tahun", label: "Tahun", type: "text", placeholder: "2026" },
      { key: "pspp5_pukul", label: "Pukul", type: "text", placeholder: "09.00 WIB" },
      {
        key: "pspp5_instansi",
        label: "Instansi Bawaslu",
        type: "text",
        span: 2,
        placeholder: "Contoh: Bawaslu Kota Pasuruan",
      },
    ],
  },
  {
    title: "Hasil Verifikasi Perbaikan",
    fields: [
      {
        key: "pspp5_status",
        label: "Syarat Formal & Materiel",
        type: "select",
        options: ["tidak", "telah"],
      },
      {
        key: "pspp5_register",
        label: "Status Registrasi",
        type: "select",
        options: ["dapat diregister", "tidak dapat diregister"],
      },
      {
        key: "pspp5_catatan",
        label: "Catatan Pleno",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
  {
    title: "Rincian Dokumen 1–9",
    fields: psppDokumenRincianFields("pspp5", KETERANGAN_VERIFIKASI),
  },
  {
    title: "Rincian Dokumen 10 & Tambahan",
    fields: [
      ...psppDokumenBarisTambahan("pspp5", 10, KETERANGAN_VERIFIKASI),
      {
        key: "pspp5_dokumen_tambahan",
        label: "Dokumen Tambahan (mulai baris 11)",
        type: "textarea",
        span: 2,
        rows: 3,
        placeholder:
          "Satu dokumen per baris: Jenis Dokumen | Cetak | Digital | Keterangan",
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP6 = [
  {
    title: "Dasar Berita Acara & Tanda Terima",
    fields: [
      {
        key: "pspp6_ba_verif",
        label: "Nomor Berita Acara Verifikasi",
        type: "text",
        span: 2,
      },
      { key: "pspp6_tanggal", label: "Tanggal (angka)", type: "text", placeholder: "16" },
      { key: "pspp6_bulan", label: "Bulan", type: "text", placeholder: "Januari" },
      { key: "pspp6_tahun", label: "Tahun", type: "text", placeholder: "2026" },
      {
        key: "pspp6_nomor_tanda_terima",
        label: "Nomor Tanda Terima Permohonan",
        type: "text",
        span: 2,
      },
    ],
  },
  {
    title: "1. Identitas Pemohon",
    fields: [
      {
        key: "pspp6_id_1",
        label: "a. Nama Pekerjaan",
        type: "text",
        span: 2,
      },
      {
        key: "pspp6_id_2",
        label: "b. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp6_id_3", label: "c. Alamat", type: "textarea", span: 2, rows: 2 },
      { key: "pspp6_id_4", label: "d. Nomor Telepon/HP", type: "text" },
      { key: "pspp6_id_5", label: "e. Alamat Email", type: "text" },
    ],
  },
  {
    title: "2. Identitas Termohon",
    fields: [
      {
        key: "pspp6_id_6",
        label: "a. Nama Pekerjaan",
        type: "text",
        span: 2,
      },
      {
        key: "pspp6_id_7",
        label: "b. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp6_id_8", label: "c. Alamat", type: "textarea", span: 2, rows: 2 },
      { key: "pspp6_id_9", label: "d. Nomor Telepon/HP", type: "text" },
      { key: "pspp6_id_10", label: "e. Alamat Email", type: "text" },
    ],
  },
  {
    title: "Hasil Verifikasi & Register",
    fields: [
      {
        key: "pspp6_status",
        label: "Syarat Formal & Materiel",
        type: "select",
        options: ["memenuhi", "tidak memenuhi"],
      },
      {
        key: "pspp6_diregister",
        label: "Status Registrasi",
        type: "select",
        options: ["dapat diregister", "tidak dapat diregister"],
      },
      {
        key: "pspp6_instansi",
        label: "Instansi Bawaslu",
        type: "text",
        span: 2,
        placeholder: "Contoh: Bawaslu Kota Pasuruan",
      },
      { key: "pspp6_pasal", label: "Pasal", type: "text" },
      { key: "pspp6_perbawaslu_nomor", label: "Nomor Perbawaslu", type: "text" },
      { key: "pspp6_perbawaslu_tahun", label: "Tahun Perbawaslu", type: "text" },
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
    ],
  },
  {
    title: "Tanda Tangan & Tanggal",
    fields: [
      {
        key: "pspp6_kota_tanggal",
        label: "Tempat, Tanggal Surat (setelah \"Pasuruan,\")",
        type: "text",
        span: 2,
        placeholder: "Contoh: 16 Januari 2026",
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP7 = [
  {
    title: "Dasar Berita Acara & Nomor Tanda Terima",
    fields: [
      {
        key: "nomor",
        label: "Nomor Tanda Terima Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.PNM.(ONL/LG)/001/I/2026",
      },
      {
        key: "pspp7_tanggal",
        label: "Tanggal Berita Acara (angka)",
        type: "text",
        placeholder: "16",
      },
      { key: "pspp7_bulan", label: "Bulan Berita Acara", type: "text", placeholder: "Januari" },
      { key: "pspp7_tahun", label: "Tahun Berita Acara", type: "text", placeholder: "2026" },
    ],
  },
  {
    title: "1. Identitas Pemohon",
    fields: [
      {
        key: "pspp7_id_1",
        label: "a. Nama Pekerjaan",
        type: "text",
        span: 2,
      },
      {
        key: "pspp7_id_2",
        label: "b. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp7_id_3", label: "c. Alamat", type: "textarea", span: 2, rows: 2 },
      { key: "pspp7_id_4", label: "d. Nomor Telepon/HP", type: "text" },
      { key: "pspp7_id_5", label: "e. Alamat Email", type: "text" },
    ],
  },
  {
    title: "2. Identitas Termohon",
    fields: [
      {
        key: "pspp7_id_6",
        label: "a. Nama Pekerjaan",
        type: "text",
        span: 2,
      },
      {
        key: "pspp7_id_7",
        label: "d. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp7_id_8", label: "c. Alamat", type: "textarea", span: 2, rows: 2 },
      { key: "pspp7_id_9", label: "d. Nomor Telepon/HP", type: "text" },
      { key: "pspp7_id_10", label: "e. Alamat Email", type: "text" },
    ],
  },
  {
    title: "Tanda Tangan & Tanggal",
    fields: [
      {
        key: "pspp7_kota_tanggal",
        label: "Tempat, Tanggal Surat (setelah \"Pasuruan,\")",
        type: "text",
        span: 2,
        placeholder: "Contoh: 16 Januari 2026",
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP10 = [
  {
    title: "Identitas Arsip",
    fields: [
      {
        key: "pelapor",
        label: "Nama Pemohon / Termohon / Pihak Terkait (untuk arsip)",
        type: "text",
        span: 2,
        hint: "Dipakai untuk pengelompokan arsip; tidak dicetak di PDF.",
      },
    ],
  },
  {
    title: "Nomor Register & Tujuan Surat",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
      {
        key: "pspp10_di",
        label: "Tujuan Surat (setelah \"di\")",
        type: "text",
        span: 2,
        placeholder: "Contoh: Kota Pasuruan",
      },
    ],
  },
  {
    title: "Daftar Alat Bukti",
    fields: [
      {
        key: "pspp10_alat_bukti",
        label: "Alat Bukti (satu per baris)",
        type: "textarea",
        span: 2,
        rows: 6,
        placeholder: "Satu alat bukti per baris: Nama Alat Bukti | Keterangan",
        hint: "Pisahkan nama alat bukti dan keterangan dengan tanda |.",
      },
    ],
  },
  {
    title: "Tanda Tangan & Tanggal",
    fields: [
      {
        key: "pspp10_kota_tanggal",
        label: "Tempat, Tanggal Surat (setelah \"Pasuruan,\")",
        type: "text",
        span: 2,
        placeholder: "Contoh: 16 Januari 2026",
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP11 = [
  {
    title: "Identitas Putusan",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
      {
        key: "pspp11_tanggal_permohonan",
        label: "Tanggal Permohonan sebagai Pihak Terkait",
        type: "text",
        span: 2,
        placeholder: "Contoh: 14 Januari 2026",
      },
      {
        key: "pspp11_kuasa_nama",
        label: "Nama Kuasa Hukum / Advokat",
        type: "text",
        span: 2,
      },
    ],
  },
  {
    title: "1. Identitas Pihak Terkait",
    fields: [
      {
        key: "pspp11_id_1",
        label: "a. Nama Pekerjaan",
        type: "text",
        span: 2,
      },
      {
        key: "pspp11_id_2",
        label: "b. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp11_id_3", label: "c. Alamat", type: "textarea", span: 2, rows: 2 },
      { key: "pspp11_id_4", label: "d. Nomor Telepon/HP", type: "text" },
      { key: "pspp11_id_5", label: "e. Alamat e-mail", type: "text" },
    ],
  },
  {
    title: "2. Identitas Pihak Kedua",
    fields: [
      { key: "pspp11_id_6", label: "a. Nama", type: "text", span: 2 },
      {
        key: "pspp11_id_7",
        label: "b. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp11_id_8", label: "c. Alamat", type: "textarea", span: 2, rows: 2 },
      { key: "pspp11_id_9", label: "d. Nomor Telepon/HP", type: "text" },
      { key: "pspp11_id_10", label: "e Alamat e-mail", type: "text" },
    ],
  },
  {
    title: "Surat Panggilan & Tanda Terima",
    fields: [
      {
        key: "pspp11_panggilan_nomor",
        label: "Nomor Surat Panggilan",
        type: "text",
      },
      {
        key: "pspp11_panggilan_tanggal",
        label: "Tanggal Surat Panggilan",
        type: "text",
      },
      {
        key: "pspp11_terima_nomor",
        label: "Nomor Tanda Terima Surat Panggilan",
        type: "text",
      },
      {
        key: "pspp11_terima_tanggal",
        label: "Tanggal Tanda Terima Surat Panggilan",
        type: "text",
      },
    ],
  },
  {
    title: "Ketentuan Perbawaslu",
    fields: [
      { key: "pspp11_pasal", label: "Pasal", type: "text", placeholder: "25" },
      { key: "pspp11_perbawaslu_nomor", label: "Nomor Perbawaslu", type: "text" },
      { key: "pspp11_perbawaslu_tahun", label: "Tahun Perbawaslu", type: "text" },
    ],
  },
  {
    title: "Kesimpulan",
    fields: [
      {
        key: "pspp11_kesimpulan_1",
        label: "Butir Kesimpulan 1",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp11_kesimpulan_2",
        label: "Butir Kesimpulan 2",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
  {
    title: "Rapat Pleno & Pembacaan Putusan",
    fields: [
      { key: "pspp11_pleno_hari", label: "Hari Rapat Pleno", type: "text", placeholder: "Kamis" },
      { key: "pspp11_pleno_tanggal", label: "Tanggal Rapat Pleno (angka)", type: "text", placeholder: "15" },
      { key: "pspp11_pleno_bulan", label: "Bulan Rapat Pleno", type: "text", placeholder: "Januari" },
      { key: "pspp11_pleno_tahun", label: "Tahun Rapat Pleno", type: "text", placeholder: "2026" },
      {
        key: "pspp11_pleno_anggota",
        label: "Anggota Bawaslu yang Hadir",
        type: "text",
        span: 2,
        placeholder: "Contoh: 1) Nama 1, 2) Nama 2, 3) Nama 3",
      },
      { key: "pspp11_baca_hari", label: "Hari Pembacaan Putusan", type: "text", placeholder: "Kamis" },
      { key: "pspp11_baca_tanggal", label: "Tanggal Pembacaan (angka)", type: "text", placeholder: "15" },
      { key: "pspp11_baca_bulan", label: "Bulan Pembacaan", type: "text", placeholder: "Januari" },
      { key: "pspp11_baca_tahun", label: "Tahun Pembacaan", type: "text", placeholder: "2026" },
      { key: "pspp11_majelis_1", label: "Majelis Adjudikasi 1", type: "text" },
      { key: "pspp11_majelis_2", label: "Majelis Adjudikasi 2", type: "text" },
      { key: "pspp11_majelis_3", label: "Majelis Adjudikasi 3", type: "text" },
      { key: "pspp11_majelis_pengganti", label: "Majelis Pengganti", type: "text" },
      { key: "pspp11_sekretaris", label: "Sekretaris", type: "text", span: 2 },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP12 = [
  {
    title: "Dasar Pemeriksaan & Nomor Register",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
      { key: "pspp12_tanggal", label: "Tanggal (angka)", type: "text", placeholder: "16" },
      { key: "pspp12_bulan", label: "Bulan", type: "text", placeholder: "Januari" },
      { key: "pspp12_tahun", label: "Tahun", type: "text", placeholder: "2026" },
    ],
  },
  {
    title: "1. Identitas Pihak Terkait",
    fields: [
      { key: "pspp12_id_1", label: "a. Nama Pekerjaan", type: "text", span: 2 },
      {
        key: "pspp12_id_2",
        label: "b. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp12_id_3", label: "c. Alamat", type: "textarea", span: 2, rows: 2 },
      { key: "pspp12_id_4", label: "d. Nomor Telepon/HP", type: "text" },
      { key: "pspp12_id_5", label: "e. Alamat e-mail", type: "text" },
    ],
  },
  {
    title: "2. Identitas Pihak Lain",
    fields: [
      { key: "pspp12_id_6", label: "a. Nama Pekerjaan", type: "text", span: 2 },
      {
        key: "pspp12_id_7",
        label: "b. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp12_id_8", label: "c. Alamat", type: "textarea", span: 2, rows: 2 },
      { key: "pspp12_id_9", label: "d. Nomor Telepon/HP", type: "text" },
      { key: "pspp12_id_10", label: "e. Alamat e-mail", type: "text" },
    ],
  },
  {
    title: "Status Permohonan",
    fields: [
      {
        key: "pspp12_status",
        label: "Status Permohonan",
        type: "select",
        options: ["diterima", "tidak dapat diterima"],
      },
      { key: "pspp12_perbawaslu_nomor", label: "Nomor Perbawaslu", type: "text" },
      { key: "pspp12_perbawaslu_tahun", label: "Tahun Perbawaslu", type: "text" },
    ],
  },
  {
    title: "Tanda Tangan & Tanggal",
    fields: [
      {
        key: "pspp12_kota_tanggal",
        label: "Tempat, Tanggal Surat (setelah \"Pasuruan,\")",
        type: "text",
        span: 2,
        placeholder: "Contoh: 16 Januari 2026",
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP13 = [
  {
    title: "Identitas Surat Panggilan",
    fields: [
      {
        key: "nomor",
        label: "Nomor Surat Panggilan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/SP/PSPP/I/2026",
      },
      { key: "lampiran", label: "Lampiran", type: "text" },
      { key: "perihal", label: "Perihal", type: "text" },
    ],
  },
  {
    title: "Tujuan Surat",
    fields: [
      { key: "pspp13_kepada", label: "Kepada (nama penerima)", type: "text", span: 2 },
      { key: "pspp13_di", label: "Di (tempat)", type: "text", span: 2 },
    ],
  },
  {
    title: "Pihak yang Dipanggil & Register",
    fields: [
      {
        key: "pspp13_instansi",
        label: "Instansi Bawaslu",
        type: "text",
        span: 2,
        placeholder: "Contoh: Badan Pengawas Pemilihan Umum Kota Pasuruan",
        hint: "Bila dikosongkan, dicetak pilihan Badan Pengawas Pemilihan Umum/Badan Pengawas Pemilihan Umum Provinsi/Badan Pengawas Pemilihan Umum Kabupaten/Kota.",
      },
      {
        key: "pspp13_nama",
        label: "Nama yang Dipanggil",
        type: "text",
        span: 2,
      },
      {
        key: "pspp13_nomor_register",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
        hint: "Bila dikosongkan, memakai nomor surat panggilan.",
      },
    ],
  },
  {
    title: "Jadwal Mediasi/Adjudikasi",
    fields: [
      { key: "pspp13_hari_tanggal", label: "Hari/Tanggal", type: "text" },
      { key: "pspp13_waktu", label: "Waktu", type: "text", placeholder: "10.00 WIB" },
      { key: "pspp13_tempat", label: "Tempat", type: "text", span: 2 },
      { key: "pspp13_agenda", label: "Agenda", type: "text", span: 2 },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP14 = [
  {
    title: "Identitas Arsip",
    fields: [
      {
        key: "pelapor",
        label: "Nama Pemohon / Termohon / Pihak Terkait (untuk arsip)",
        type: "text",
        span: 2,
        hint: "Dipakai untuk pengelompokan arsip; tidak dicetak di PDF.",
      },
    ],
  },
  {
    title: "Nomor Register",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
    ],
  },
  {
    title: "Jadwal Pelaksanaan",
    fields: [
      {
        key: "pspp14_jadwal",
        label: "Jadwal (satu baris per agenda)",
        type: "textarea",
        span: 2,
        rows: 5,
        placeholder:
          "Satu baris: Hari/Tanggal | Jam | Pimpinan Mediasi/Majelis Adjudikasi | Agenda | Tempat",
        hint: "Pisahkan kolom dengan tanda |. Baris bertambah otomatis di tabel PDF.",
      },
    ],
  },
  {
    title: "Tanda Tangan & Tanggal",
    fields: [
      {
        key: "pspp14_kota_tanggal",
        label: "Tempat, Tanggal Surat (setelah \"Pasuruan,\")",
        type: "text",
        span: 2,
        placeholder: "Contoh: 16 Januari 2026",
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP15 = [
  {
    title: "Waktu & Nomor Register",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
      { key: "pspp15_hari", label: "Hari", type: "text", placeholder: "Senin" },
      { key: "pspp15_tanggal", label: "Tanggal (angka)", type: "text", placeholder: "16" },
      { key: "pspp15_bulan", label: "Bulan", type: "text", placeholder: "Januari" },
      { key: "pspp15_tahun", label: "Tahun", type: "text", placeholder: "2026" },
      { key: "pspp15_pukul", label: "Pukul", type: "text", placeholder: "10.00 WIB" },
    ],
  },
  {
    title: "Identitas & Sumpah Ahli",
    fields: [
      { key: "pspp15_nama", label: "Nama Ahli", type: "text", span: 2 },
      {
        key: "pspp15_sumpah",
        label: "Pernyataan",
        type: "select",
        options: ["bersumpah", "berjanji"],
      },
      { key: "pspp15_agama", label: "Agama", type: "text", placeholder: "Islam" },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP16 = [
  {
    title: "Waktu & Nomor Register",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
      { key: "pspp16_hari", label: "Hari", type: "text", placeholder: "Senin" },
      { key: "pspp16_tanggal", label: "Tanggal (angka)", type: "text", placeholder: "16" },
      { key: "pspp16_bulan", label: "Bulan", type: "text", placeholder: "Januari" },
      { key: "pspp16_tahun", label: "Tahun", type: "text", placeholder: "2026" },
      { key: "pspp16_pukul", label: "Pukul", type: "text", placeholder: "10.00 WIB" },
    ],
  },
  {
    title: "Identitas & Sumpah Saksi",
    fields: [
      { key: "pspp16_nama", label: "Nama Saksi", type: "text", span: 2 },
      {
        key: "pspp16_sumpah",
        label: "Pernyataan",
        type: "select",
        options: ["bersumpah", "berjanji"],
      },
      { key: "pspp16_agama", label: "Agama", type: "text", placeholder: "Islam" },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP17 = [
  {
    title: "Identitas Arsip",
    fields: [
      {
        key: "pelapor",
        label: "Nama Pemohon / Kuasa Hukum (untuk arsip)",
        type: "text",
        span: 2,
        hint: "Dipakai untuk pengelompokan arsip; tidak dicetak di PDF.",
      },
    ],
  },
  {
    title: "Waktu & Nomor Register",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
      { key: "pspp17_hari", label: "Hari", type: "text", placeholder: "Senin" },
      { key: "pspp17_tanggal", label: "Tanggal (angka)", type: "text", placeholder: "16" },
      { key: "pspp17_bulan", label: "Bulan", type: "text", placeholder: "Januari" },
      { key: "pspp17_tahun", label: "Tahun", type: "text", placeholder: "2026" },
    ],
  },
  {
    title: "Pimpinan Mediasi",
    fields: [
      { key: "pspp17_pimpinan_1", label: "Pimpinan Mediasi 1", type: "text", span: 2 },
      { key: "pspp17_pimpinan_2", label: "Pimpinan Mediasi 2", type: "text", span: 2 },
      { key: "pspp17_pimpinan_3", label: "Pimpinan Mediasi 3", type: "text", span: 2 },
    ],
  },
  {
    title: "Pihak yang Hadir",
    fields: [
      {
        key: "pspp17_pemohon",
        label: "Pemohon dan/atau Kuasa Hukum (satu nama per baris)",
        type: "textarea",
        span: 2,
        rows: 3,
        placeholder: "Pemohon Contoh\nKuasa Hukum Contoh",
        hint: "Setiap baris otomatis diberi urutan a, b, c, dst.",
      },
      {
        key: "pspp17_termohon",
        label: "Termohon dan/atau Kuasa Hukum (satu nama per baris)",
        type: "textarea",
        span: 2,
        rows: 3,
        placeholder: "Termohon Contoh",
        hint: "Setiap baris otomatis diberi urutan a, b, c, dst.",
      },
    ],
  },
  {
    title: "Hasil Mediasi",
    fields: [
      {
        key: "pspp17_status",
        label: "Hasil Mediasi",
        type: "select",
        options: ["tidak", "telah"],
      },
      {
        key: "pspp17_catatan",
        label: "Catatan (bila tidak mencapai kesepakatan; satu poin per baris)",
        type: "textarea",
        span: 2,
        rows: 3,
      },
      {
        key: "pspp17_hasil",
        label: "Hasil Kesepakatan (bila mencapai kesepakatan; satu poin per baris)",
        type: "textarea",
        span: 2,
        rows: 3,
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP18 = [
  {
    title: "Identitas Arsip",
    fields: [
      {
        key: "pelapor",
        label: "Nama Pemohon / Kuasa Hukum (untuk arsip)",
        type: "text",
        span: 2,
        hint: "Dipakai untuk pengelompokan arsip; tidak dicetak di PDF.",
      },
    ],
  },
  {
    title: "Waktu & Nomor Register",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
      { key: "pspp18_hari", label: "Hari", type: "text", placeholder: "Senin" },
      { key: "pspp18_tanggal", label: "Tanggal (angka)", type: "text", placeholder: "16" },
      { key: "pspp18_bulan", label: "Bulan", type: "text", placeholder: "Januari" },
      { key: "pspp18_tahun", label: "Tahun", type: "text", placeholder: "2026" },
    ],
  },
  {
    title: "Majelis Adjudikasi",
    fields: [
      { key: "pspp18_ketua", label: "Ketua Majelis", type: "text", span: 2 },
      { key: "pspp18_anggota_1", label: "Anggota Majelis 1", type: "text", span: 2 },
      { key: "pspp18_anggota_2", label: "Anggota Majelis 2", type: "text", span: 2 },
    ],
  },
  {
    title: "Pihak yang Hadir",
    fields: [
      {
        key: "pspp18_pemohon",
        label: "Pemohon dan/atau Kuasa Hukum (satu nama per baris)",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp18_termohon",
        label: "Termohon dan/atau Kuasa Hukum (satu nama per baris)",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
  {
    title: "Saksi/Ahli",
    fields: [
      {
        key: "pspp18_saksi_pemohon",
        label: "Saksi/Ahli dari Pemohon (satu nama per baris)",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp18_saksi_termohon",
        label: "Saksi/Ahli dari Termohon (satu nama per baris)",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp18_saksi_terkait",
        label: "Saksi/Ahli dari Pihak Terkait (satu nama per baris)",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP19 = [
  {
    title: "Identitas Putusan",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
    ],
  },
  {
    title: "1. Pemohon Pertama",
    fields: [
      { key: "pspp19_pemohon_1", label: "a. Nama", type: "text", span: 2 },
      { key: "pspp19_pemohon_2", label: "b. Pekerjaan", type: "text" },
      {
        key: "pspp19_pemohon_3",
        label: "c. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      {
        key: "pspp19_pemohon_4",
        label: "d. Alamat",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
  {
    title: "2. Pemohon Kedua",
    fields: [
      { key: "pspp19_pemohon_5", label: "a. Nama", type: "text", span: 2 },
      { key: "pspp19_pemohon_6", label: "b. Pekerjaan", type: "text" },
      {
        key: "pspp19_pemohon_7",
        label: "c. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      {
        key: "pspp19_pemohon_8",
        label: "d. Alamat",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
  {
    title: "Kuasa Pemohon & Advokat",
    fields: [
      {
        key: "pspp19_pemohon_kuasa",
        label: "Daftar Kuasa Pemohon (satu nama per baris, opsional)",
        type: "textarea",
        span: 2,
        rows: 3,
      },
      {
        key: "pspp19_pemohon_kantor_hukum",
        label: "Nama Kantor Hukum Advokat Pemohon",
        type: "text",
        span: 2,
      },
      {
        key: "pspp19_pemohon_alamat_kantor",
        label: "Alamat Kantor Advokat Pemohon",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp19_pemohon_sku_nomor",
        label: "Nomor Surat Kuasa Khusus Pemohon",
        type: "text",
      },
      {
        key: "pspp19_pemohon_sku_tanggal",
        label: "Tanggal Surat Kuasa Khusus Pemohon",
        type: "text",
      },
    ],
  },
  {
    title: "Objek Sengketa (Keputusan KPU)",
    fields: [
      { key: "pspp19_objek_nomor", label: "Nomor Keputusan KPU", type: "text" },
      { key: "pspp19_objek_tentang", label: "Tentang", type: "text" },
      { key: "pspp19_objek_tanggal", label: "Tanggal Keputusan", type: "text" },
      { key: "pspp19_termohon_kedudukan", label: "Kedudukan KPU/Termohon", type: "text" },
    ],
  },
  {
    title: "Termohon & Advokat",
    fields: [
      {
        key: "pspp19_termohon_kuasa",
        label: "Daftar Kuasa Termohon (satu nama per baris, opsional)",
        type: "textarea",
        span: 2,
        rows: 3,
      },
      {
        key: "pspp19_termohon_kantor_hukum",
        label: "Nama Kantor Hukum Advokat Termohon",
        type: "text",
        span: 2,
      },
      {
        key: "pspp19_termohon_alamat_kantor",
        label: "Alamat Kantor Advokat Termohon",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp19_termohon_sku_nomor",
        label: "Nomor Surat Kuasa Khusus Termohon",
        type: "text",
      },
      {
        key: "pspp19_termohon_sku_tanggal",
        label: "Tanggal Surat Kuasa Khusus Termohon",
        type: "text",
      },
    ],
  },
  {
    title: "Mediasi & Kesepakatan",
    fields: [
      {
        key: "pspp19_berita_acara_nomor",
        label: "Nomor Register Berita Acara Mediasi",
        type: "text",
        span: 2,
        placeholder: "Kosongkan untuk memakai nomor register permohonan",
      },
      {
        key: "pspp19_berita_acara_tanggal",
        label: "Tanggal Berita Acara Mediasi",
        type: "text",
        span: 2,
      },
      {
        key: "pspp19_kesepakatan",
        label: "Hal-hal yang Disepakati (satu poin per baris)",
        type: "textarea",
        span: 2,
        rows: 4,
      },
      { key: "pspp19_perbawaslu_nomor", label: "Nomor Perbawaslu", type: "text" },
      { key: "pspp19_perbawaslu_tahun", label: "Tahun Perbawaslu", type: "text" },
    ],
  },
  {
    title: "Rapat Pleno & Putusan",
    fields: [
      { key: "pspp19_pleno_hari", label: "Hari Rapat Pleno", type: "text", placeholder: "Kamis" },
      { key: "pspp19_pleno_tanggal", label: "Tanggal Rapat Pleno (angka)", type: "text", placeholder: "15" },
      { key: "pspp19_pleno_bulan", label: "Bulan Rapat Pleno", type: "text", placeholder: "Januari" },
      { key: "pspp19_pleno_tahun", label: "Tahun Rapat Pleno", type: "text", placeholder: "2026" },
      {
        key: "pspp19_pleno_anggota",
        label: "Anggota Bawaslu yang Hadir",
        type: "text",
        span: 2,
        placeholder: "Contoh: 1) Nama 1, 2) Nama 2, 3) Nama 3",
      },
      { key: "pspp19_baca_hari", label: "Hari Pembacaan Putusan", type: "text", placeholder: "Kamis" },
      { key: "pspp19_baca_tanggal", label: "Tanggal Pembacaan (angka)", type: "text", placeholder: "15" },
      { key: "pspp19_baca_bulan", label: "Bulan Pembacaan", type: "text", placeholder: "Januari" },
      { key: "pspp19_baca_tahun", label: "Tahun Pembacaan", type: "text", placeholder: "2026" },
      { key: "pspp19_majelis_1", label: "Majelis Adjudikasi 1", type: "text" },
      { key: "pspp19_majelis_2", label: "Majelis Adjudikasi 2", type: "text" },
      { key: "pspp19_majelis_3", label: "Majelis Adjudikasi 3", type: "text" },
      { key: "pspp19_majelis_pengganti", label: "Majelis Pengganti", type: "text" },
      { key: "pspp19_sekretaris", label: "Sekretaris", type: "text", span: 2 },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP20 = [
  {
    title: "Identitas Putusan",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/K.JI-29/05/2023",
      },
    ],
  },
  {
    title: "1. Pemohon Pertama",
    fields: [
      { key: "pspp20_id_1", label: "a. Nama", type: "text", span: 2 },
      { key: "pspp20_id_2", label: "b. Pekerjaan", type: "text" },
      {
        key: "pspp20_id_3",
        label: "c. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp20_id_4", label: "d. Alamat", type: "textarea", span: 2, rows: 2 },
    ],
  },
  {
    title: "2. Pemohon Kedua",
    fields: [
      { key: "pspp20_id_5", label: "a. Nama", type: "text", span: 2 },
      { key: "pspp20_id_6", label: "b. Pekerjaan", type: "text" },
      {
        key: "pspp20_id_7",
        label: "c. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp20_id_8", label: "d. Alamat", type: "textarea", span: 2, rows: 2 },
    ],
  },
  {
    title: "Surat Panggilan & Tanda Terima",
    fields: [
      { key: "pspp20_panggilan_nomor", label: "Nomor Surat Panggilan", type: "text" },
      { key: "pspp20_panggilan_tanggal", label: "Tanggal Surat Panggilan", type: "text" },
      { key: "pspp20_panggilan_bulan", label: "Bulan Surat Panggilan", type: "text" },
      { key: "pspp20_panggilan_tahun", label: "Tahun Surat Panggilan", type: "text" },
      { key: "pspp20_terima_nomor", label: "Nomor Tanda Terima Surat", type: "text" },
      { key: "pspp20_terima_tanggal", label: "Tanggal Tanda Terima", type: "text" },
      { key: "pspp20_terima_bulan", label: "Bulan Tanda Terima", type: "text" },
      { key: "pspp20_terima_tahun", label: "Tahun Tanda Terima", type: "text" },
    ],
  },
  {
    title: "Alasan & Kesimpulan",
    fields: [
      {
        key: "pspp20_alasan_tambahan",
        label: "Alasan Tambahan (satu per baris, opsional)",
        type: "textarea",
        span: 2,
        rows: 2,
        hint: "Alasan 1) pemohon mencabut permohonannya selalu dicetak.",
      },
      {
        key: "pspp20_kesimpulan_tambahan",
        label: "Kesimpulan Tambahan (satu per baris, opsional)",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
  {
    title: "Rapat Pleno & Putusan",
    fields: [
      { key: "pspp20_pleno_hari", label: "Hari Rapat Pleno", type: "text", placeholder: "Sabtu" },
      { key: "pspp20_pleno_tanggal", label: "Tanggal Rapat Pleno (angka)", type: "text", placeholder: "27" },
      { key: "pspp20_pleno_bulan", label: "Bulan Rapat Pleno", type: "text", placeholder: "Mei" },
      { key: "pspp20_pleno_tahun", label: "Tahun Rapat Pleno", type: "text", placeholder: "2023" },
      {
        key: "pspp20_pleno_anggota",
        label: "Anggota Bawaslu yang Hadir",
        type: "text",
        span: 2,
        placeholder: "Contoh: 1) Nama 1, 2) Nama 2, 3) Nama 3",
      },
      { key: "pspp20_baca_hari", label: "Hari Pembacaan Putusan", type: "text", placeholder: "Sabtu" },
      { key: "pspp20_baca_tanggal", label: "Tanggal Pembacaan (angka)", type: "text", placeholder: "27" },
      { key: "pspp20_baca_bulan", label: "Bulan Pembacaan", type: "text", placeholder: "Mei" },
      { key: "pspp20_baca_tahun", label: "Tahun Pembacaan", type: "text", placeholder: "2023" },
      { key: "pspp20_majelis_1", label: "Majelis Adjudikasi 1", type: "text" },
      { key: "pspp20_majelis_2", label: "Majelis Adjudikasi 2", type: "text" },
      { key: "pspp20_majelis_3", label: "Majelis Adjudikasi 3", type: "text" },
      { key: "pspp20_sekretaris", label: "Sekretaris", type: "text", span: 2 },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP21 = [
  {
    title: "Identitas Putusan",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
      {
        key: "pspp21_nomor_register",
        label: "Nomor Register (opsional, jika berbeda)",
        type: "text",
        span: 2,
        placeholder: "Kosongkan untuk memakai nomor register permohonan",
      },
    ],
  },
  {
    title: "1. Identitas Pemohon Pertama",
    fields: [
      { key: "pspp21_pemohon_1", label: "a. Nama", type: "text", span: 2 },
      { key: "pspp21_pemohon_2", label: "b. Pekerjaan", type: "text" },
      {
        key: "pspp21_pemohon_3",
        label: "c. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp21_pemohon_4", label: "d. Alamat", type: "textarea", span: 2, rows: 2 },
    ],
  },
  {
    title: "2. Identitas Pemohon Kedua",
    fields: [
      { key: "pspp21_pemohon_5", label: "a. Nama", type: "text", span: 2 },
      { key: "pspp21_pemohon_6", label: "b. Pekerjaan", type: "text" },
      {
        key: "pspp21_pemohon_7",
        label: "c. Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp21_pemohon_8", label: "d. Alamat", type: "textarea", span: 2, rows: 2 },
    ],
  },
  {
    title: "Kedudukan & Kuasa Pemohon",
    fields: [
      {
        key: "pspp21_partai",
        label: "Nama Partai Politik (jika bertindak atas nama partai)",
        type: "text",
        span: 2,
      },
      {
        key: "pspp21_pemohon_kuasa",
        label: "Daftar Kuasa Pemohon (satu nama per baris, opsional)",
        type: "textarea",
        span: 2,
        rows: 3,
      },
      {
        key: "pspp21_pemohon_kantor_hukum",
        label: "Nama Kantor Hukum Advokat Pemohon",
        type: "text",
        span: 2,
      },
      {
        key: "pspp21_pemohon_alamat_kantor",
        label: "Alamat Kantor Advokat Pemohon",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp21_pemohon_sku_nomor",
        label: "Nomor Surat Kuasa Khusus Pemohon",
        type: "text",
      },
      {
        key: "pspp21_pemohon_sku_tanggal",
        label: "Tanggal Surat Kuasa Khusus Pemohon",
        type: "text",
      },
    ],
  },
  {
    title: "Objek Sengketa (Keputusan KPU)",
    fields: [
      { key: "pspp21_objek_nomor", label: "Nomor Keputusan KPU", type: "text" },
      { key: "pspp21_objek_tentang", label: "Tentang", type: "text" },
      { key: "pspp21_objek_tanggal", label: "Tanggal Keputusan", type: "text" },
      { key: "pspp21_termohon_kedudukan", label: "Kedudukan KPU/Termohon", type: "text" },
    ],
  },
  {
    title: "Termohon & Kuasa Termohon",
    fields: [
      {
        key: "pspp21_termohon_kuasa",
        label: "Daftar Kuasa Termohon (satu nama per baris, opsional)",
        type: "textarea",
        span: 2,
        rows: 3,
      },
      {
        key: "pspp21_termohon_kedudukan_kuasa",
        label: "Kedudukan Penerima Kuasa Termohon",
        type: "text",
      },
      {
        key: "pspp21_termohon_alamat_kuasa",
        label: "Alamat Penerima Kuasa Termohon",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
  {
    title: "Pengajuan Permohonan",
    fields: [
      {
        key: "pspp21_permohonan_tanggal",
        label: "Tanggal Permohonan Diajukan",
        type: "text",
      },
      {
        key: "pspp21_register_tanggal",
        label: "Tanggal Dicatat dalam Buku Register",
        type: "text",
      },
    ],
  },
  {
    title: "Alat Bukti",
    fields: [
      {
        key: "pspp21_bukti_p",
        label: "Bukti Pemohon (satu baris per bukti: Nama | Keterangan)",
        type: "textarea",
        span: 2,
        rows: 3,
        hint: "Maksimal 3 baris; kolom NO diisi otomatis P-1, P-2, P-3.",
      },
      {
        key: "pspp21_bukti_t",
        label: "Bukti Termohon (satu baris per bukti: Nama | Keterangan)",
        type: "textarea",
        span: 2,
        rows: 3,
        hint: "Maksimal 3 baris; kolom NO diisi otomatis T-1, T-2, T-3.",
      },
      {
        key: "pspp21_bukti_pt",
        label: "Bukti Pihak Terkait (satu baris per bukti: Nama | Keterangan)",
        type: "textarea",
        span: 2,
        rows: 3,
        hint: "Maksimal 3 baris; kolom NO diisi otomatis PT-1, PT-2, PT-3.",
      },
    ],
  },
  {
    title: "Keterangan Saksi, Ahli & Lembaga",
    fields: [
      {
        key: "pspp21_saksi_pemohon",
        label: "Saksi Pemohon",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp21_ahli_pemohon",
        label: "Ahli Pemohon",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp21_saksi_termohon",
        label: "Saksi Termohon",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp21_ahli_termohon",
        label: "Ahli Termohon",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp21_saksi_terkait",
        label: "Saksi Pihak Terkait",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp21_ahli_terkait",
        label: "Ahli Pihak Terkait",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp21_lembaga_pemberi",
        label: "Lembaga Pemberi Keterangan",
        type: "text",
        span: 2,
      },
    ],
  },
  {
    title: "Kesimpulan & Mediasi",
    fields: [
      {
        key: "pspp21_tanggal_kesimpulan",
        label: "Tanggal Pengajuan Kesimpulan Para Pihak",
        type: "text",
        span: 2,
      },
      { key: "pspp21_durasi_mediasi", label: "Durasi Mediasi (hari)", type: "text" },
      { key: "pspp21_tanggal_mediasi", label: "Tanggal Pelaksanaan Mediasi", type: "text" },
    ],
  },
  {
    title: "Pertimbangan Hukum",
    fields: [
      {
        key: "pspp21_pasal_perbawaslu",
        label: "Pasal Perbawaslu tentang Tata Cara Penyelesaian Sengketa",
        type: "text",
      },
      {
        key: "pspp21_nomor_perbawaslu",
        label: "Nomor Perbawaslu (tata cara)",
        type: "text",
      },
      {
        key: "pspp21_uraian_fakta_relevan",
        label: "Uraian Fakta yang Relevan",
        type: "textarea",
        span: 2,
        rows: 3,
        hint: "Dicetak setelah kalimat “Menimbang bahwa …”.",
      },
      {
        key: "pspp21_ketentuan_hukum_dasar",
        label: "Ketentuan Hukum Dasar",
        type: "textarea",
        span: 2,
        rows: 2,
        hint: "Dicetak setelah kalimat “Menimbang berdasarkan ketentuan …”.",
      },
      {
        key: "pspp21_pertimbangan_menimbang_bahwa",
        label: "Pertimbangan “Menimbang bahwa …”",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp21_pertimbangan_dengan_demikian",
        label: "Pertimbangan “Dengan demikian …”",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
  {
    title: "Mengingat & Amar Putusan",
    fields: [
      { key: "pspp21_perbawaslu_nomor", label: "Nomor Peraturan Bawaslu (Mengingat)", type: "text" },
      { key: "pspp21_perbawaslu_tahun", label: "Tahun Peraturan Bawaslu (Mengingat)", type: "text" },
      {
        key: "pspp21_petitum",
        label: "Petitum pada Putusan Butir 3 (dikabulkan seluruhnya)",
        type: "textarea",
        span: 2,
        rows: 2,
        hint: "Dicetak setelah “Memerintahkan Termohon untuk menerbitkan keputusan yang memuat …”.",
      },
      {
        key: "pspp21_putusan_sebagian",
        label: "Amar Putusan Butir 2 (dikabulkan sebagian)",
        type: "textarea",
        span: 2,
        rows: 2,
        hint: "Dicetak setelah angka “2.”.",
      },
    ],
  },
  {
    title: "Rapat Pleno & Pembacaan Putusan",
    fields: [
      { key: "pspp21_pleno_hari", label: "Hari Rapat Pleno", type: "text", placeholder: "Kamis" },
      { key: "pspp21_pleno_tanggal", label: "Tanggal Rapat Pleno (angka)", type: "text", placeholder: "15" },
      { key: "pspp21_pleno_bulan", label: "Bulan Rapat Pleno", type: "text", placeholder: "Januari" },
      { key: "pspp21_pleno_tahun", label: "Tahun Rapat Pleno", type: "text", placeholder: "2026" },
      { key: "pspp21_pleno_anggota_1", label: "Anggota Bawaslu yang Hadir 1", type: "text" },
      { key: "pspp21_pleno_anggota_2", label: "Anggota Bawaslu yang Hadir 2", type: "text" },
      { key: "pspp21_pleno_anggota_3", label: "Anggota Bawaslu yang Hadir 3", type: "text" },
      { key: "pspp21_baca_hari", label: "Hari Pembacaan Putusan", type: "text", placeholder: "Kamis" },
      { key: "pspp21_baca_tanggal", label: "Tanggal Pembacaan (angka)", type: "text", placeholder: "15" },
      { key: "pspp21_baca_bulan", label: "Bulan Pembacaan", type: "text", placeholder: "Januari" },
      { key: "pspp21_baca_tahun", label: "Tahun Pembacaan", type: "text", placeholder: "2026" },
    ],
  },
  {
    title: "Majelis Adjudikasi & Sekretaris",
    fields: [
      { key: "pspp21_majelis_1", label: "Majelis Adjudikasi 1", type: "text" },
      { key: "pspp21_majelis_2", label: "Majelis Adjudikasi 2", type: "text" },
      { key: "pspp21_majelis_3", label: "Majelis Adjudikasi 3", type: "text" },
      {
        key: "pspp21_majelis_pengganti",
        label: "Majelis Adjudikasi Pengganti",
        type: "text",
        span: 2,
      },
      { key: "pspp21_sekretaris", label: "Sekretaris", type: "text", span: 2 },
      {
        key: "pspp21_sekretaris_pengganti",
        label: "Sekretaris Pengganti",
        type: "text",
        span: 2,
      },
    ],
  },
  {
    title: "Tanda Tangan Majelis & Sekretaris",
    fields: [
      { key: "pspp21_nama_anggota_majelis_1", label: "Nama Anggota Majelis (kiri)", type: "text", span: 2 },
      { key: "pspp21_nama_ketua_majelis", label: "Nama Ketua Majelis (tengah)", type: "text", span: 2 },
      { key: "pspp21_nama_anggota_majelis_2", label: "Nama Anggota Majelis (kanan)", type: "text", span: 2 },
      { key: "pspp21_sekretaris_ttd", label: "Nama Sekretaris (tanda tangan)", type: "text", span: 2 },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP22 = [
  {
    title: "Identitas Surat",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
      {
        key: "pspp22_tanggal",
        label: "Tanggal",
        type: "text",
        placeholder: "Contoh: 15 Januari 2026",
      },
      {
        key: "pspp22_tempat_kejadian",
        label: "Tempat Kejadian",
        type: "text",
        placeholder: "Contoh: Kota Pasuruan",
      },
    ],
  },
  {
    title: "Identitas Pemohon",
    fields: [
      {
        key: "pspp22_pemohon_nama",
        label: "Nama Pemohon",
        type: "text",
        span: 2,
      },
      {
        key: "pspp22_pemohon_ktp",
        label: "KTP",
        type: "select",
        options: ["Ada", "Tidak ada"],
      },
      {
        key: "pspp22_pemohon_surat_kuasa",
        label: "Surat Kuasa Kampanye",
        type: "select",
        options: ["Ada", "Tidak ada"],
      },
    ],
  },
  {
    title: "Identitas Termohon",
    fields: [
      {
        key: "pspp22_termohon_nama",
        label: "Nama Termohon",
        type: "text",
        span: 2,
      },
      {
        key: "pspp22_termohon_ktp",
        label: "KTP",
        type: "select",
        options: ["Ada", "Tidak ada"],
      },
      {
        key: "pspp22_termohon_surat_kuasa",
        label: "Surat Kuasa Kampanye",
        type: "select",
        options: ["Ada", "Tidak ada"],
      },
    ],
  },
  {
    title: "Permasalahan yang Disengketakan",
    fields: [
      { key: "pspp22_permasalahan_1", label: "Permasalahan (1)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_permasalahan_2", label: "Permasalahan (2)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_permasalahan_3", label: "Permasalahan (3)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_permasalahan_4", label: "Permasalahan (4)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_permasalahan_5", label: "Permasalahan (5)", type: "textarea", span: 2, rows: 2 },
    ],
  },
  {
    title: "Tanggapan Termohon",
    fields: [
      { key: "pspp22_tanggapan_1", label: "Tanggapan (1)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_tanggapan_2", label: "Tanggapan (2)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_tanggapan_3", label: "Tanggapan (3)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_tanggapan_4", label: "Tanggapan (4)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_tanggapan_5", label: "Tanggapan (5)", type: "textarea", span: 2, rows: 2 },
    ],
  },
  {
    title: "Bukti",
    fields: [
      { key: "pspp22_bukti_1", label: "Bukti (1)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_bukti_2", label: "Bukti (2)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_bukti_3", label: "Bukti (3)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_bukti_4", label: "Bukti (4)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_bukti_5", label: "Bukti (5)", type: "textarea", span: 2, rows: 2 },
    ],
  },
  {
    title: "Hasil Penyelesaian Sengketa",
    fields: [
      {
        key: "pspp22_hasil_status",
        label: "Hasil",
        type: "select",
        options: ["Sepakat", "Tidak Sepakat"],
        span: 2,
      },
      {
        key: "pspp22_kesepakatan_1",
        label: "Hal yang Disepakati (1)",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp22_kesepakatan_2",
        label: "Hal yang Disepakati (2)",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp22_kesepakatan_3",
        label: "Hal yang Disepakati (3)",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp22_kesepakatan_4",
        label: "Hal yang Disepakati (4)",
        type: "textarea",
        span: 2,
        rows: 2,
      },
      {
        key: "pspp22_kesepakatan_5",
        label: "Hal yang Disepakati (5)",
        type: "textarea",
        span: 2,
        rows: 2,
      },
    ],
  },
  {
    title: "Putusan Pengawas Pemilu",
    fields: [
      { key: "pspp22_putusan_1", label: "Putusan (1)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_putusan_2", label: "Putusan (2)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_putusan_3", label: "Putusan (3)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_putusan_4", label: "Putusan (4)", type: "textarea", span: 2, rows: 2 },
      { key: "pspp22_putusan_5", label: "Putusan (5)", type: "textarea", span: 2, rows: 2 },
    ],
  },
  {
    title: "Tanda Tangan",
    fields: [
      { key: "pspp22_nama_pemohon", label: "Nama Pemohon (tanda tangan)", type: "text", span: 2 },
      { key: "pspp22_nama_termohon", label: "Nama Termohon (tanda tangan)", type: "text", span: 2 },
      { key: "pspp22_nama_ketua", label: "Nama Ketua Pengawas Pemilu (tanda tangan)", type: "text", span: 2 },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP23 = [
  {
    title: "Identitas Putusan",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
    ],
  },
  {
    title: "1. Identitas Pemohon Pertama",
    fields: [
      { key: "pspp23_pemohon_1", label: "Nama", type: "text", span: 2 },
      { key: "pspp23_pemohon_2", label: "Pekerjaan", type: "text" },
      {
        key: "pspp23_pemohon_3",
        label: "Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp23_pemohon_4", label: "Alamat", type: "textarea", span: 2, rows: 2 },
    ],
  },
  {
    title: "2. Identitas Pemohon Kedua",
    fields: [
      { key: "pspp23_pemohon_5", label: "Nama", type: "text", span: 2 },
      { key: "pspp23_pemohon_6", label: "Pekerjaan", type: "text" },
      {
        key: "pspp23_pemohon_7",
        label: "Kewarganegaraan",
        type: "text",
        placeholder: "WNI / WNA",
      },
      { key: "pspp23_pemohon_8", label: "Alamat", type: "textarea", span: 2, rows: 2 },
    ],
  },
  {
    title: "Objek Sengketa (Keputusan KPU)",
    fields: [
      { key: "pspp23_objek_nomor", label: "Nomor Keputusan KPU", type: "text" },
      { key: "pspp23_objek_tentang", label: "Tentang", type: "text" },
      { key: "pspp23_objek_tanggal", label: "Tanggal Keputusan", type: "text" },
      {
        key: "pspp23_termohon_kedudukan",
        label: "Kedudukan KPU/Termohon",
        type: "text",
      },
    ],
  },
  {
    title: "Amar Putusan",
    fields: [
      {
        key: "pspp23_petitum",
        label: "Petitum pada Putusan Butir 3 (dikabulkan seluruhnya)",
        type: "textarea",
        span: 2,
        rows: 2,
        hint: "Dicetak setelah “Memerintahkan Termohon untuk menerbitkan keputusan yang memuat …”.",
      },
    ],
  },
  {
    title: "Rapat Pleno & Pembacaan Putusan",
    fields: [
      { key: "pspp23_pleno_hari", label: "Hari Rapat Pleno", type: "text", placeholder: "Kamis" },
      { key: "pspp23_pleno_tanggal", label: "Tanggal Rapat Pleno (angka)", type: "text", placeholder: "15" },
      { key: "pspp23_pleno_bulan", label: "Bulan Rapat Pleno", type: "text", placeholder: "Januari" },
      { key: "pspp23_pleno_tahun", label: "Tahun Rapat Pleno", type: "text", placeholder: "2026" },
      { key: "pspp23_pleno_anggota_1", label: "Anggota Bawaslu yang Hadir 1", type: "text" },
      { key: "pspp23_pleno_anggota_2", label: "Anggota Bawaslu yang Hadir 2", type: "text" },
      { key: "pspp23_pleno_anggota_3", label: "Anggota Bawaslu yang Hadir 3", type: "text" },
      { key: "pspp23_baca_hari", label: "Hari Pembacaan Putusan", type: "text", placeholder: "Kamis" },
      { key: "pspp23_baca_tanggal", label: "Tanggal Pembacaan (angka)", type: "text", placeholder: "15" },
      { key: "pspp23_baca_bulan", label: "Bulan Pembacaan", type: "text", placeholder: "Januari" },
      { key: "pspp23_baca_tahun", label: "Tahun Pembacaan", type: "text", placeholder: "2026" },
    ],
  },
  {
    title: "Majelis Adjudikasi & Sekretaris",
    fields: [
      { key: "pspp23_majelis_1", label: "Majelis Adjudikasi 1", type: "text" },
      { key: "pspp23_majelis_2", label: "Majelis Adjudikasi 2", type: "text" },
      { key: "pspp23_majelis_3", label: "Majelis Adjudikasi 3", type: "text" },
      {
        key: "pspp23_majelis_pengganti",
        label: "Majelis Adjudikasi Pengganti",
        type: "text",
        span: 2,
      },
      { key: "pspp23_sekretaris", label: "Sekretaris", type: "text", span: 2 },
      {
        key: "pspp23_sekretaris_pengganti",
        label: "Sekretaris Pengganti",
        type: "text",
        span: 2,
      },
    ],
  },
  {
    title: "Tanda Tangan Majelis & Sekretaris",
    fields: [
      { key: "pspp23_nama_majelis_1", label: "Nama Majelis Adjudikasi (kiri)", type: "text", span: 2 },
      { key: "pspp23_nama_majelis_2", label: "Nama Majelis Adjudikasi (tengah)", type: "text", span: 2 },
      { key: "pspp23_nama_majelis_3", label: "Nama Majelis Adjudikasi (kanan)", type: "text", span: 2 },
      { key: "pspp23_sekretaris_ttd", label: "Nama Sekretaris (tanda tangan)", type: "text", span: 2 },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP24 = [
  {
    title: "Identitas Arsip",
    fields: [
      {
        key: "pelapor",
        label: "Nama Pemohon / Termohon / Pihak Terkait (untuk arsip)",
        type: "text",
        span: 2,
        hint: "Dipakai untuk pengelompokan arsip; tidak dicetak di PDF.",
      },
    ],
  },
  {
    title: "Nomor Register",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
    ],
  },
  {
    title: "Buku Penerimaan Permohonan",
    fields: [
      {
        key: "pspp24_buku",
        label: "Baris penerimaan (satu baris per penerimaan)",
        type: "textarea",
        span: 2,
        rows: 6,
        placeholder:
          "Satu baris: Hari, Tanggal, Bulan, Tahun | Nomor Tanda Terima Permohonan | Pemohon | Dokumen yang disampaikan | Termohon | Dokumen yang disampaikan | Pihak Terkait | Dokumen yang disampaikan | Keterangan",
        hint: "Pisahkan kolom dengan tanda |. Nomor urut terisi otomatis; baris bertambah otomatis di tabel PDF.",
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP25 = [
  {
    title: "Identitas Arsip",
    fields: [
      {
        key: "pelapor",
        label: "Nama Pemohon / Termohon / Pihak Terkait (untuk arsip)",
        type: "text",
        span: 2,
        hint: "Dipakai untuk pengelompokan arsip; tidak dicetak di PDF.",
      },
    ],
  },
  {
    title: "Nomor Register",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
    ],
  },
  {
    title: "Buku Register Permohonan Penyelesaian Sengketa",
    fields: [
      {
        key: "pspp25_register",
        label: "Baris register (satu baris per permohonan)",
        type: "textarea",
        span: 2,
        rows: 6,
        placeholder:
          "Satu baris: Nomor Tanda Terima Permohonan | Nomor Register | Tanggal Register | Pemohon | Termohon | Pihak Terkait (jika ada) | Keterangan",
        hint: "Pisahkan kolom dengan tanda |. Nomor urut terisi otomatis; baris bertambah otomatis di tabel PDF.",
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP27 = [
  {
    title: "Identitas Arsip",
    fields: [
      {
        key: "pelapor",
        label: "Nama Pemohon / Termohon / Pihak Terkait (untuk arsip)",
        type: "text",
        span: 2,
        hint: "Dipakai untuk pengelompokan arsip; tidak dicetak di PDF.",
      },
    ],
  },
  {
    title: "Nomor Register",
    fields: [
      {
        key: "nomor",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
      },
    ],
  },
  {
    title: "Buku Pencatatan Penyelesaian Sengketa Antarpeserta Pemilu",
    fields: [
      {
        key: "pspp27_buku",
        label: "Baris pencatatan (satu baris per penyelesaian sengketa)",
        type: "textarea",
        span: 2,
        rows: 6,
        placeholder:
          "Satu baris: Nomor Pencatatan | Tanggal Penerimaan | Perihal sengketa | Pemohon | Termohon | Hasil Penyelesaian | Putusan | Keterangan",
        hint: "Pisahkan kolom dengan tanda |. Nomor urut terisi otomatis; baris bertambah otomatis di tabel PDF.",
      },
    ],
  },
];

LAPORAN_FORM_SCHEMAS.PSPP26 = [
  {
    title: "Identitas Arsip",
    fields: [
      {
        key: "pelapor",
        label: "Nama Pemohon / Termohon / Pihak Terkait (untuk arsip)",
        type: "text",
        span: 2,
        hint: "Dipakai untuk pengelompokan arsip; tidak dicetak di PDF.",
      },
    ],
  },
  {
    title: "Nomor",
    fields: [
      {
        key: "nomor",
        label: "Nomor Tanda Terima",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.TT/Kota Pasuruan/I/2026",
      },
      {
        key: "pspp26_nomor_register",
        label: "Nomor Register Permohonan",
        type: "text",
        span: 2,
        placeholder: "Contoh: 001/PS.REG/Kota Pasuruan/I/2026",
        hint: "Bila dikosongkan, memakai nomor tanda terima.",
      },
    ],
  },
  {
    title: "Petugas & Instansi",
    fields: [
      {
        key: "pspp26_nama_petugas",
        label: "Nama Petugas",
        type: "text",
        span: 2,
      },
      {
        key: "pspp26_instansi",
        label: "Instansi",
        type: "text",
        span: 2,
        placeholder: "Bawaslu Kota Pasuruan",
        hint: 'Bila dikosongkan, dicetak "Bawaslu Kota Pasuruan".',
      },
    ],
  },
  {
    title: "Waktu Penyerahan",
    fields: [
      {
        key: "pspp26_kota_tanggal",
        label: 'Tempat, Tanggal Surat (setelah "Pasuruan,")',
        type: "text",
        span: 2,
        placeholder: "Contoh: 21 Desember 2026",
      },
      {
        key: "pspp26_pukul",
        label: "Pukul",
        type: "text",
        placeholder: "10.00 WIB",
      },
    ],
  },
];
