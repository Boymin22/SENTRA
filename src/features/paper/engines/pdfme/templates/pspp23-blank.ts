import type { PdfmeField } from "../layout";
import type { PdfmeDocumentTemplate } from "./types";
import { GARUDA_PANCASILA_LOGO } from "./logo";
import {
  baselineTop,
  blankPspp,
  psppExpandText,
  psppInput,
  psppParagraph,
  psppText,
  psppTextHeight,
  str,
} from "./pspp-layout";

/** Jarak baris blok paragraf utama (7,62 mm). */
const LH = 1.8;
/** Jarak baris blok identitas & paragraf tertentu (7,57 mm). */
const LH_ID = 1.79;
/** Jarak baris rapat (5,84 mm). */
const LH_TIGHT = 1.38;

/** Tinggi field agar penambahan satu baris menggeser field berikut tepat satu baris. */
function H(lines: number, lineHeight = LH) {
  return psppTextHeight(lines, 12, lineHeight) + 0.02;
}

function T(
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    align?: "left" | "center" | "right" | "justify";
    lineHeight?: number;
    italic?: boolean;
  } = {},
) {
  const lineHeight = options.lineHeight ?? 1.2;
  return psppText(
    name,
    content,
    x,
    baselineTop(baseline, 12, lineHeight),
    width,
    {
      height: H(1, lineHeight),
      lineHeight,
      align: options.align,
      italic: options.italic,
    },
  );
}

/** Teks tetap yang boleh mengembang bila terbungkus lebih banyak baris. */
function S(
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  lines = 1,
  options: {
    align?: "left" | "center" | "right" | "justify";
    lineHeight?: number;
  } = {},
) {
  const lineHeight = options.lineHeight ?? LH;
  return psppExpandText(
    name,
    content,
    x,
    baselineTop(baseline, 12, lineHeight),
    width,
    H(lines, lineHeight),
    { lineHeight, align: options.align ?? "justify" },
  );
}

function I(
  name: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    align?: "left" | "center" | "right";
    lineHeight?: number;
  } = {},
) {
  const lineHeight = options.lineHeight ?? LH_ID;
  return psppInput(name, x, baselineTop(baseline, 12, lineHeight), width, {
    lineHeight,
    height: H(1, lineHeight),
    align: options.align,
  });
}

function P({
  name,
  text,
  variables,
  x,
  baseline,
  width,
  lines,
  lineHeight = LH,
  align = "justify",
}: {
  name: string;
  text: string;
  variables: string[];
  x: number;
  baseline: number;
  width: number;
  lines: number;
  lineHeight?: number;
  align?: "left" | "center" | "right" | "justify";
}) {
  return psppParagraph({
    name,
    text,
    variables,
    sample: sampleOf(variables),
    x,
    y: baselineTop(baseline, 12, lineHeight),
    width,
    height: H(lines, lineHeight),
    lineHeight,
    align,
  });
}

/** Baris identitas tanpa kolon: label di kiri, isian mulai x 92 (konvensi PSPP 19). */
function identityRow(
  key: number,
  label: string,
  baseline: number,
  firstX = 38.14,
): PdfmeField[] {
  return [
    T(`s23_id_${key}_label`, label, firstX, baseline, 50, {
      lineHeight: LH_ID,
    }),
    I(`pspp23_pemohon_${key}`, 92.0, baseline, 92.0),
  ];
}

const SAMPLE_VALUES: Record<string, string> = {
  nomor: "001/PS.REG/Kota Pasuruan/I/2026",
  pspp23_objek_nomor: "123/KPU/2026",
  pspp23_objek_tentang: "Keputusan KPU",
  pspp23_objek_tanggal: "5 Januari 2026",
  pspp23_termohon_kedudukan: "Kota Pasuruan",
  pspp23_petitum: "perintah penghentian tahapan",
  pspp23_pleno_hari: "Kamis",
  pspp23_pleno_tanggal: "15",
  pspp23_pleno_bulan: "Januari",
  pspp23_pleno_tahun: "2026",
  pspp23_pleno_anggota_1: "Anggota Satu",
  pspp23_pleno_anggota_2: "Anggota Dua",
  pspp23_pleno_anggota_3: "Anggota Tiga",
  pspp23_baca_hari: "Kamis",
  pspp23_baca_tanggal: "15",
  pspp23_baca_bulan: "Januari",
  pspp23_baca_tahun: "2026",
  pspp23_majelis_1: "Majelis Satu",
  pspp23_majelis_2: "Majelis Dua",
  pspp23_majelis_3: "Majelis Tiga",
  pspp23_majelis_pengganti: "Majelis Pengganti",
  pspp23_sekretaris: "Sekretaris Bawaslu",
  pspp23_sekretaris_pengganti: "Sekretaris Pengganti",
};

function sampleOf(variables: string[]) {
  return Object.fromEntries(
    variables.map((variable) => [variable, SAMPLE_VALUES[variable] ?? ""]),
  );
}

function jsonVars(variables: string[], values: Record<string, unknown>) {
  return JSON.stringify(
    Object.fromEntries(
      variables.map((variable) => [variable, str(values[variable])]),
    ),
  );
}

const V_NOMOR = ["nomor"];
const V_OBJEK = [
  "pspp23_objek_nomor",
  "pspp23_objek_tentang",
  "pspp23_objek_tanggal",
];
const V_TERMOHON = ["pspp23_termohon_kedudukan"];
const V_PETITUM = ["pspp23_petitum"];
const V_PLENO = [
  "pspp23_pleno_hari",
  "pspp23_pleno_tanggal",
  "pspp23_pleno_bulan",
  "pspp23_pleno_tahun",
  "pspp23_pleno_anggota_1",
  "pspp23_pleno_anggota_2",
  "pspp23_pleno_anggota_3",
];
const V_BACA_LANJUTAN = [
  "pspp23_pleno_anggota_3",
  "pspp23_baca_hari",
  "pspp23_baca_tanggal",
  "pspp23_baca_bulan",
  "pspp23_baca_tahun",
  "pspp23_majelis_1",
  "pspp23_majelis_2",
  "pspp23_majelis_3",
  "pspp23_sekretaris",
];
const V_PLENO_PENGGANTI = [
  ...V_PLENO,
  ...V_BACA_LANJUTAN,
  "pspp23_majelis_pengganti",
  "pspp23_sekretaris_pengganti",
];

export const PSPP23_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomor = str(data.nomor);
    const values: Record<string, unknown> = { ...data, nomor };
    return {
      nomor,
      s23_nomor: jsonVars(V_NOMOR, values),
      pspp23_pemohon_1: str(data.pspp23_pemohon_1),
      pspp23_pemohon_2: str(data.pspp23_pemohon_2),
      pspp23_pemohon_3: str(data.pspp23_pemohon_3),
      pspp23_pemohon_4: str(data.pspp23_pemohon_4),
      pspp23_pemohon_5: str(data.pspp23_pemohon_5),
      pspp23_pemohon_6: str(data.pspp23_pemohon_6),
      pspp23_pemohon_7: str(data.pspp23_pemohon_7),
      pspp23_pemohon_8: str(data.pspp23_pemohon_8),
      paragraf_objek: jsonVars(V_OBJEK, values),
      paragraf_termohon: jsonVars(V_TERMOHON, values),
      paragraf_putusan_3: jsonVars(V_PETITUM, values),
      paragraf_pleno: jsonVars(V_PLENO, values),
      paragraf_baca_lanjutan: jsonVars(V_BACA_LANJUTAN, values),
      paragraf_pleno_pengganti: jsonVars(V_PLENO_PENGGANTI, values),
      pspp23_nama_majelis_1: str(data.pspp23_nama_majelis_1),
      pspp23_nama_majelis_2: str(data.pspp23_nama_majelis_2),
      pspp23_nama_majelis_3: str(data.pspp23_nama_majelis_3),
      pspp23_sekretaris_ttd: str(data.pspp23_sekretaris_ttd),
    };
  },
  fields: [
    // Halaman 1
    [
      {
        name: "s23_garuda",
        type: "image",
        position: { x: 87.07, y: 25.4 },
        width: 36.75,
        height: 37.29,
        content: GARUDA_PANCASILA_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T(
        "s23_instansi_1",
        "BADAN PENGAWAS PEMILIHAN UMUM",
        25.4,
        76.11,
        160.02,
        { align: "center" },
      ),
      T(
        "s23_instansi_2",
        "BADAN PENGAWAS PEMILIHAN UMUM KOTA PASURUAN",
        25.4,
        85.48,
        160.02,
        { align: "center" },
      ),
      T("s23_petikan", "PETIKAN PUTUSAN", 25.4, 96.63, 160.02, {
        align: "center",
      }),
      P({
        name: "s23_nomor",
        text: "Nomor Register: {nomor}",
        variables: V_NOMOR,
        x: 25.4,
        baseline: 102.46,
        width: 160.02,
        lines: 1,
        lineHeight: 1.2,
        align: "center",
      }),
      T(
        "s23_demi",
        "DEMI KEADILAN BERDASARKAN KETUHANAN YANG MAHA ESA",
        25.4,
        114.14,
        160.02,
        { align: "center" },
      ),
      S(
        "paragraf_pembuka",
        "Bawaslu Kota Pasuruan memeriksa dan memutus penyelesaian Sengketa Proses Pemilu, menjatuhkan putusan sebagai berikut :",
        25.44,
        123.51,
        158.2,
        2,
        { lineHeight: LH },
      ),
      S(
        "paragraf_menimbang",
        "Menimbang bahwa Bawaslu Kota Pasuruan telah mencatat dalam Buku Register Penyelesaian Sengketa Proses Pemilu, permohonan Pemohon atas nama:",
        25.44,
        149.9,
        159.25,
        3,
        { lineHeight: LH_ID },
      ),
      T("s23_id_1_no", "1.", 31.79, 176.12, 6, { lineHeight: LH_ID }),
      ...identityRow(1, "Nama", 176.12),
      ...identityRow(2, "Pekerjaan", 183.69),
      ...identityRow(3, "Kewarganegaraan", 191.26),
      ...identityRow(4, "Alamat", 198.83),
      T("s23_id_5_no", "2.", 31.79, 206.39, 6, { lineHeight: LH_ID }),
      ...identityRow(5, "Nama", 206.39),
      ...identityRow(6, "Pekerjaan", 213.96),
      ...identityRow(7, "Kewarganegaraan", 221.53),
      ...identityRow(8, "Alamat", 229.09),
      P({
        name: "paragraf_objek",
        text:
          "dalam hal ini mengajukan permohonan Penyelesaian Sengketa Proses Pemilu atas keputusan KPU/KPU Provinsi/KPU Kabupaten/Kota berupa Berita Acara atau Surat Keputusan KPU/KPU Provinsi/KPU Kabupaten/Kota Nomor {pspp23_objek_nomor} tentang {pspp23_objek_tentang} Tanggal {pspp23_objek_tanggal}",
        variables: V_OBJEK,
        x: 32.95,
        baseline: 240.19,
        width: 151.55,
        lines: 4,
        lineHeight: LH_TIGHT,
      }),
    ],
    // Halaman 2
    [
      T("s23_terhadap", "Terhadap", 32.95, 29.28, 150.2, {
        align: "center",
      }),
      P({
        name: "paragraf_termohon",
        text:
          "KPU/KPU Provinsi/KPU Kabupaten/Kota yang berkedudukan di {pspp23_termohon_kedudukan}, sebagai Termohon",
        variables: V_TERMOHON,
        x: 32.95,
        baseline: 38.65,
        width: 151.75,
        lines: 2,
        lineHeight: LH_TIGHT,
      }),
      T("s23_memutuskan", "MEMUTUSKAN", 32.95, 63.22, 152.48, {
        align: "center",
      }),
      T("s23_butir_1_no", "1.", 32.95, 72.58, 6),
      S(
        "s23_butir_1",
        "Memerintahkan kepada Para Pihak untuk melaksanakan isi kesepakatan sebagaimana tertuang dalam Putusan ini;",
        39.3,
        72.58,
        147.5,
        2,
      ),
      T("s23_butir_2_no", "2.", 32.95, 87.82, 6),
      S(
        "s23_butir_2",
        "Memerintahkan kepada KPU/KPU Provinsi/KPU Kabupaten/Kota untuk melaksanakan Putusan ini paling lama 3 (tiga) hari kerja terhitung sejak Putusan ini dibacakan.",
        39.3,
        87.82,
        147.5,
        3,
      ),
      T("s23_atau_1", "Atau", 32.95, 118.3, 152.48, { align: "center" }),
      T("s23_gugur", "Permohonan Pemohon gugur", 32.95, 125.92, 152.48, {
        align: "center",
      }),
      T("s23_atau_2", "Atau", 32.95, 133.54, 152.48, { align: "center" }),
      T(
        "s23_menolak",
        "Menolak Permohonan Pemohon Untuk Selamanya",
        32.95,
        141.16,
        152.48,
        { align: "center" },
      ),
      T("s23_atau_3", "Atau", 32.95, 148.78, 152.48, { align: "center" }),
      T("s23_amar_1_no", "1.", 32.95, 156.4, 6),
      S(
        "s23_amar_1",
        "Mengabulkan Permohonan Pemohon untuk seluruhnya;",
        39.3,
        156.4,
        147.5,
        1,
      ),
      T("s23_amar_2_no", "2.", 32.95, 164.02, 6),
      S(
        "s23_amar_2",
        "Menyatakan batal keputusan KPU/KPU Provinsi/KPU Kabupaten/Kota;",
        39.3,
        164.02,
        147.5,
        2,
      ),
      T("s23_amar_3_no", "3.", 32.95, 179.26, 6),
      P({
        name: "paragraf_putusan_3",
        text:
          "Memerintahkan Termohon untuk menerbitkan keputusan yang memuat {pspp23_petitum}",
        variables: V_PETITUM,
        x: 39.3,
        baseline: 179.26,
        width: 147.5,
        lines: 2,
        lineHeight: LH_TIGHT,
      }),
      T("s23_amar_4_no", "4.", 32.95, 190.94, 6, { lineHeight: LH_ID }),
      S(
        "s23_amar_4",
        "Memerintahkan Termohon untuk menindaklanjuti putusan ini paling lama 3 (tiga) hari kerja terhitung sejak putusan ini dibacakan.",
        39.3,
        190.94,
        147.5,
        2,
        { lineHeight: LH_ID },
      ),
      T("s23_atau_4", "Atau", 32.56, 211.91, 152.48, { align: "center" }),
      T("s23_sebagian_1_no", "1.", 32.95, 217.75, 6),
      S(
        "s23_sebagian_1",
        "Mengabulkan Permohonan Pemohon untuk sebagian;",
        39.3,
        217.75,
        147.5,
        1,
      ),
      T("s23_sebagian_2_no", "2.", 32.95, 225.37, 6),
      S(
        "s23_sebagian_2",
        "Memerintahkan Termohon untuk menindaklanjuti putusan ini paling lama 3 (tiga) hari kerja terhitung sejak putusan ini dibacakan.",
        39.3,
        225.37,
        147.5,
        2,
      ),
      P({
        name: "paragraf_pleno",
        text:
          "Demikian diputuskan di dalam rapat pleno Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota pada hari {pspp23_pleno_hari} tanggal {pspp23_pleno_tanggal} bulan {pspp23_pleno_bulan} tahun {pspp23_pleno_tahun} yang dihadiri oleh 1) {pspp23_pleno_anggota_1}, 2) {pspp23_pleno_anggota_2}, 3)",
        variables: V_PLENO,
        x: 32.95,
        baseline: 248.23,
        width: 153.05,
        lines: 3,
      }),
    ],
    // Halaman 3
    [
      P({
        name: "paragraf_baca_lanjutan",
        text:
          "{pspp23_pleno_anggota_3} masing-masing sebagai Anggota Bawaslu/Bawaslu Provinsi atau Bawaslu Kabupaten/Kota dan dibacakan di hadapan para pihak serta terbuka untuk umum pada hari {pspp23_baca_hari} tanggal {pspp23_baca_tanggal} bulan {pspp23_baca_bulan} tahun {pspp23_baca_tahun} oleh 1) {pspp23_majelis_1}, 2) {pspp23_majelis_2}, 3) {pspp23_majelis_3} masing-masing sebagai majelis adjudikasi Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan dibantu oleh {pspp23_sekretaris} sebagai sekretaris",
        variables: V_BACA_LANJUTAN,
        x: 32.95,
        baseline: 29.28,
        width: 153.05,
        lines: 7,
      }),
      T("s23_atau_5", "Atau", 32.95, 90.24, 60),
      T(
        "s23_pengganti_label",
        "Jika terdapat majelis adjudikasi pengganti",
        32.95,
        101.39,
        151.75,
        { italic: true },
      ),
      P({
        name: "paragraf_pleno_pengganti",
        text:
          "Demikian diputuskan di dalam rapat pleno Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota pada hari {pspp23_pleno_hari} tanggal {pspp23_pleno_tanggal} bulan {pspp23_pleno_bulan} tahun {pspp23_pleno_tahun} yang dihadiri oleh 1) {pspp23_pleno_anggota_1}, 2) {pspp23_pleno_anggota_2}, 3) {pspp23_pleno_anggota_3} masing-masing sebagai Anggota Bawaslu/Bawaslu Provinsi atau Bawaslu Kabupaten/Kota dan dibacakan di hadapan para pihak serta terbuka untuk umum pada hari {pspp23_baca_hari} tanggal {pspp23_baca_tanggal} bulan {pspp23_baca_bulan} tahun {pspp23_baca_tahun} oleh 1) {pspp23_majelis_1}, 2) {pspp23_majelis_2}, 3) {pspp23_majelis_3} masing-masing sebagai majelis adjudikasi Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan {pspp23_majelis_pengganti} sebagai majelis adjudikasi pengganti serta dibantu oleh {pspp23_sekretaris_pengganti} sebagai sekretaris.",
        variables: V_PLENO_PENGGANTI,
        x: 32.95,
        baseline: 110.75,
        width: 153.05,
        lines: 11,
      }),
      T("s23_majelis", "Majelis Adjudikasi", 25.4, 192.95, 160.02, {
        align: "center",
      }),
      T("s23_bawaslu", "Bawaslu Kota Pasuruan,", 25.4, 198.77, 160.02, {
        align: "center",
      }),
      T("s23_ttd_1", "Ttd", 60.45, 207.94, 30),
      T("s23_ttd_2", "ttd", 101.64, 207.94, 30),
      T("s23_ttd_3", "ttd", 139.74, 207.94, 30),
      I("pspp23_nama_majelis_1", 60.45, 232.29, 36),
      I("pspp23_nama_majelis_2", 101.64, 232.29, 36),
      I("pspp23_nama_majelis_3", 139.74, 232.29, 42),
      T("s23_sekretaris", "Sekretaris", 32.95, 240.42, 100),
      I("pspp23_sekretaris_ttd", 32.95, 252.0, 100),
    ],
    // Halaman 4
    [
      T(
        "s23_sekretaris_note",
        "(nama jelas, NIP dan tanda tangan)",
        32.95,
        29.28,
        145,
      ),
    ],
  ],
};
