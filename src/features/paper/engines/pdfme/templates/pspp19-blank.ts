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
  str,
} from "./pspp-layout";

const LH_ID = 1.79;

function T(
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    height?: number;
    align?: "left" | "center" | "right" | "justify";
    lineHeight?: number;
    italic?: boolean;
  } = {},
) {
  const lineHeight = options.lineHeight ?? 1.2;
  return psppText(name, content, x, baselineTop(baseline, 12, lineHeight), width, {
    lineHeight,
    align: options.align,
    height: options.height,
    italic: options.italic,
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
  firstX = 38.14,
): PdfmeField[] {
  return [
    T(`s19_id_${fieldKey}_label`, label, firstX, baseline, 55, {
      lineHeight: LH_ID,
    }),
    I(`pspp19_pemohon_${fieldKey}`, 92.0, baseline, 92.0),
  ];
}

function parseLines(value: unknown) {
  return str(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function numberedList(value: unknown) {
  return parseLines(value)
    .map((line, index) => `${index + 1}. ${line}`)
    .join("\n");
}

const PAGE3_VARIABLES = [
  "pspp19_pleno_hari",
  "pspp19_pleno_tanggal",
  "pspp19_pleno_bulan",
  "pspp19_pleno_tahun",
  "pspp19_pleno_anggota",
  "pspp19_baca_hari",
  "pspp19_baca_tanggal",
  "pspp19_baca_bulan",
  "pspp19_baca_tahun",
  "pspp19_majelis_1",
  "pspp19_majelis_2",
  "pspp19_majelis_3",
  "pspp19_sekretaris",
];
const PAGE3_SAMPLE = {
  pspp19_pleno_hari: "Kamis",
  pspp19_pleno_tanggal: "15",
  pspp19_pleno_bulan: "Januari",
  pspp19_pleno_tahun: "2026",
  pspp19_pleno_anggota: "1) Anggota Satu, 2) Anggota Dua, 3) Anggota Tiga",
  pspp19_baca_hari: "Kamis",
  pspp19_baca_tanggal: "15",
  pspp19_baca_bulan: "Januari",
  pspp19_baca_tahun: "2026",
  pspp19_majelis_1: "Majelis Satu",
  pspp19_majelis_2: "Majelis Dua",
  pspp19_majelis_3: "Majelis Tiga",
  pspp19_sekretaris: "Sekretaris Bawaslu",
};

const PAGE3_DECISION =
  "Demikian diputuskan di dalam rapat pleno Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota pada hari {pspp19_pleno_hari} tanggal {pspp19_pleno_tanggal} bulan {pspp19_pleno_bulan} tahun {pspp19_pleno_tahun} yang dihadiri oleh {pspp19_pleno_anggota} masing-masing sebagai Anggota Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan dibacakan di hadapan para pihak serta terbuka untuk umum pada hari {pspp19_baca_hari} tanggal {pspp19_baca_tanggal} bulan {pspp19_baca_bulan} tahun {pspp19_baca_tahun} oleh {pspp19_majelis_1}, {pspp19_majelis_2}, {pspp19_majelis_3} masing-masing sebagai majelis adjudikasi Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan dibantu oleh {pspp19_sekretaris} sebagai sekretaris.";
const PAGE3_DECISION_ALTERNATIVE =
  "Demikian diputuskan di dalam rapat pleno Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota pada hari {pspp19_pleno_hari} tanggal {pspp19_pleno_tanggal} bulan {pspp19_pleno_bulan} tahun {pspp19_pleno_tahun} yang dihadiri oleh {pspp19_pleno_anggota} masing-masing sebagai Anggota Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan dibacakan di hadapan para pihak serta terbuka untuk umum pada hari {pspp19_baca_hari} tanggal {pspp19_baca_tanggal} bulan {pspp19_baca_bulan} tahun {pspp19_baca_tahun} oleh {pspp19_majelis_1}, {pspp19_majelis_2}, {pspp19_majelis_3} masing-masing sebagai majelis adjudikasi Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan {pspp19_majelis_pengganti} sebagai majelis pengganti serta dibantu oleh {pspp19_sekretaris} sebagai sekretaris.";

export const PSPP19_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomor = str(data.nomor) || str(data.pspp19_nomor_register);
    const nomorMediasi = str(data.pspp19_berita_acara_nomor) || nomor;
    return {
      nomor,
      s19_judul_nomor: JSON.stringify({ nomor }),
      pspp19_pemohon_1: str(data.pspp19_pemohon_1),
      pspp19_pemohon_2: str(data.pspp19_pemohon_2),
      pspp19_pemohon_3: str(data.pspp19_pemohon_3),
      pspp19_pemohon_4: str(data.pspp19_pemohon_4),
      pspp19_pemohon_5: str(data.pspp19_pemohon_5),
      pspp19_pemohon_6: str(data.pspp19_pemohon_6),
      pspp19_pemohon_7: str(data.pspp19_pemohon_7),
      pspp19_pemohon_8: str(data.pspp19_pemohon_8),
      pspp19_pemohon_kuasa_list: numberedList(data.pspp19_pemohon_kuasa),
      paragraf_pemohon_advokat: JSON.stringify({
        pspp19_pemohon_kantor_hukum: str(data.pspp19_pemohon_kantor_hukum),
        pspp19_pemohon_alamat_kantor: str(data.pspp19_pemohon_alamat_kantor),
        pspp19_pemohon_sku_nomor: str(data.pspp19_pemohon_sku_nomor),
        pspp19_pemohon_sku_tanggal: str(data.pspp19_pemohon_sku_tanggal),
      }),
      paragraf_objek: JSON.stringify({
        pspp19_objek_nomor: str(data.pspp19_objek_nomor),
        pspp19_objek_tentang: str(data.pspp19_objek_tentang),
        pspp19_objek_tanggal: str(data.pspp19_objek_tanggal),
      }),
      paragraf_termohon: JSON.stringify({
        pspp19_termohon_kedudukan: str(data.pspp19_termohon_kedudukan),
      }),
      pspp19_termohon_kuasa_list: numberedList(data.pspp19_termohon_kuasa),
      paragraf_termohon_advokat: JSON.stringify({
        pspp19_termohon_kantor_hukum: str(data.pspp19_termohon_kantor_hukum),
        pspp19_termohon_alamat_kantor: str(data.pspp19_termohon_alamat_kantor),
        pspp19_termohon_sku_nomor: str(data.pspp19_termohon_sku_nomor),
        pspp19_termohon_sku_tanggal: str(data.pspp19_termohon_sku_tanggal),
      }),
      paragraf_mediasi: JSON.stringify({
        pspp19_berita_acara_nomor: nomorMediasi,
        pspp19_berita_acara_tanggal: str(data.pspp19_berita_acara_tanggal),
      }),
      pspp19_kesepakatan_list: numberedList(data.pspp19_kesepakatan),
      paragraf_mengingat: JSON.stringify({
        pspp19_perbawaslu_nomor: str(data.pspp19_perbawaslu_nomor),
        pspp19_perbawaslu_tahun: str(data.pspp19_perbawaslu_tahun),
      }),
      paragraf_keputusan: JSON.stringify({
        pspp19_pleno_hari: str(data.pspp19_pleno_hari),
        pspp19_pleno_tanggal: str(data.pspp19_pleno_tanggal),
        pspp19_pleno_bulan: str(data.pspp19_pleno_bulan),
        pspp19_pleno_tahun: str(data.pspp19_pleno_tahun),
        pspp19_pleno_anggota: str(data.pspp19_pleno_anggota),
        pspp19_baca_hari: str(data.pspp19_baca_hari),
        pspp19_baca_tanggal: str(data.pspp19_baca_tanggal),
        pspp19_baca_bulan: str(data.pspp19_baca_bulan),
        pspp19_baca_tahun: str(data.pspp19_baca_tahun),
        pspp19_majelis_1: str(data.pspp19_majelis_1),
        pspp19_majelis_2: str(data.pspp19_majelis_2),
        pspp19_majelis_3: str(data.pspp19_majelis_3),
        pspp19_sekretaris: str(data.pspp19_sekretaris),
      }),
      paragraf_keputusan_pengganti: JSON.stringify({
        pspp19_pleno_hari: str(data.pspp19_pleno_hari),
        pspp19_pleno_tanggal: str(data.pspp19_pleno_tanggal),
        pspp19_pleno_bulan: str(data.pspp19_pleno_bulan),
        pspp19_pleno_tahun: str(data.pspp19_pleno_tahun),
        pspp19_pleno_anggota: str(data.pspp19_pleno_anggota),
        pspp19_baca_hari: str(data.pspp19_baca_hari),
        pspp19_baca_tanggal: str(data.pspp19_baca_tanggal),
        pspp19_baca_bulan: str(data.pspp19_baca_bulan),
        pspp19_baca_tahun: str(data.pspp19_baca_tahun),
        pspp19_majelis_1: str(data.pspp19_majelis_1),
        pspp19_majelis_2: str(data.pspp19_majelis_2),
        pspp19_majelis_3: str(data.pspp19_majelis_3),
        pspp19_majelis_pengganti: str(data.pspp19_majelis_pengganti),
        pspp19_sekretaris: str(data.pspp19_sekretaris),
      }),
    };
  },
  fields: [
    [
      {
        name: "s19_garuda",
        type: "image",
        position: { x: 86.2, y: 25.38 },
        width: 38.35,
        height: 34.45,
        content: GARUDA_PANCASILA_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T(
        "s19_instansi_1",
        "BADAN PENGAWAS PEMILIHAN UMUM/",
        25.4,
        74.17,
        160.02,
        { align: "center" },
      ),
      T(
        "s19_instansi_2",
        "BADAN PENGAWAS PEMILIHAN UMUM BAWASLU",
        25.4,
        83.54,
        160.02,
        { align: "center" },
      ),
      T("s19_instansi_3", "KOTA PASURUAN", 25.4, 91.1, 160.02, {
        align: "center",
      }),
      T(
        "s19_judul_1",
        "PUTUSAN TERJADINYA KESEPAKATAN PENYELESAIAN SENGKETA",
        25.4,
        113.29,
        160.02,
        { align: "center" },
      ),
      psppParagraph({
        name: "s19_judul_nomor",
        text: "PROSES PEMILU Nomor Register: {nomor}",
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/Kota Pasuruan/I/2026" },
        x: 25.4,
        y: baselineTop(120.91, 12, 1.2),
        width: 160.02,
        height: 5.8,
        lineHeight: 1.2,
        align: "center",
      }),
      T(
        "s19_demi_1",
        "DEMI KEADILAN BERDASARKAN KETUHANAN",
        25.4,
        132.06,
        160.02,
        { align: "center" },
      ),
      T("s19_demi_2", "YANG MAHA ESA", 25.4, 137.9, 160.02, {
        align: "center",
      }),

      T(
        "s19_pembuka",
        "Bawaslu Kota Pasuruan telah menerima dan mencatat dalam Buku Register Penyelesaian Sengketa Proses Pemilu permohonan dari :",
        25.44,
        147.27,
        161.4,
        { lineHeight: 1.8, height: 2 * 7.62 + 0.8 },
      ),

      T("s19_id_1_label", "1. a. Nama", 31.79, 165.93, 55, {
        lineHeight: LH_ID,
      }),
      I("pspp19_pemohon_1", 92.0, 165.93, 92.0),
      ...identityRow(2, "b. Pekerjaan", 173.5),
      ...identityRow(3, "c. Kewarganegaraan", 181.06),
      ...identityRow(4, "d. Alamat", 188.63),
      T("s19_id_5_label", "2. a. Nama", 31.79, 196.2, 55, {
        lineHeight: LH_ID,
      }),
      I("pspp19_pemohon_5", 92.0, 196.2, 92.0),
      ...identityRow(6, "b. Pekerjaan", 203.76),
      ...identityRow(7, "c. Kewarganegaraan", 211.33),
      ...identityRow(8, "d. Alamat", 218.9),

      T(
        "s19_kuasa_head",
        "yang memberikan kuasa kepada (jika menggunakan Kuasa)",
        30.44,
        230.06,
        156.37,
      ),
      psppExpandText(
        "pspp19_pemohon_kuasa_list",
        "1. Kuasa Hukum Contoh",
        30.44,
        baselineTop(238.53, 12, 1.17),
        156.37,
        3 * 4.94 + 0.8,
        { lineHeight: 1.17 },
      ),
      psppParagraph({
        name: "paragraf_pemohon_advokat",
        text:
          "Advokat yang berkantor pada kantor hukum {pspp19_pemohon_kantor_hukum} beralamat di {pspp19_pemohon_alamat_kantor} Berdasarkan surat kuasa khusus Nomor {pspp19_pemohon_sku_nomor}, tertanggal {pspp19_pemohon_sku_tanggal}, untuk selanjutnya disebut sebagai Pemohon dalam hal ini mengajukan",
        variables: [
          "pspp19_pemohon_kantor_hukum",
          "pspp19_pemohon_alamat_kantor",
          "pspp19_pemohon_sku_nomor",
          "pspp19_pemohon_sku_tanggal",
        ],
        sample: {
          pspp19_pemohon_kantor_hukum: "Kantor Hukum Contoh",
          pspp19_pemohon_alamat_kantor: "Jl. Advokat No. 7",
          pspp19_pemohon_sku_nomor: "01/SK/2026",
          pspp19_pemohon_sku_tanggal: "10 Januari 2026",
        },
        x: 30.44,
        y: baselineTop(256.88, 12, 1.17),
        width: 156.37,
        height: 3 * 4.94 + 0.8,
        lineHeight: 1.17,
      }),
    ],
    [
      psppParagraph({
        name: "paragraf_objek",
        text:
          "permohonan Penyelesaian Sengketa Proses Pemilu atas keputusan KPU/KPU Provinsi/KPU Kabupaten/Kota Nomor {pspp19_objek_nomor} tentang {pspp19_objek_tentang} tanggal {pspp19_objek_tanggal};",
        variables: [
          "pspp19_objek_nomor",
          "pspp19_objek_tentang",
          "pspp19_objek_tanggal",
        ],
        sample: {
          pspp19_objek_nomor: "123/KPU/2026",
          pspp19_objek_tentang: "Keputusan KPU",
          pspp19_objek_tanggal: "5 Januari 2026",
        },
        x: 30.44,
        y: baselineTop(29.35, 12, 1.17),
        width: 156.33,
        height: 3 * 4.94 + 0.8,
        lineHeight: 1.17,
      }),
      T("s19_terhadap", "Terhadap", 25.4, 56.99, 160.02, {
        align: "center",
      }),

      psppParagraph({
        name: "paragraf_termohon",
        text:
          "KPU/KPU Provinsi/KPU Kabupaten/Kota yang berkedudukan di {pspp19_termohon_kedudukan}, dalam hal ini memberikan kuasa kepada :",
        variables: ["pspp19_termohon_kedudukan"],
        sample: { pspp19_termohon_kedudukan: "Kota Pasuruan" },
        x: 30.44,
        y: baselineTop(66.36, 12, 1.38),
        width: 154.2,
        height: 2 * 5.84 + 0.8,
        lineHeight: 1.38,
      }),
      psppExpandText(
        "pspp19_termohon_kuasa_list",
        "1. Kuasa Termohon Contoh",
        30.44,
        baselineTop(81.56, 12, 1.38),
        156.37,
        3 * 5.84 + 0.8,
        { lineHeight: 1.38 },
      ),
      psppParagraph({
        name: "paragraf_termohon_advokat",
        text:
          "Seluruhnya berkewarganegaraan Indonesia, Pekerjaan Advokat pada Kantor Hukum {pspp19_termohon_kantor_hukum}, yang beralamat di {pspp19_termohon_alamat_kantor}, berdasarkan surat kuasa khusus Nomor {pspp19_termohon_sku_nomor} tanggal {pspp19_termohon_sku_tanggal} bertindak baik sendiri-sendiri atau bersama sama untuk dan atas nama pemberi kuasa, selanjutnya disebut sebagai Termohon;",
        variables: [
          "pspp19_termohon_kantor_hukum",
          "pspp19_termohon_alamat_kantor",
          "pspp19_termohon_sku_nomor",
          "pspp19_termohon_sku_tanggal",
        ],
        sample: {
          pspp19_termohon_kantor_hukum: "Kantor Hukum Termohon",
          pspp19_termohon_alamat_kantor: "Jl. Termohon No. 2",
          pspp19_termohon_sku_nomor: "02/SK/2026",
          pspp19_termohon_sku_tanggal: "11 Januari 2026",
        },
        x: 30.44,
        y: baselineTop(104.92, 12, 1.8),
        width: 154.22,
        height: 5 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),
      psppParagraph({
        name: "paragraf_mediasi",
        text:
          "Bahwa Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota telah memimpin mediasi antara Pemohon dan Termohon dengan hasil mencapai kesepakatan sebagaimana tertuang dalam Berita Acara Mediasi Permohonan Nomor Register {pspp19_berita_acara_nomor} tanggal {pspp19_berita_acara_tanggal} yang menyepakati hal-hal sebagai berikut,",
        variables: [
          "pspp19_berita_acara_nomor",
          "pspp19_berita_acara_tanggal",
        ],
        sample: {
          pspp19_berita_acara_nomor: "001/PS.REG/Kota Pasuruan/I/2026",
          pspp19_berita_acara_tanggal: "16 Januari 2026",
        },
        x: 30.44,
        y: baselineTop(146.54, 12, 1.8),
        width: 153.3,
        height: 5 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),
      psppExpandText(
        "pspp19_kesepakatan_list",
        "1. Kesepakatan Contoh",
        30.44,
        baselineTop(188.17, 12, 1.8),
        156.37,
        3 * 7.62 + 0.8,
        { lineHeight: 1.8 },
      ),
      psppParagraph({
        name: "paragraf_mengingat",
        text:
          "Mengingat, Undang-Undang Nomor 7 Tahun 2017 tentang Pemilihan Umum juncto Peraturan Bawaslu Nomor {pspp19_perbawaslu_nomor} Tahun {pspp19_perbawaslu_tahun} tentang Tata Cara Penyelesaian Sengketa Proses Pemilu;",
        variables: ["pspp19_perbawaslu_nomor", "pspp19_perbawaslu_tahun"],
        sample: {
          pspp19_perbawaslu_nomor: "3",
          pspp19_perbawaslu_tahun: "2022",
        },
        x: 30.44,
        y: baselineTop(218.65, 12, 1.8),
        width: 153.3,
        height: 3 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),
      T("s19_memutuskan", "MEMUTUSKAN", 25.4, 252.66, 160.02, {
        align: "center",
      }),
    ],
    [
      T(
        "s19_putusan1a",
        "1. Memerintahkan kepada Para Pihak untuk melaksanakan isi",
        31.79,
        29.28,
        154,
      ),
      T(
        "s19_putusan1b",
        "kesepakatan sebagaimana tertuang dalam Putusan ini;",
        38.14,
        36.85,
        154,
      ),
      T(
        "s19_putusan2a",
        "2. Memerintahkan kepada KPU/KPU Provinsi/KPU",
        31.79,
        44.41,
        154,
      ),
      T(
        "s19_putusan2b",
        "Kabupaten/Kota untuk melaksanakan Putusan ini paling lama",
        38.14,
        52.03,
        154,
      ),
      T(
        "s19_putusan2c",
        "3 (tiga) hari kerja terhitung sejak Putusan ini dibacakan.",
        38.14,
        59.65,
        154,
      ),

      psppParagraph({
        name: "paragraf_keputusan",
        text: PAGE3_DECISION,
        variables: PAGE3_VARIABLES,
        sample: PAGE3_SAMPLE,
        x: 30.44,
        y: baselineTop(70.8, 12, 1.79),
        width: 154.24,
        height: 9 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),
      T("s19_atau", "Atau", 30.44, 142.43, 154.24, {
        align: "center",
      }),
      T(
        "s19_majelis_pengganti_label",
        "Jika terdapat majelis pengganti",
        30.44,
        158.15,
        154.24,
        { italic: true },
      ),
      psppParagraph({
        name: "paragraf_keputusan_pengganti",
        text: PAGE3_DECISION_ALTERNATIVE,
        variables: [...PAGE3_VARIABLES, "pspp19_majelis_pengganti"],
        sample: {
          ...PAGE3_SAMPLE,
          pspp19_majelis_pengganti: "Majelis Pengganti",
        },
        x: 30.44,
        y: baselineTop(167.52, 12, 1.8),
        width: 154.24,
        height: 10 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),
      T(
        "s19_majelis",
        "Majelis Adjudikasi",
        25.4,
        247.24,
        160.02,
        { align: "center" },
      ),
      T(
        "s19_bawaslu",
        "Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota,",
        25.4,
        256.59,
        160.02,
        { align: "center" },
      ),
    ],
    [
      T("s19_anggota_kiri", "Anggota Majelis", 38.14, 40.38, 60),
      T("s19_ketua", "Ketua Majelis", 88.94, 40.38, 60),
      T("s19_anggota_kanan", "Anggota Majelis", 139.74, 40.38, 60),
      T("s19_nama_kiri", "(nama jelas)", 38.14, 61.67, 60),
      T("s19_nama_ketua", "(nama jelas)", 88.94, 61.67, 60),
      T("s19_nama_kanan", "(nama jelas)", 139.74, 61.67, 60),
      T("s19_sekretaris", "Sekretaris", 37.94, 88.05, 80),
      T(
        "s19_sekretaris_ttd",
        "(nama jelas, NIP dan tanda tangan)",
        37.94,
        97.42,
        145,
      ),
    ],
  ],
};
