import type { PdfmeField } from "../layout";
import { PDFME_FONT_BOOKMAN } from "../fonts";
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

const LH = 1.79;
const LH_TIGHT = 1.38;
const X = 25.44;
const W = 159.25;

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
    { lineHeight, align: options.align ?? "left" },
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
  const lineHeight = options.lineHeight ?? LH;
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

function identityRow(
  key: number,
  label: string,
  baseline: number,
  firstX = 38.14,
): PdfmeField[] {
  return [
    T(`s21_id_${key}_label`, label, firstX, baseline, 50, {
      lineHeight: LH,
    }),
    T(`s21_id_${key}_colon`, ":", 88.94, baseline, 2.5, {
      lineHeight: LH,
    }),
    I(`pspp21_pemohon_${key}`, 92.0, baseline, 92.0),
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

function buktiRows(prefix: string, value: unknown) {
  const lines = parseLines(value).slice(0, 3);
  const rows: string[][] = [];
  for (let index = 0; index < 3; index += 1) {
    const parts = (lines[index] ?? "").split("|").map((part) => part.trim());
    rows.push([`${prefix}-${index + 1}`, parts[0] ?? "", parts[1] ?? ""]);
  }
  return rows;
}

const SAMPLE_VALUES: Record<string, string> = {
  nomor: "001/PS.REG/Kota Pasuruan/I/2026",
  register: "001/PS.REG/Kota Pasuruan/I/2026",
  pspp21_partai: "Partai Contoh",
  pspp21_pemohon_kantor_hukum: "Kantor Hukum Contoh",
  pspp21_pemohon_alamat_kantor: "Jl. Advokat No. 7",
  pspp21_pemohon_sku_nomor: "01/SK/2026",
  pspp21_pemohon_sku_tanggal: "10 Januari 2026",
  pspp21_objek_nomor: "123/KPU/2026",
  pspp21_objek_tentang: "Keputusan KPU",
  pspp21_objek_tanggal: "5 Januari 2026",
  pspp21_termohon_kedudukan: "Kota Pasuruan",
  pspp21_termohon_kedudukan_kuasa: "Kota Pasuruan",
  pspp21_termohon_alamat_kuasa: "Jl. Termohon No. 2",
  pspp21_permohonan_tanggal: "10 Januari 2026",
  pspp21_register_tanggal: "14 Januari 2026",
  pspp21_tanggal_kesimpulan: "20 Januari 2026",
  pspp21_durasi_mediasi: "3",
  pspp21_tanggal_mediasi: "10 Januari 2026",
  pspp21_pasal_perbawaslu: "3",
  pspp21_nomor_perbawaslu: "9",
  pspp21_uraian_fakta_relevan:
    "permohonan Pemohon telah memenuhi ketentuan pengajuan permohonan.",
  pspp21_ketentuan_hukum_dasar: "Pasal 468 Undang-Undang Nomor 7 Tahun 2017",
  pspp21_pertimbangan_menimbang_bahwa:
    "permohonan Pemohon telah memenuhi syarat formil dan materiil",
  pspp21_pertimbangan_dengan_demikian:
    "permohonan Pemohon dapat dikabulkan",
  pspp21_perbawaslu_nomor: "9",
  pspp21_perbawaslu_tahun: "2022",
  pspp21_petitum: "perintah penghentian tahapan",
  pspp21_putusan_sebagian: "Menyatakan batal keputusan KPU/KPU Kab/Kota",
  pspp21_pleno_hari: "Kamis",
  pspp21_pleno_tanggal: "15",
  pspp21_pleno_bulan: "Januari",
  pspp21_pleno_tahun: "2026",
  pspp21_pleno_anggota_1: "Anggota Satu",
  pspp21_pleno_anggota_2: "Anggota Dua",
  pspp21_pleno_anggota_3: "Anggota Tiga",
  pspp21_baca_hari: "Kamis",
  pspp21_baca_tanggal: "15",
  pspp21_baca_bulan: "Januari",
  pspp21_baca_tahun: "2026",
  pspp21_majelis_1: "Majelis Satu",
  pspp21_majelis_2: "Majelis Dua",
  pspp21_majelis_3: "Majelis Tiga",
  pspp21_sekretaris: "Sekretaris Bawaslu",
  pspp21_majelis_pengganti: "Majelis Pengganti",
  pspp21_sekretaris_pengganti: "Sekretaris Pengganti",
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
const V_BERTINDAK = ["pspp21_partai"];
const V_ADVOKAT = [
  "pspp21_pemohon_kantor_hukum",
  "pspp21_pemohon_alamat_kantor",
  "pspp21_pemohon_sku_nomor",
  "pspp21_pemohon_sku_tanggal",
];
const V_OBJEK = [
  "pspp21_objek_nomor",
  "pspp21_objek_tentang",
  "pspp21_objek_tanggal",
];
const V_TERMOHON = ["pspp21_termohon_kedudukan"];
const V_PENERIMA = [
  "pspp21_termohon_kedudukan_kuasa",
  "pspp21_termohon_alamat_kuasa",
];
const V_PENGAJUAN = [
  "pspp21_permohonan_tanggal",
  "pspp21_register_tanggal",
  "register",
];
const V_DUDUK = ["register", "pspp21_register_tanggal"];
const V_KESIMPULAN = ["pspp21_tanggal_kesimpulan"];
const V_MEDIASI = ["pspp21_durasi_mediasi", "pspp21_tanggal_mediasi"];
const V_LANJUTAN = ["pspp21_pasal_perbawaslu", "pspp21_nomor_perbawaslu"];
const V_FAKTA = ["pspp21_uraian_fakta_relevan"];
const V_KETENTUAN = [
  "pspp21_ketentuan_hukum_dasar",
  "pspp21_pertimbangan_menimbang_bahwa",
  "pspp21_pertimbangan_dengan_demikian",
];
const V_MENGINGAT = ["pspp21_perbawaslu_nomor", "pspp21_perbawaslu_tahun"];
const V_PUTUSAN_3 = ["pspp21_petitum"];
const V_SEBAGIAN_2 = ["pspp21_putusan_sebagian"];
const V_PLENO = [
  "pspp21_pleno_hari",
  "pspp21_pleno_tanggal",
  "pspp21_pleno_bulan",
  "pspp21_pleno_tahun",
  "pspp21_pleno_anggota_1",
  "pspp21_pleno_anggota_2",
  "pspp21_pleno_anggota_3",
  "pspp21_baca_hari",
  "pspp21_baca_tanggal",
  "pspp21_baca_bulan",
];
const V_BACA_LANJUTAN = [
  "pspp21_baca_tahun",
  "pspp21_majelis_1",
  "pspp21_majelis_2",
  "pspp21_majelis_3",
  "pspp21_sekretaris",
];
const V_PLENO_PENGGANTI = [
  ...V_PLENO,
  ...V_BACA_LANJUTAN,
  "pspp21_majelis_pengganti",
  "pspp21_sekretaris_pengganti",
];

function tabelBukti(
  name: string,
  prefix: string,
  y: number,
  height: number,
): PdfmeField {
  return {
    name,
    type: "table",
    position: { x: 47.24, y },
    width: 138.18,
    height,
    content: JSON.stringify([
      [`${prefix}-1`, "", ""],
      [`${prefix}-2`, "", ""],
      [`${prefix}-3`, "", ""],
    ]),
    showHead: true,
    repeatHead: false,
    head: ["NO", "NAMA BUKTI", "KETERANGAN"],
    headWidthPercentages: [10.8, 38.27, 50.93],
    tableStyles: { borderColor: "#000000", borderWidth: 0.18 },
    headStyles: {
      fontName: PDFME_FONT_BOOKMAN,
      fontSize: 12,
      lineHeight: 1.2,
      alignment: "center",
      verticalAlignment: "middle",
      fontColor: "#000000",
      backgroundColor: "",
      borderColor: "#000000",
      borderWidth: { top: 0.18, right: 0.18, bottom: 0.18, left: 0.18 },
      padding: { top: 0.9, right: 1.5, bottom: 0.9, left: 1.5 },
    },
    bodyStyles: {
      fontName: PDFME_FONT_BOOKMAN,
      fontSize: 12,
      lineHeight: 1.2,
      alignment: "left",
      verticalAlignment: "middle",
      fontColor: "#000000",
      backgroundColor: "",
      borderColor: "#000000",
      borderWidth: { top: 0.18, right: 0.18, bottom: 0.18, left: 0.18 },
      padding: { top: 0.55, right: 1.5, bottom: 0.55, left: 1.5 },
      alternateBackgroundColor: "",
    },
    columnStyles: {
      alignment: { "0": "center", "1": "left", "2": "left" },
      verticalAlignment: { "0": "middle", "1": "middle", "2": "middle" },
    },
    required: false,
    readOnly: false,
  } as PdfmeField;
}

export const PSPP21_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomor = str(data.nomor) || str(data.pspp21_nomor_register);
    const register = str(data.pspp21_nomor_register) || nomor;
    const values: Record<string, unknown> = {
      ...data,
      nomor,
      register,
      pspp21_nomor_register: register,
    };
    return {
      nomor,
      s21_nomor: jsonVars(V_NOMOR, values),
      pspp21_pemohon_1: str(data.pspp21_pemohon_1),
      pspp21_pemohon_2: str(data.pspp21_pemohon_2),
      pspp21_pemohon_3: str(data.pspp21_pemohon_3),
      pspp21_pemohon_4: str(data.pspp21_pemohon_4),
      pspp21_pemohon_5: str(data.pspp21_pemohon_5),
      pspp21_pemohon_6: str(data.pspp21_pemohon_6),
      pspp21_pemohon_7: str(data.pspp21_pemohon_7),
      pspp21_pemohon_8: str(data.pspp21_pemohon_8),
      paragraf_bertindak: jsonVars(V_BERTINDAK, values),
      pspp21_pemohon_kuasa_list: numberedList(data.pspp21_pemohon_kuasa),
      paragraf_advokat: jsonVars(V_ADVOKAT, values),
      paragraf_objek: jsonVars(V_OBJEK, values),
      paragraf_termohon: jsonVars(V_TERMOHON, values),
      pspp21_termohon_kuasa_list: numberedList(data.pspp21_termohon_kuasa),
      paragraf_penerima_kuasa: jsonVars(V_PENERIMA, values),
      paragraf_pengajuan: jsonVars(V_PENGAJUAN, values),
      paragraf_duduk: jsonVars(V_DUDUK, values),
      pspp21_tabel_bukti_p: JSON.stringify(
        buktiRows("P", data.pspp21_bukti_p),
      ),
      pspp21_tabel_bukti_t: JSON.stringify(
        buktiRows("T", data.pspp21_bukti_t),
      ),
      pspp21_tabel_bukti_pt: JSON.stringify(
        buktiRows("PT", data.pspp21_bukti_pt),
      ),
      pspp21_saksi_pemohon: str(data.pspp21_saksi_pemohon),
      pspp21_ahli_pemohon: str(data.pspp21_ahli_pemohon),
      pspp21_saksi_termohon: str(data.pspp21_saksi_termohon),
      pspp21_ahli_termohon: str(data.pspp21_ahli_termohon),
      pspp21_saksi_terkait: str(data.pspp21_saksi_terkait),
      pspp21_ahli_terkait: str(data.pspp21_ahli_terkait),
      pspp21_lembaga_pemberi: str(data.pspp21_lembaga_pemberi),
      paragraf_kesimpulan: jsonVars(V_KESIMPULAN, values),
      paragraf_mediasi: jsonVars(V_MEDIASI, values),
      paragraf_lanjutan: jsonVars(V_LANJUTAN, values),
      paragraf_fakta: jsonVars(V_FAKTA, values),
      paragraf_ketentuan: jsonVars(V_KETENTUAN, values),
      paragraf_mengingat: jsonVars(V_MENGINGAT, values),
      paragraf_putusan_3: jsonVars(V_PUTUSAN_3, values),
      paragraf_putusan_sebagian_2: jsonVars(V_SEBAGIAN_2, values),
      paragraf_pleno: jsonVars(V_PLENO, values),
      paragraf_baca_lanjutan: jsonVars(V_BACA_LANJUTAN, values),
      paragraf_pleno_pengganti: jsonVars(V_PLENO_PENGGANTI, values),
      pspp21_nama_anggota_majelis_1: str(data.pspp21_nama_anggota_majelis_1),
      pspp21_nama_ketua_majelis: str(data.pspp21_nama_ketua_majelis),
      pspp21_nama_anggota_majelis_2: str(data.pspp21_nama_anggota_majelis_2),
      pspp21_sekretaris_ttd: str(data.pspp21_sekretaris_ttd),
    };
  },
  fields: [
    // Halaman 1
    [
      {
        name: "s21_garuda",
        type: "image",
        position: { x: 86.78, y: 25.38 },
        width: 34.4,
        height: 32.02,
        content: GARUDA_PANCASILA_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T(
        "s21_instansi_1",
        "BADAN PENGAWAS PEMILIHAN UMUM /",
        25.4,
        66.75,
        160.02,
        { align: "center" },
      ),
      T(
        "s21_instansi_2",
        "BADAN PENGAWAS PEMILIHAN UMUM KOTA PASURUAN",
        25.4,
        76.11,
        160.02,
        { align: "center" },
      ),
      T("s21_putusan", "PUTUSAN", 25.4, 94.77, 160.02, {
        align: "center",
      }),
      P({
        name: "s21_nomor",
        text: "Nomor Register: {nomor}",
        variables: V_NOMOR,
        x: 25.4,
        baseline: 102.34,
        width: 160.02,
        lines: 1,
        lineHeight: 1.2,
        align: "center",
      }),
      T(
        "s21_demi",
        "DEMI KEADILAN BERDASARKAN KETUHANAN YANG MAHA ESA",
        25.4,
        117.48,
        160.02,
        { align: "center" },
      ),
      S(
        "paragraf_pembuka",
        "Bawaslu Kota Pasuruan memeriksa dan memutus penyelesaian Sengketa Proses Pemilu, menjatuhkan putusan sebagai berikut:",
        X,
        126.84,
        W,
        2,
      ),
      S(
        "paragraf_menimbang",
        "Menimbang bahwa Bawaslu Kota Pasuruan telah mencatat dalam Buku Register Penyelesaian Sengketa Proses Pemilu, permohonan dari:",
        X,
        145.5,
        W,
        2,
      ),
      T("s21_id_1_label", "1. a. Nama", 31.79, 164.17, 50, {
        lineHeight: LH,
      }),
      T("s21_id_1_colon", ":", 88.94, 164.17, 2.5, { lineHeight: LH }),
      I("pspp21_pemohon_1", 92.0, 164.17, 92.0),
      ...identityRow(2, "b. Pekerjaan", 171.73),
      ...identityRow(3, "c. Kewarganegaraan", 179.3),
      ...identityRow(4, "d. Alamat", 186.87),
      T("s21_id_5_label", "2. a. Nama", 31.79, 194.43, 50, {
        lineHeight: LH,
      }),
      T("s21_id_5_colon", ":", 88.94, 194.43, 2.5, { lineHeight: LH }),
      I("pspp21_pemohon_5", 92.0, 194.43, 92.0),
      ...identityRow(6, "b. Pekerjaan", 202.0),
      ...identityRow(7, "c. Kewarganegaraan", 209.57),
      ...identityRow(8, "d. Alamat", 217.13),
      P({
        name: "paragraf_bertindak",
        text:
          "dalam hal ini bertindak untuk dan atas namanya sendiri/Partai Politik {pspp21_partai} sebagai Bakal Calon Peserta Pemilu/ Calon Peserta Pemilu/ Peserta Pemilu yang dirugikan secara langsung akibat dikeluarkannya keputusan KPU/KPU Provinsi/KPU Kabupaten/Kota dan memberikan kuasa kepada: (jika menggunakan Kuasa)",
        variables: V_BERTINDAK,
        x: 32.95,
        baseline: 228.23,
        width: 151.55,
        lines: 5,
      }),
    ],
    // Halaman 2
    [
      psppExpandText(
        "pspp21_pemohon_kuasa_list",
        "",
        32.95,
        baselineTop(29.28, 12, LH),
        151.9,
        H(3),
        { lineHeight: LH },
      ),
      P({
        name: "paragraf_advokat",
        text:
          "Advokat yang berkantor pada kantor hukum {pspp21_pemohon_kantor_hukum} beralamat di {pspp21_pemohon_alamat_kantor} Berdasarkan surat kuasa khusus Nomor {pspp21_pemohon_sku_nomor} tertanggal {pspp21_pemohon_sku_tanggal} untuk selanjutnya disebut sebagai Pemohon;",
        variables: V_ADVOKAT,
        x: 32.95,
        baseline: 51.98,
        width: 151.9,
        lines: 3,
      }),
      P({
        name: "paragraf_objek",
        text:
          "Dalam hal ini telah mengajukan permohonan Penyelesaian Sengketa Proses Pemilu atas keputusan KPU/KPU Provinsi/KPU Kabupaten/Kota berupa Berita Acara atau Surat Keputusan KPU/KPU Provinsi/KPU Kabupaten/Kota Nomor {pspp21_objek_nomor} tentang {pspp21_objek_tentang} Tanggal {pspp21_objek_tanggal};",
        variables: V_OBJEK,
        x: 32.95,
        baseline: 78.37,
        width: 151.9,
        lines: 5,
      }),
      T("s21_terhadap", "Terhadap", 25.4, 119.73, 160.02, {
        align: "center",
      }),
      P({
        name: "paragraf_termohon",
        text:
          "KPU/KPU Provinsi/KPU Kabupaten/Kota yang berkedudukan di {pspp21_termohon_kedudukan}, dalam hal ini memberikan kuasa kepada: (jika menggunakan Kuasa)",
        variables: V_TERMOHON,
        x: 32.95,
        baseline: 129.1,
        width: 151.9,
        lines: 3,
      }),
      psppExpandText(
        "pspp21_termohon_kuasa_list",
        "",
        32.95,
        baselineTop(155.49, 12, LH),
        151.9,
        H(3),
        { lineHeight: LH },
      ),
      P({
        name: "paragraf_penerima_kuasa",
        text:
          "Seluruhnya berkewarganegaraan Indonesia, semuanya adalah Advokat/Jaksa Pengacara Negara/sebutan lain selanjutnya disebut Penerima Kuasa, yang berkedudukan di {pspp21_termohon_kedudukan_kuasa} dengan alamat {pspp21_termohon_alamat_kuasa} baik sendiri-sendiri atau bersama-sama bertindak untuk dan atas nama Pemberi Kuasa, selanjutnya disebut sebagai Termohon;",
        variables: V_PENERIMA,
        x: 32.95,
        baseline: 181.87,
        width: 151.9,
        lines: 5,
      }),
      P({
        name: "paragraf_pengajuan",
        text:
          "Bahwa permohonan diajukan pada tanggal {pspp21_permohonan_tanggal} dan diterima oleh Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota serta dicatat dalam Buku Register Permohonan Penyelesaian Sengketa Proses Pemilu pada tanggal {pspp21_register_tanggal} dengan Nomor Register {register}",
        variables: V_PENGAJUAN,
        x: 32.95,
        baseline: 223.5,
        width: 151.9,
        lines: 4,
      }),
      S(
        "paragraf_telah",
        "Bahwa Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota telah:",
        32.95,
        257.3,
        151.9,
        2,
      ),
    ],
    // Halaman 3
    [
      T("s21_baca_1", "Membaca permohonan", 38.72, 29.28, 140),
      T("s21_baca_2", "Pemohon; Mendengar", 38.72, 36.85, 140),
      T("s21_baca_3", "keterangan Pemohon;", 38.72, 44.41, 140),
      T("s21_baca_4", "Membaca jawaban", 38.72, 51.98, 140),
      T("s21_baca_5", "Termohon; Mendengar", 38.72, 59.55, 140),
      T("s21_baca_6", "keterangan Termohon;", 38.72, 67.12, 140),
      T(
        "s21_baca_7",
        "Membaca permohonan Pihak Terkait",
        38.72,
        78.21,
        140,
      ),
      T(
        "s21_baca_8",
        "(jika ada); Mendengar tanggapan",
        38.72,
        85.83,
        140,
      ),
      T("s21_baca_9", "Pihak Terkait (jika ada);", 38.72, 93.45, 140),
      T(
        "s21_baca_10",
        "Mendengar keterangan Saksi-saksi",
        38.72,
        104.6,
        140,
      ),
      T("s21_baca_11", "dan Ahli dari Para Pihak;", 38.72, 112.22, 140),
      T(
        "s21_duduk_judul",
        "TENTANG DUDUK SENGKETA",
        25.4,
        132.73,
        160.02,
        { align: "center" },
      ),
      P({
        name: "paragraf_duduk",
        text:
          "Menimbang, bahwa Pemohon telah mengajukan permohonan penyelesaian Sengketa Proses Pemilu dengan Nomor Register {register} tanggal {pspp21_register_tanggal} dengan Permohonan sebagai berikut:",
        variables: V_DUDUK,
        x: X,
        baseline: 142.1,
        width: W,
        lines: 3,
      }),
      T("s21_a", "A. POKOK PERMOHONAN PEMOHON", 31.79, 168.33, 150),
      T("s21_b", "B. JAWABAN TERMOHON", 31.79, 175.9, 150),
      T(
        "s21_c",
        "C. PERMOHONAN PIHAK TERKAIT (jika ada)",
        31.79,
        183.46,
        150,
      ),
      T("s21_d", "D. BUKTI", 31.79, 191.03, 150),
      T(
        "s21_bukti_surat",
        "a. Bukti Surat atau Tulisan",
        37.94,
        196.87,
        145,
      ),
      S(
        "paragraf_bukti_p",
        "1. Menimbang, bahwa untuk menguatkan dalil-dalil, Pemohon telah mengajukan bukti berupa fotokopi surat dengan meterai cukup serta telah dileges dan diberi tanda P-1 sampai dengan P-3",
        44.29,
        202.71,
        142.5,
        3,
        { lineHeight: LH_TIGHT },
      ),
      tabelBukti("pspp21_tabel_bukti_p", "P", 219.99, 24.84),
      S(
        "paragraf_bukti_t_1",
        "2. Menimbang, bahwa untuk menguatkan dalil-dalil, Termohon telah mengajukan bukti berupa fotokopi surat",
        44.29,
        258.18,
        142.5,
        2,
        { lineHeight: LH_TIGHT },
      ),
    ],
    // Halaman 4
    [
      S(
        "paragraf_bukti_t_2",
        "dengan meterai cukup serta telah dileges serta diberi tanda T-1 sampai dengan T-3",
        50.64,
        29.28,
        136.2,
        2,
        { lineHeight: LH_TIGHT },
      ),
      tabelBukti("pspp21_tabel_bukti_t", "T", 41.13, 24.87),
      S(
        "paragraf_bukti_pt",
        "3. Menimbang, bahwa untuk menguatkan dalil-dalil, Pihak Terkait telah mengajukan bukti berupa fotokopi surat dengan meterai cukup serta telah dileges dan diberi tanda PT-1 sampai dengan PT-3",
        44.29,
        75.81,
        142.5,
        3,
        { lineHeight: LH_TIGHT },
      ),
      tabelBukti("pspp21_tabel_bukti_pt", "PT", 93.1, 24.83),
      T(
        "s21_keterangan_saksi",
        "b. Keterangan Saksi/Ahli",
        37.94,
        127.76,
        145,
      ),
      S(
        "paragraf_saksi_pemohon",
        "1. Menimbang, bahwa selain mengajukan bukti-bukti dokumen, Pemohon juga mengajukan saksi dan/atau ahli yang memberikan keterangan sebagai berikut:",
        44.29,
        133.6,
        142.5,
        3,
      ),
      T("s21_saksi_pemohon_a", "a. Saksi", 50.64, 156.3, 20),
      I("pspp21_saksi_pemohon", 72.0, 156.3, 115.0),
      T("s21_ahli_pemohon_b", "b. Ahli", 50.64, 163.87, 20),
      I("pspp21_ahli_pemohon", 72.0, 163.87, 115.0),
      S(
        "paragraf_saksi_termohon",
        "2. Menimbang, bahwa selain mengajukan bukti-bukti dokumen, Termohon juga mengajukan saksi dan/atau ahli yang memberikan keterangan sebagai berikut:",
        44.29,
        171.43,
        142.5,
        3,
      ),
      T("s21_saksi_termohon_a", "a. Saksi", 50.64, 194.13, 20),
      I("pspp21_saksi_termohon", 72.0, 194.13, 115.0),
      T("s21_ahli_termohon_b", "b. Ahli", 50.64, 201.7, 20),
      I("pspp21_ahli_termohon", 72.0, 201.7, 115.0),
      S(
        "paragraf_saksi_terkait",
        "3. Menimbang, bahwa selain mengajukan bukti-bukti dokumen, Pihak Terkait juga mengajukan saksi dan/atau ahli yang memberikan keterangan sebagai berikut:",
        44.29,
        209.27,
        142.5,
        4,
      ),
      T("s21_saksi_terkait_a", "a. Saksi", 50.64, 239.54, 20),
      I("pspp21_saksi_terkait", 72.0, 239.54, 115.0),
      T("s21_ahli_terkait_b", "b. Ahli", 50.64, 247.1, 20),
      I("pspp21_ahli_terkait", 72.0, 247.1, 115.0),
    ],
    // Halaman 5
    [
      T(
        "s21_lembaga_label",
        "c. Lembaga Pemberi Keterangan",
        37.94,
        40.38,
        72,
      ),
      I("pspp21_lembaga_pemberi", 112.0, 40.38, 75.0),
      S(
        "paragraf_lembaga",
        "Menimbang, bahwa selain memeriksa bukti, Bawaslu/Bawaslu Provinsi/Bawaslu Kab/Kota juga mendengar keterangan dari Lembaga Pemberi Keterangan sebagai berikut:",
        44.29,
        46.21,
        142.5,
        3,
      ),
      T(
        "s21_kesimpulan_judul",
        "E. KESIMPULAN PEMOHON, TERMOHON DAN PIHAK TERKAIT",
        31.79,
        74.91,
        152,
      ),
      P({
        name: "paragraf_kesimpulan",
        text:
          "Menimbang, bahwa setelah tahap pembuktian selesai, para pihak diberikan kesempatan untuk mengajukan kesimpulannya, pihak Pemohon dan Termohon, serta Pihak Terkait mengajukan kesimpulan dalam proses penyelesaian sengketa Pemilu masing-masing pada tanggal {pspp21_tanggal_kesimpulan}",
        variables: V_KESIMPULAN,
        x: 38.14,
        baseline: 80.75,
        width: 148.0,
        lines: 5,
      }),
      T(
        "s21_pertimbangan_judul",
        "F. PERTIMBANGAN HUKUM",
        31.79,
        118.85,
        152,
      ),
      T(
        "s21_ph_1",
        "1. TENGGAT WAKTU PENGAJUAN PERMOHONAN",
        38.14,
        126.42,
        148,
      ),
      T("s21_ph_2", "2. OBJEK SENGKETA", 38.14, 133.99, 148),
      T(
        "s21_ph_3",
        "3. KEDUDUKAN HUKUM (LEGAL STANDING) PEMOHON",
        38.14,
        139.82,
        148,
      ),
      T(
        "s21_ph_4",
        "4. KEDUDUKAN HUKUM (LEGAL STANDING) TERMOHON",
        38.14,
        145.66,
        148,
      ),
      S(
        "s21_ph_5",
        "5. KEDUDUKAN HUKUM (LEGAL STANDING) PIHAK TERKAIT (jika ada)",
        38.14,
        151.5,
        148,
        2,
        { lineHeight: LH_TIGHT },
      ),
      T(
        "s21_ph_6a",
        "6. KEWENANGAN BAWASLU/BAWASLU PROVINSI",
        38.14,
        163.18,
        148,
      ),
      T(
        "s21_ph_6b",
        "/BAWASLU KABUPATEN/KOTA",
        44.49,
        169.02,
        140,
      ),
      T(
        "s21_pendapat_judul",
        "G. PENDAPAT HUKUM MAJELIS",
        31.79,
        174.85,
        152,
      ),
      S(
        "paragraf_pendapat",
        "Menimbang, bahwa setelah Majelis Adjudikasi memeriksa dengan seksama Permohonan Pemohon dan Pihak Terkait (jika ada) serta jawaban Termohon, Majelis akan mempertimbangkan hal-hal yang telah dinyatakan para pihak dalam pokok-pokok permohonan dan jawaban serta dalil dan bukti yang diajukan sebagai berikut:",
        37.94,
        184.22,
        147.0,
        5,
      ),
      P({
        name: "paragraf_mediasi",
        text:
          "Menimbang bahwa sebelum Majelis Adjudikasi menyampaikan pendapat hukum, terlebih dahulu perlu disampaikan bahwa Majelis Adjudikasi telah melaksanakan Mediasi yang dilaksanakan selama {pspp21_durasi_mediasi} hari yakni pada Tanggal {pspp21_tanggal_mediasi} yang menghasilkan ketidaksepakatan mediasi sehingga harus dilanjutkan dengan proses Adjudikasi berdasarkan ketentuan Pasal 468 ayat (4) Undang-Undang 7 Tahun",
        variables: V_MEDIASI,
        x: 37.94,
        baseline: 225.58,
        width: 147.0,
        lines: 6,
      }),
    ],
    // Halaman 6
    [
      P({
        name: "paragraf_lanjutan",
        text:
          "2017 tentang Pemilihan Umum yang menyatakan bahwa dalam hal tidak tercapai kesepakatan antara pihak yang bersengketa Bawaslu, Bawaslu Provinsi, Bawaslu Kabupaten/Kota menyelesaikan Sengketa Proses Pemilu melalui adjudikasi dan berdasarkan ketentuan Pasal {pspp21_pasal_perbawaslu} Peraturan Badan Pengawas Pemilihan Umum Nomor {pspp21_nomor_perbawaslu} Tahun 2022 tentang Tata Cara Penyelesaian Sengketa Proses Pemilu.",
        variables: V_LANJUTAN,
        x: 37.94,
        baseline: 29.28,
        width: 147.0,
        lines: 7,
      }),
      P({
        name: "paragraf_fakta",
        text: "Menimbang bahwa {pspp21_uraian_fakta_relevan}",
        variables: V_FAKTA,
        x: 37.94,
        baseline: 75.0,
        width: 147.0,
        lines: 2,
      }),
      P({
        name: "paragraf_ketentuan",
        text:
          "Menimbang berdasarkan ketentuan {pspp21_ketentuan_hukum_dasar} Menimbang bahwa {pspp21_pertimbangan_menimbang_bahwa} dengan demikian {pspp21_pertimbangan_dengan_demikian}",
        variables: V_KETENTUAN,
        x: 37.94,
        baseline: 93.77,
        width: 147.0,
        lines: 6,
      }),
      T("s21_h_judul", "H. KESIMPULAN", 31.79, 143.02, 152),
      S(
        "paragraf_kesimpulan_h",
        "Menimbang bahwa berdasarkan pertimbangan hukum dan pendapat hukum sebagaimana diuraikan di atas, maka Majelis Adjudikasi menilai dan berkesimpulan sebagai berikut:",
        38.14,
        148.85,
        148.0,
        3,
      ),
      S(
        "s21_kesimpulan_1",
        "1. Tenggat waktu pengajuan permohonan sesuai dengan ketentuan peraturan perundang-undangan;",
        38.14,
        171.71,
        148.0,
        2,
      ),
      S(
        "s21_kesimpulan_2",
        "2. Surat Keputusan atau Berita Acara yang diajukan dalam permohonan merupakan objek Sengketa Proses Pemilu;",
        38.14,
        186.85,
        148.0,
        3,
      ),
      S(
        "s21_kesimpulan_3",
        "3. Pemohon dan Pihak Terkait (jika ada) memiliki kedudukan hukum (legal standing) dalam mengajukan permohonan penyelesaian Sengketa Proses Pemilu;",
        38.14,
        209.71,
        148.0,
        3,
      ),
      S(
        "s21_kesimpulan_4",
        "4. Majelis Adjudikasi berwenang memeriksa dan memutus permohonan Pemohon;",
        38.14,
        232.57,
        148.0,
        2,
      ),
      S(
        "s21_kesimpulan_5",
        "5. Permohonan Pemohon:",
        38.14,
        248.18,
        148.0,
        1,
      ),
    ],
    // Halaman 7
    [
      T(
        "s21_kesimpulan_6a",
        "6. - memiliki alasan hukum yang cukup untuk dikabulkan",
        38.14,
        29.44,
        148,
      ),
      T("s21_kesimpulan_6b", "seluruhnya;", 44.49, 35.28, 140),
      T("s21_kesimpulan_6c", "atau", 44.49, 46.95, 140),
      T(
        "s21_kesimpulan_6d",
        "- memiliki alasan hukum yang cukup untuk dikabulkan",
        44.49,
        55.07,
        140,
      ),
      T("s21_kesimpulan_6e", "sebagian;", 44.49, 60.91, 140),
      T("s21_kesimpulan_6f", "atau", 44.49, 66.75, 140),
      T(
        "s21_kesimpulan_6g",
        "- tidak memiliki alasan hukum yang cukup untuk dikabulkan.",
        44.49,
        74.86,
        140,
      ),
      P({
        name: "paragraf_mengingat",
        text:
          "Mengingat, Undang-Undang Nomor 7 Tahun 2017 tentang Pemilihan Umum juncto Peraturan Bawaslu Nomor {pspp21_perbawaslu_nomor} Tahun {pspp21_perbawaslu_tahun} tentang Tata Cara Penyelesaian Sengketa Proses Pemilu;",
        variables: V_MENGINGAT,
        x: 37.94,
        baseline: 84.24,
        width: 147.0,
        lines: 3,
      }),
      T("s21_memutuskan", "MEMUTUSKAN", 25.4, 110.47, 160.02, {
        align: "center",
      }),
      T(
        "s21_menolak",
        "Menolak Permohonan Pemohon untuk seluruhnya;",
        25.4,
        119.84,
        160.02,
        { align: "center" },
      ),
      T("s21_atau_1", "Atau", 25.4, 129.2, 160.02, {
        align: "center",
      }),
      S(
        "s21_putusan_1",
        "1. Mengabulkan Permohonan Pemohon untuk seluruhnya;",
        31.79,
        138.57,
        153.0,
        1,
        { lineHeight: LH_TIGHT },
      ),
      S(
        "s21_putusan_2",
        "2. Menyatakan batal keputusan KPU/KPU Provinsi/KPU Kab/Kota;",
        31.79,
        144.41,
        153.0,
        2,
        { lineHeight: LH_TIGHT },
      ),
      P({
        name: "paragraf_putusan_3",
        text:
          "3. Memerintahkan Termohon untuk menerbitkan keputusan yang memuat {pspp21_petitum}",
        variables: V_PUTUSAN_3,
        x: 31.79,
        baseline: 156.09,
        width: 153.0,
        lines: 2,
        lineHeight: LH_TIGHT,
        align: "left",
      }),
      S(
        "s21_putusan_4",
        "4. Memerintahkan Termohon untuk menindaklanjuti putusan ini paling lama 3 (tiga) hari kerja terhitung sejak putusan ini dibacakan.",
        31.79,
        167.76,
        153.0,
        2,
        { lineHeight: LH_TIGHT },
      ),
      T("s21_atau_2", "Atau", 25.4, 188.74, 160.02, {
        align: "center",
      }),
      S(
        "s21_sebagian_1",
        "1. Mengabulkan Permohonan Pemohon untuk sebagian;",
        31.79,
        194.57,
        153.0,
        1,
        { lineHeight: LH_TIGHT },
      ),
      P({
        name: "paragraf_putusan_sebagian_2",
        text: "2. {pspp21_putusan_sebagian}",
        variables: V_SEBAGIAN_2,
        x: 31.79,
        baseline: 200.41,
        width: 153.0,
        lines: 1,
        lineHeight: LH_TIGHT,
        align: "left",
      }),
      S(
        "s21_sebagian_3",
        "3. Memerintahkan Termohon untuk menindaklanjuti putusan ini paling lama 3 (tiga) hari kerja terhitung sejak putusan ini dibacakan.",
        31.79,
        206.25,
        153.0,
        2,
        { lineHeight: LH_TIGHT },
      ),
      P({
        name: "paragraf_pleno",
        text:
          "Demikian diputuskan di dalam rapat pleno Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota pada hari {pspp21_pleno_hari} tanggal {pspp21_pleno_tanggal} bulan {pspp21_pleno_bulan} tahun {pspp21_pleno_tahun} yang dihadiri oleh 1) {pspp21_pleno_anggota_1}, 2) {pspp21_pleno_anggota_2}, 3) {pspp21_pleno_anggota_3} masing-masing sebagai Anggota Bawaslu/Bawaslu Provinsi atau Bawaslu Kabupaten/Kota dan dibacakan di hadapan para pihak serta terbuka untuk umum pada hari {pspp21_baca_hari} tanggal {pspp21_baca_tanggal} bulan {pspp21_baca_bulan}",
        variables: V_PLENO,
        x: 30.44,
        baseline: 228.95,
        width: 154.1,
        lines: 6,
      }),
    ],
    // Halaman 8
    [
      P({
        name: "paragraf_baca_lanjutan",
        text:
          "tahun {pspp21_baca_tahun} oleh 1) {pspp21_majelis_1}, 2) {pspp21_majelis_2}, 3) {pspp21_majelis_3} masing-masing sebagai majelis adjudikasi Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan dibantu oleh {pspp21_sekretaris} sebagai sekretaris",
        variables: V_BACA_LANJUTAN,
        x: 30.44,
        baseline: 29.28,
        width: 154.1,
        lines: 4,
      }),
      T("s21_atau_3", "Atau", 25.4, 59.55, 160.02, {
        align: "center",
      }),
      T(
        "s21_pengganti_label",
        "Jika terdapat majelis adjudikasi pengganti",
        30.44,
        70.64,
        154.1,
        { italic: true },
      ),
      P({
        name: "paragraf_pleno_pengganti",
        text:
          "Demikian diputuskan di dalam rapat pleno Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota pada hari {pspp21_pleno_hari} tanggal {pspp21_pleno_tanggal} bulan {pspp21_pleno_bulan} tahun {pspp21_pleno_tahun} yang dihadiri oleh 1) {pspp21_pleno_anggota_1}, 2) {pspp21_pleno_anggota_2}, 3) {pspp21_pleno_anggota_3} masing-masing sebagai Anggota Bawaslu/Bawaslu Provinsi atau Bawaslu Kabupaten/Kota dan dibacakan di hadapan para pihak serta terbuka untuk umum pada hari {pspp21_baca_hari} tanggal {pspp21_baca_tanggal} bulan {pspp21_baca_bulan} tahun {pspp21_baca_tahun} oleh 1) {pspp21_majelis_1}, 2) {pspp21_majelis_2}, 3) {pspp21_majelis_3} masing-masing sebagai majelis adjudikasi Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan {pspp21_majelis_pengganti} sebagai majelis adjudikasi pengganti serta dibantu oleh {pspp21_sekretaris_pengganti} sebagai sekretaris.",
        variables: V_PLENO_PENGGANTI,
        x: 30.44,
        baseline: 80.01,
        width: 154.1,
        lines: 10,
      }),
      T(
        "s21_majelis",
        "Majelis Adjudikasi",
        25.4,
        168.57,
        160.02,
        { align: "center" },
      ),
      T(
        "s21_bawaslu",
        "Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota,",
        25.4,
        177.94,
        160.02,
        { align: "center" },
      ),
      T("s21_anggota_kiri", "Anggota Majelis", 25.44, 195.99, 58),
      T("s21_anggota_tengah", "Anggota Majelis", 76.24, 195.99, 58),
      T("s21_anggota_kanan", "Anggota Majelis", 127.04, 195.99, 58),
      I("pspp21_nama_anggota_majelis_1", 25.44, 211.7, 58, {
        align: "center",
      }),
      I("pspp21_nama_ketua_majelis", 76.24, 211.7, 58, {
        align: "center",
      }),
      I("pspp21_nama_anggota_majelis_2", 127.04, 211.7, 58, {
        align: "center",
      }),
      T("s21_ttd_kiri", "(nama dan ttd)", 25.44, 219.96, 58),
      T("s21_ttd_tengah", "(nama dan ttd)", 76.24, 219.96, 58),
      T("s21_ttd_kanan", "(nama dan ttd)", 127.04, 219.96, 58),
      T("s21_sekretaris", "Sekretaris", 25.44, 255.62, 100),
    ],
    // Halaman 9
    [
      I("pspp21_sekretaris_ttd", 25.44, 36.34, 100.0),
      T(
        "s21_sekretaris_ttd_note",
        "(nama jelas, NIP dan tanda tangan)",
        25.44,
        44.94,
        145,
      ),
    ],
    // Halaman 10 (kosong, mengikuti PDF resmi)
    [],
  ],
};
