import type { PdfmeDocumentTemplate } from "./types";
import { blankPaper, textField, type PdfmeField } from "../layout";
import { PDFME_FONT_SERIF } from "../fonts";

const PSPP1_WIDTH = 210;
const PSPP1_HEIGHT = 297;
/** [atas, kanan, bawah, kiri] dalam milimeter. */
const PSPP1_PADDING: [number, number, number, number] = [18, 18, 18, 18];

/** Font naskah resmi memakai serif (Liberation Serif / Times). */
const FONT_SIZE = 12;
const LINE_HEIGHT = 1.2;
/** Selisih box field terhadap tepi atas huruf hasil ukur blangko. */
const ROW_OFFSET = 0.55;
const ROW_HEIGHT = 5.6;

function str(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

/** Titik-titik isian bawaan bila kolom kosong, seperti blangko resmi. */
const DOTS = ".....";

function rowY(glyphTop: number) {
  return glyphTop - ROW_OFFSET;
}

function serifText(
  name: string,
  content: string,
  x: number,
  y: number,
  width: number,
  height: number,
  options: {
    align?: "left" | "center" | "right" | "justify";
    valign?: "top" | "middle" | "bottom";
    lineHeight?: number;
    overflow?: "visible" | "expand";
    fontSize?: number;
  } = {},
): PdfmeField {
  return textField(name, content, x, y, width, height, {
    serif: true,
    fontSize: options.fontSize ?? FONT_SIZE,
    align: options.align ?? "left",
    lineHeight: options.lineHeight ?? LINE_HEIGHT,
    ...(options.valign ? { valign: options.valign } : {}),
    ...(options.overflow ? { overflow: options.overflow } : {}),
  });
}

/** Baris label/isian satu baris (tanpa garis bawah, mengikuti blangko PSPP). */
function lineField(
  name: string,
  content: string,
  x: number,
  glyphTop: number,
  width: number,
  options: {
    align?: "left" | "center" | "right";
    fontSize?: number;
  } = {},
): PdfmeField {
  return serifText(
    name,
    content,
    x,
    rowY(glyphTop),
    width,
    ROW_HEIGHT,
    { align: options.align, fontSize: options.fontSize },
  );
}

function inputField(
  name: string,
  x: number,
  glyphTop: number,
  width: number,
): PdfmeField {
  return lineField(name, " ", x, glyphTop, width);
}

/** Paragraf multiVariableText agar isian panjang mendorong baris berikutnya. */
function paragraphField(
  name: string,
  text: string,
  variables: string[],
  sample: Record<string, string>,
  x: number,
  glyphTop: number,
  width: number,
  lines: number,
): PdfmeField {
  return {
    name,
    type: "multiVariableText",
    text,
    variables,
    content: JSON.stringify(sample),
    position: { x, y: glyphTop - 0.9 },
    width,
    height: lines * FONT_SIZE * 0.3528 * LINE_HEIGHT + 1,
    fontSize: FONT_SIZE,
    fontName: PDFME_FONT_SERIF,
    fontColor: "#000000",
    alignment: "justify",
    verticalAlignment: "top",
    lineHeight: LINE_HEIGHT,
    overflow: "expand",
    required: false,
    readOnly: false,
  } as PdfmeField;
}

/** Satu baris identitas: nomor/huruf, label, titik dua, dan isian. */
function identityRow({
  key,
  letter,
  label,
  glyphTop,
  letterX = 50.9,
  labelX = 56.0,
  colonX = 101.9,
  inputX = 105.0,
  inputWidth = 77.6,
  height = ROW_HEIGHT,
}: {
  key: string;
  letter: string;
  label: string;
  glyphTop: number;
  letterX?: number;
  labelX?: number;
  colonX?: number;
  inputX?: number;
  inputWidth?: number;
  height?: number;
}): PdfmeField[] {
  const y = rowY(glyphTop);
  const labelStart = labelX ?? 56.0;
  return [
    serifText(`letter_${key}`, letter, letterX, y, 5, height),
    serifText(`label_${key}`, label, labelStart, y, colonX - labelStart - 1.5, height),
    serifText(`colon_${key}`, ":", colonX, y, 2.5, height),
    serifText(key, " ", inputX, y, inputWidth, height),
  ];
}

/* ------------------------------------------------------------------ */
/* Halaman 1                                                          */
/* ------------------------------------------------------------------ */

const ROMAN_HEADING = "IDENTITAS PEMOHON DAN TERMOHON";

const ID_1_ROWS: Array<{ key: string; label: string; glyphTop: number }> = [
  { key: "pspp1_id_1", label: "Nama Pekerjaan", glyphTop: 110.6 },
  { key: "pspp1_id_2", label: "Kewarganegaraan", glyphTop: 115.8 },
  { key: "pspp1_id_3", label: "Alamat", glyphTop: 120.9 },
  { key: "pspp1_id_4", label: "Nomor Telepen/HP", glyphTop: 126.0 },
  { key: "pspp1_id_5", label: "Alamat e-mail", glyphTop: 131.2 },
];

const ID_2_ROWS: Array<{ key: string; label: string; glyphTop: number }> = [
  { key: "pspp1_id_6", label: "Nama Pekerjaan", glyphTop: 136.3 },
  { key: "pspp1_id_7", label: "Kewarganegaraan", glyphTop: 141.5 },
  { key: "pspp1_id_8", label: "Alamat", glyphTop: 146.6 },
  { key: "pspp1_id_9", label: "Nomor Telepon/HP", glyphTop: 151.8 },
  { key: "pspp1_id_10", label: "Alamat e-mail", glyphTop: 157.0 },
];

const LETTERS = ["a.", "b.", "c.", "d.", "e."];

const BERTINDAK_TEXT =
  "Dalam hal ini bertindak untuk dan atas namanya sendiri/Partai\n" +
  "Politik {pspp1_partai} sebagai Bakal Calon Peserta Pemilu/ Calon Peserta\n" +
  "Pemilu/ Peserta Pemilu****) yang dirugikan secara langsung\n" +
  "akibat dikeluarkannya Keputusan KPU Kota Pasuruan dalam hal\n" +
  "ini berdasarkan Surat Kuasa Khusus Nomor {pspp1_surat_kuasa_nomor} tanggal {pspp1_surat_kuasa_tanggal}\n" +
  "memberikan Kuasa kepada :";

const ADVOKAT_TEXT =
  "Semuanya adalah Advokat sebagai Penerima Kuasa, yang\n" +
  "berkedudukan di {pspp1_advokat_kedudukan} dengan alamat {pspp1_advokat_alamat}, nomor\n" +
  "telepon/HP {pspp1_advokat_telp}, nomor {pspp1_advokat_nomor}, alamat\n" +
  "email {pspp1_advokat_email} baik sendiri-sendiri atau bersama-sama bertindak untuk\n" +
  "dan atas nama Pemberi Kuasa selanjutnya disebut  PEMOHON.";

const MENGAJUKAN_TEXT =
  "Dalam hal ini mengajukan Permohonan penyelesaian Sengketa\n" +
  "Proses Pemilu terkait Keputusan KPU Kota Pasuruan berupa\n" +
  "Surat Keputusan/Berita Acara Nomor {pspp1_objek_nomor} Tahun {pspp1_objek_tahun} tentang {pspp1_objek_tentang}\n" +
  "tanggal {pspp1_objek_tanggal}";

const PAGE_1: PdfmeField[] = [
  // Judul & sub judul
  lineField(
    "judul",
    "DAFTAR FORMULIR DALAM PENYELESAIAN SENGKETA PROSE PEMILU",
    28.1,
    26.5,
    153.5,
    { align: "center" },
  ),
  lineField(
    "sub_judul",
    "PERMOHONAN PENYELESAIAN SENGKETA PROSES PEMILU",
    37.6,
    49.8,
    135,
  ),

  // Nomor, Lampiran, Perihal
  lineField("label_nomor", "Nomor", 37.6, 59.7, 20),
  lineField("colon_nomor", ":", 63.1, 59.7, 2.5),
  inputField("nomor", 66.0, 59.7, 88),
  lineField("label_lampiran", "Lampiran", 37.6, 65.0, 20),
  lineField("colon_lampiran", ":", 63.1, 65.0, 2.5),
  inputField("lampiran", 66.0, 65.0, 76),
  lineField("label_perihal", "Perihal", 37.6, 69.8, 20),
  lineField("colon_perihal", ":", 63.1, 69.8, 2.5),
  lineField(
    "perihal_1",
    "Permohonan Penyelesaian Sengketa Proses Pemilu",
    66.0,
    69.8,
    117,
  ),
  lineField(
    "perihal_2",
    "terkait Keputusan KPU Kota Pasuruan",
    66.0,
    74.9,
    117,
  ),

  // Alamat tujuan
  lineField("kepada", "Kepada", 37.6, 85.2, 60),
  lineField("yth", "Yth. Ketua Bawaslu Kota Pasuruan", 37.6, 90.3, 120),
  lineField("di", "Di Pasuruan", 37.6, 95.4, 60),

  // I. Identitas Pemohon dan Termohon
  lineField("roman_1", "I.", 31.8, 105.7, 6),
  lineField("roman_1_title", ROMAN_HEADING, 44.5, 105.7, 140),

  lineField("num_id_1", "1.", 45.2, 110.6, 5),
  ...ID_1_ROWS.flatMap((row, index) =>
    identityRow({ ...row, letter: LETTERS[index] }),
  ),

  lineField("num_id_2", "2.", 44.7, 136.3, 5),
  ...ID_2_ROWS.flatMap((row, index) =>
    identityRow({ ...row, letter: LETTERS[index] }),
  ),

  // Paragraf bertindak
  paragraphField(
    "para_bertindak",
    BERTINDAK_TEXT,
    [
      "pspp1_partai",
      "pspp1_surat_kuasa_nomor",
      "pspp1_surat_kuasa_tanggal",
    ],
    {
      pspp1_partai: "Partai Contoh",
      pspp1_surat_kuasa_nomor: "01/SK/2026",
      pspp1_surat_kuasa_tanggal: "10 Januari 2026",
    },
    45.5,
    162.4,
    137.6,
    6,
  ),

  // Daftar penerima kuasa
  lineField("kuasa_num_1", "1.", 46.0, 193.9, 5),
  inputField("pspp1_kuasa_1", 52.1, 193.9, 100),
  lineField("kuasa_num_2", "2.", 46.0, 199.0, 5),
  inputField("pspp1_kuasa_2", 52.1, 199.0, 100),
  lineField("kuasa_num_3", "3.", 46.0, 204.0, 5),
  lineField("kuasa_dst", "dst", 52.1, 204.0, 20),

  // Paragraf advokat
  paragraphField(
    "para_advokat",
    ADVOKAT_TEXT,
    [
      "pspp1_advokat_kedudukan",
      "pspp1_advokat_alamat",
      "pspp1_advokat_telp",
      "pspp1_advokat_nomor",
      "pspp1_advokat_email",
    ],
    {
      pspp1_advokat_kedudukan: "Kota Pasuruan",
      pspp1_advokat_alamat: "Jl. Advokat No. 7",
      pspp1_advokat_telp: "0812-0000-3333",
      pspp1_advokat_nomor: "01/ADV/2026",
      pspp1_advokat_email: "advokat@example.com",
    },
    45.5,
    209.1,
    137.6,
    5,
  ),

  // Paragraf objek permohonan
  paragraphField(
    "para_mengajukan",
    MENGAJUKAN_TEXT,
    [
      "pspp1_objek_nomor",
      "pspp1_objek_tahun",
      "pspp1_objek_tentang",
      "pspp1_objek_tanggal",
    ],
    {
      pspp1_objek_nomor: "123/KPU/2026",
      pspp1_objek_tahun: "2026",
      pspp1_objek_tentang: "Keputusan penetapan peserta Pemilu",
      pspp1_objek_tanggal: "5 Januari 2026",
    },
    45.5,
    239.4,
    137.6,
    4,
  ),
];

/* ------------------------------------------------------------------ */
/* Halaman 2                                                          */
/* ------------------------------------------------------------------ */

const TERMOHON_TEXT =
  "KPU Kota Pasuruan yang berkedudukan di {pspp1_termohon_kedudukan} dengan\n" +
  "alamat {pspp1_termohon_alamat} nomor telepon {pspp1_termohon_telp} selanjutnya disebut  TERMOHON.";

const DEMIKIAN_TEXT =
  "Demikianlah permohonan Pemohon disampaikan, dengan harapan\n" +
  "Majelis Adjudikasi  dapat  segera  memeriksa  dan  memutus\n" +
  "permohonan  ini  dengan seadil-adilnya.";

const ROMAN_LIST: Array<{ num: string; title: string; glyphTop: number }> = [
  { num: "II.", title: "KEWENANGAN        BAWASLU KOTA PASURUAN", glyphTop: 62.4 },
  { num: "III.", title: "KEDUDUKAN HUKUM PEMOHON", glyphTop: 67.5 },
  { num: "IV.", title: "KEDUDUKAN HUKUM TERMOHON", glyphTop: 72.7 },
  { num: "V.", title: "TENGGAT WAKTU PENGAJUAN PERMOHONAN", glyphTop: 77.8 },
  { num: "VI.", title: "POKOK PERMOHONAN", glyphTop: 82.9 },
  { num: "VII.", title: "ALASAN PERMOHONAN", glyphTop: 88.1 },
  {
    num: "VIII.",
    title: "PETITUM (hal-hal yang dimohonkan Pemohon)",
    glyphTop: 93.0,
  },
];

const PAGE_2: PdfmeField[] = [
  lineField("terhadap", "Terhadap", 45.4, 31.5, 60),

  paragraphField(
    "para_termohon",
    TERMOHON_TEXT,
    [
      "pspp1_termohon_kedudukan",
      "pspp1_termohon_alamat",
      "pspp1_termohon_telp",
    ],
    {
      pspp1_termohon_kedudukan: "Kota Pasuruan",
      pspp1_termohon_alamat: "Jl. Termohon No. 2, Kota Pasuruan",
      pspp1_termohon_telp: "0812-0000-2222",
    },
    45.5,
    41.7,
    137.6,
    2,
  ),

  ...ROMAN_LIST.flatMap((item) => [
    lineField(`roman_${item.num.replace(".", "")}`, item.num, 28.8, item.glyphTop, 11),
    lineField(
      `roman_title_${item.num.replace(".", "")}`,
      item.title,
      44.5,
      item.glyphTop,
      145,
    ),
  ]),

  textField("demikian", DEMIKIAN_TEXT, 30.6, 102.4, 152.5, 18, {
    serif: true,
    fontSize: FONT_SIZE,
    align: "justify",
    valign: "top",
    lineHeight: LINE_HEIGHT,
  }),

  lineField(
    "kota_tanggal",
    "Pasuruan ,....., 20** )",
    100,
    128.2,
    81,
    { align: "right" },
  ),

  lineField("hormat_kami", "Hormat kami,", 43.2, 138.3, 60),
  lineField(
    "hormat_pemohon",
    "PEMOHON /KUASA HUKUM PEMOHON",
    43.0,
    143.5,
    116,
  ),

  // Kolom tanda tangan pemohon
  lineField("ttd_pemohon", "PEMOHON", 63.6, 153.7, 40),
  lineField("ttd_pemohon_nama", "Nama", 63.6, 158.7, 40),
  {
    name: "kotak_meterai",
    type: "rectangle",
    position: { x: 60.8, y: 162.8 },
    width: 34,
    height: 16.3,
    color: "",
    borderColor: "#000000",
    borderWidth: 0.35,
  } as PdfmeField,
  lineField("meterai_teks", "Meterai 10.000", 64.4, 171.8, 27, {
    fontSize: 10,
  }),
  lineField("ttd_pemohon_label", "( tanda tangan )", 63.8, 181.6, 50),

  // Kolom tanda tangan kuasa hukum
  lineField("ttd_kuasa", "KUASA HUKUM", 127.1, 153.7, 45),
  lineField("ttd_kuasa_nama", "Nama", 127.1, 158.7, 45),
  lineField("ttd_kuasa_label", "( tanda tangan )", 127.3, 181.6, 50),
];

/**
 * PSPP 1 — Permohonan Penyelesaian Sengketa Proses Pemilu.
 *
 * Dibangun ulang di atas dua halaman kosong A4 210 x 297 mm mengikuti
 * blangko resmi PSPP 1. Isian titik-titik dan paragraf panjang memakai
 * field pdfme; paragraf panjang memakai multiVariableText dengan
 * overflow `expand` supaya isian yang panjang mendorong baris di bawahnya.
 */
export const PSPP1_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPaper(PSPP1_WIDTH, PSPP1_HEIGHT, PSPP1_PADDING),
  mapInput: (data) => {
    const value = (key: string) => str(data[key]) || DOTS;
    // Tanda bintang keterangan menempel pada nilai selama masih kosong.
    const partai = str(data.pspp1_partai) || `${DOTS}***)`;
    const kuasaNomor = str(data.pspp1_surat_kuasa_nomor) || DOTS;
    const kuasaTanggal =
      str(data.pspp1_surat_kuasa_tanggal) || `${DOTS}*****)`;
    const advokatKedudukan = str(data.pspp1_advokat_kedudukan) || DOTS;
    const advokatAlamat = str(data.pspp1_advokat_alamat) || DOTS;
    const advokatTelp = str(data.pspp1_advokat_telp) || DOTS;
    const advokatNomor = str(data.pspp1_advokat_nomor) || DOTS;
    const advokatEmail = str(data.pspp1_advokat_email) || DOTS;
    const objekNomor = str(data.pspp1_objek_nomor) || DOTS;
    const objekTahun = str(data.pspp1_objek_tahun) || DOTS;
    const objekTentang = str(data.pspp1_objek_tentang) || DOTS;
    const objekTanggal = str(data.pspp1_objek_tanggal) || DOTS;
    const termohonKedudukan = str(data.pspp1_termohon_kedudukan) || DOTS;
    const termohonAlamat = str(data.pspp1_termohon_alamat) || DOTS;
    const termohonTelp = str(data.pspp1_termohon_telp) || DOTS;

    const nomor = str(data.nomor);
    const lampiran = str(data.lampiran);
    // Boleh diisi lengkap ("Pasuruan, 14 Januari 2026") seperti sampel.
    const kotaTanggal =
      str(data.pspp1_kota_tanggal) || "Pasuruan ,....., 20** )";

    return {
      ...data,
      // Tanda *) pada nomor hanya dicetak selama nomor masih kosong;
      // keterangannya tampil di panel kiri Input Laporan.
      nomor: nomor || `${DOTS} *)`,
      lampiran: lampiran ? `${lampiran} dokumen` : `${DOTS} dokumen`,
      pspp1_id_1: value("pspp1_id_1"),
      pspp1_id_2: value("pspp1_id_2"),
      pspp1_id_3: value("pspp1_id_3"),
      pspp1_id_4: value("pspp1_id_4"),
      pspp1_id_5: value("pspp1_id_5"),
      pspp1_id_6: value("pspp1_id_6"),
      pspp1_id_7: value("pspp1_id_7"),
      pspp1_id_8: value("pspp1_id_8"),
      pspp1_id_9: value("pspp1_id_9"),
      pspp1_id_10: value("pspp1_id_10"),
      para_bertindak: JSON.stringify({
        pspp1_partai: partai,
        pspp1_surat_kuasa_nomor: kuasaNomor,
        pspp1_surat_kuasa_tanggal: kuasaTanggal,
      }),
      pspp1_kuasa_1: value("pspp1_kuasa_1"),
      pspp1_kuasa_2: value("pspp1_kuasa_2"),
      para_advokat: JSON.stringify({
        pspp1_advokat_kedudukan: advokatKedudukan,
        pspp1_advokat_alamat: advokatAlamat,
        pspp1_advokat_telp: advokatTelp,
        pspp1_advokat_nomor: advokatNomor,
        pspp1_advokat_email: advokatEmail,
      }),
      para_mengajukan: JSON.stringify({
        pspp1_objek_nomor: objekNomor,
        pspp1_objek_tahun: objekTahun,
        pspp1_objek_tentang: objekTentang,
        pspp1_objek_tanggal: objekTanggal,
      }),
      para_termohon: JSON.stringify({
        pspp1_termohon_kedudukan: termohonKedudukan,
        pspp1_termohon_alamat: termohonAlamat,
        pspp1_termohon_telp: termohonTelp,
      }),
      kota_tanggal: kotaTanggal,
    };
  },
  fields: [PAGE_1, PAGE_2],
};
