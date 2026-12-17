import type { PdfmeDocumentTemplate } from "./types";
import { blankPaper, textField, type PdfmeField } from "../layout";

const PSPP2_WIDTH = 210;
const PSPP2_HEIGHT = 297;
/** [atas, kanan, bawah, kiri] dalam milimeter. */
const PSPP2_PADDING: [number, number, number, number] = [18, 18, 18, 18];

const FONT_SIZE = 12;
const LINE_HEIGHT = 1.2;
const ROW_HEIGHT = 5.6;
/**
 * Jarak baseline terhadap tepi atas box field (valign middle, tinggi 5,6 mm,
 * ukuran 12 pt, lineHeight 1,2): baseline = y + 4,228 mm.
 */
const BASELINE_OFFSET = 4.228;

/** Titik-titik isian bawaan bila kolom kosong, seperti blangko resmi. */
const dots = (count: number) => ".".repeat(count);

const NOMOR_KOSONG = "Nomor...*)";
const JABATAN_KOSONG = "Ketua Umum/Ketua Partai Politik....**)";
const TANGGAL_KOSONG = `Pasuruan, ${dots(15)},20**)`;
const KUASA_KOSONG = dots(20);
const ALAMAT_KANTOR_KOSONG = dots(36);

/** Kotak isian nomor surat (tengah halaman) dan tanggal (kanan halaman 2). */
const NOMOR_BOX = { x: 66.56, width: 80 } as const;
const TANGGAL_BOX = { x: 100.755, width: 80 } as const;
const NILAI_X = 78.95;
const NILAI_WIDTH = 104;
const KUASA_X = 94.651;
const KUASA_VALUE_WIDTH = 88;
const ALAMAT_KANTOR_X = 84.331;
const ALAMAT_KANTOR_VALUE_WIDTH = 98;

function str(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function first(...values: unknown[]) {
  for (const value of values) {
    const text = str(value);
    if (text) return text;
  }
  return "";
}

/** Buang awalan "Nomor" dan tanda "*)"/"*)" bila petugas mengetiknya. */
function cleanNomor(value: string) {
  return value
    .replace(/^\s*nomor\s*[:.]?\s*/i, "")
    .replace(/\s*\*\)\s*$/, "")
    .trim();
}

/**
 * Tanggal surat selalu berawalan "Pasuruan, " dan tanpa akhiran ",20**)".
 * Bila petugas mengetik "14 Januari 2026", awalan ditambahkan otomatis.
 */
function formatTanggal(value: string) {
  const trimmed = value.replace(/\s*,?\s*20\*+\s*\)?\s*$/, "").trim();
  if (!trimmed) return "";
  if (/^pasuruan\b/i.test(trimmed)) {
    const rest = trimmed.replace(/^pasuruan\s*,?\s*/i, "").trim();
    return rest ? `Pasuruan, ${rest}` : "Pasuruan";
  }
  return `Pasuruan, ${trimmed}`;
}

/**
 * Satu baris teks statis hasil pengukuran blangko.
 * `x` adalah tepi kiri box, `baseline` posisi garis dasar (mm dari atas),
 * `width` lebar box, `cs` jarak antarkarakter dalam point agar lebar baris
 * sama dengan blangko (font Liberation Serif 12 pt).
 */
type RowSpec = [
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  characterSpacing?: number,
];

function row([name, content, x, baseline, width, cs]: RowSpec): PdfmeField {
  return textField(name, content, x, baseline - BASELINE_OFFSET, width, ROW_HEIGHT, {
    serif: true,
    fontSize: FONT_SIZE,
    lineHeight: LINE_HEIGHT,
    ...(cs ? { characterSpacing: cs } : {}),
  });
}

type DynamicOptions = {
  align?: "left" | "center" | "right";
  characterSpacing?: number;
  content?: string;
};

function dynamicField(
  name: string,
  x: number,
  baseline: number,
  width: number,
  options: DynamicOptions = {},
): PdfmeField {
  return textField(
    name,
    options.content ?? "",
    x,
    baseline - BASELINE_OFFSET,
    width,
    ROW_HEIGHT,
    {
      serif: true,
      fontSize: FONT_SIZE,
      lineHeight: LINE_HEIGHT,
      ...(options.align ? { align: options.align } : {}),
      ...(options.characterSpacing
        ? { characterSpacing: options.characterSpacing }
        : {}),
    },
  );
}

/* ------------------------------------------------------------------ */
/* Halaman 1                                                          */
/* ------------------------------------------------------------------ */

const ID_LABELS: Array<{ key: string; text: string; x: number; width: number; cs: number }> = [
  { key: "nama", text: "Nama", x: 37.95, width: 12.46, cs: 1.655 },
  { key: "jabatan", text: "Jabatan", x: 37.65, width: 17.67, cs: 2.069 },
  { key: "ttl", text: "Tempat/Tgl Lahir", x: 37.66, width: 37.09, cs: 1.187 },
  { key: "wn", text: "Warga Negara", x: 37.74, width: 29.42, cs: 1.099 },
  { key: "pekerjaan", text: "Pekerjaan", x: 37.95, width: 20.93, cs: 1.289 },
  { key: "alamat", text: "Alamat", x: 37.70, width: 15.22, cs: 1.222 },
];

const ID_BASELINES_1 = [49.93, 54.89, 59.84, 64.97, 69.93, 74.89];
const ID_BASELINES_2 = [79.85, 84.81, 89.77, 94.90, 99.85, 104.81];

function idLabelRows(block: 1 | 2, baselines: number[]): RowSpec[] {
  return ID_LABELS.map((label, index) => [
    `label_b${block}_${label.key}`,
    label.text,
    label.x,
    baselines[index],
    label.width,
    label.cs,
  ]);
}

function idColonFields(block: 1 | 2, baselines: number[]): PdfmeField[] {
  return baselines.map((baseline, index) =>
    row([`colon_b${block}_${index + 1}`, ":", 76.155, baseline, 2.5]),
  );
}

function idValueFields(
  prefix: "pspp2_p1" | "pspp2_p2",
  baselines: number[],
): PdfmeField[] {
  const keys = ["nama", "jabatan", "ttl", "wn", "pekerjaan", "alamat"];
  return keys.map((key, index) =>
    dynamicField(`${prefix}_${key}`, NILAI_X, baselines[index], NILAI_WIDTH),
  );
}

const PAGE_1_STATIC: RowSpec[] = [
  ["judul", "SURAT KUASA KHUSUS", 79.59, 29.92, 51.92, 0.634],
  ["intro", "Yang bertandatangan di bawah ini, kami:", 27.70, 45.14, 86.45, 1.195],
  ...idLabelRows(1, ID_BASELINES_1),
  ...idLabelRows(2, ID_BASELINES_2),
  [
    "sel_1",
    "Selanjutnya disebut sebagai Pemberi Kuasa. Dalam hal ini Pemberi Kuasa",
    27.81,
    115.24,
    155.44,
    1.193,
  ],
  [
    "sel_2",
    "memberi Kuasa dalam proses penyelesaian Sengketa Proses Pemilu di",
    28.00,
    120.37,
    155.27,
    1.581,
  ],
  ["sel_3", "Bawaslu Kota Pasuruan kepada :", 27.97, 125.50, 69.27, 1.265],
  [
    "advokat_1",
    "Advokat/Konsultan Hukum beralamat kantor di",
    59.02,
    151.49,
    101.06,
    1.321,
  ],
  [
    "untuk_1",
    "Untuk dan atas nama Pemberi Kuasa, mewakili dan/atau mendampingi",
    28.00,
    166.71,
    155.77,
    1.581,
  ],
  [
    "untuk_2",
    "Pemberi Kuasa dalam proses penyelesaian Sengketa Proses Pemilu pada",
    27.97,
    171.84,
    155.78,
    1.394,
  ],
  [
    "untuk_3",
    "proses pengajuan Permohonan dan Adjudikasi serta mendampingi dalam",
    28.02,
    176.97,
    155.73,
    1.387,
  ],
  [
    "untuk_4",
    "proses Mediasi di Bawaslu Kota Pasuruan",
    28.02,
    182.10,
    87.54,
    1.162,
  ],
  [
    "berihak_1",
    "Untuk itu kepada Penerima Kuasa, baik sendiri dan bersama-sama kami",
    28.00,
    192.36,
    155.77,
    1.434,
  ],
  ["berihak_2", "beri hak:", 27.92, 197.32, 18.88, 1.189],
  [
    "b1_1",
    "Untuk dan atas nama Pemberi Kuasa mewakili, menghadap,",
    34.26,
    202.27,
    149.20,
    2.496,
  ],
  [
    "b1_2",
    "menemui dan berbicara serta mendampingi dalam proses pengajuan",
    34.26,
    207.40,
    149.49,
    1.582,
  ],
  [
    "b1_3",
    "Permohonan dan adjudikasi penyelesaian Sengketa Proses",
    34.23,
    212.53,
    144.02,
    2.395,
  ],
  ["b1_4", "Pemilu di Bawaslu Kota Pasuruan", 34.23, 217.66, 77.45, 1.795],
  [
    "b2_1",
    "Untuk mendampingi Pemberi Kuasa dalam proses Mediasi",
    34.26,
    222.79,
    147.01,
    2.596,
  ],
  [
    "b2_2",
    "penyelesaian Sengketa Proses Pemilu di Bawaslu Kota",
    34.28,
    227.92,
    149.47,
    3.174,
  ],
  ["b2_3", "Pasuruan", 34.23, 233.05, 20.59, 1.809],
  [
    "b3_1",
    "Untuk mengajukan, membuat dan menandatangani segala",
    34.26,
    238.18,
    146.99,
    2.754,
  ],
  [
    "b3_2",
    "surat-surat, memberi dan meminta keterangan-keterangan,",
    34.18,
    243.31,
    149.58,
    2.638,
  ],
  [
    "b3_3",
    "mengajukan saksi/ahli, dan mengajukan bukti-bukti surat yang pada",
    34.26,
    248.44,
    149.69,
    1.500,
  ],
  [
    "b3_4",
    "pokoknya mengerjakan segala sesuatu yang dipandang baik dan perlu",
    34.28,
    253.57,
    149.48,
    1.367,
  ],
  [
    "b3_5",
    "dalam urusan tersebut, guna kepentingan Pemberi Kuasa dan",
    34.20,
    258.70,
    146.18,
    2.144,
  ],
  [
    "b3_6",
    "tidak bertentangan dengan peraturan perundang-undangan ;",
    34.31,
    263.83,
    134.82,
    1.726,
  ],
];

const PAGE_1_DYNAMIC: PdfmeField[] = [
  // Nomor surat: "Nomor ...*)" saat kosong, "Nomor <nomor>" saat terisi.
  dynamicField("nomor_kosong", NOMOR_BOX.x, 35.05, NOMOR_BOX.width, {
    align: "center",
    characterSpacing: 0.656,
    content: NOMOR_KOSONG,
  }),
  dynamicField("nomor", NOMOR_BOX.x, 35.05, NOMOR_BOX.width, {
    align: "center",
  }),

  ...idColonFields(1, ID_BASELINES_1),
  ...idColonFields(2, ID_BASELINES_2),
  ...idValueFields("pspp2_p1", ID_BASELINES_1),
  ...idValueFields("pspp2_p2", ID_BASELINES_2),
  dynamicField("jabatan_kosong", 78.898, 54.89, 81.29, {
    characterSpacing: 1.020,
    content: JABATAN_KOSONG,
  }),
  dynamicField("jabatan_2_kosong", 78.898, 84.81, 81.29, {
    characterSpacing: 1.020,
    content: JABATAN_KOSONG,
  }),

  // Nomor urut 1. dan 2. untuk dua Pemberi Kuasa.
  row(["num_1", "1.", 31.948, 49.93, 5]),
  row(["num_2", "2.", 31.624, 79.85, 5]),

  // Daftar penerima kuasa (advokat/konsultan hukum).
  row(["kuasa_num_1", "1.", 88.468, 130.97, 5]),
  row(["kuasa_num_2", "2.", 87.804, 136.10, 5]),
  row(["kuasa_num_3", "3.", 88.127, 141.23, 5]),
  dynamicField("kuasa_1_kosong", KUASA_X, 130.97, 28.41, {
    characterSpacing: 0.991,
    content: KUASA_KOSONG,
  }),
  dynamicField("kuasa_2_kosong", KUASA_X, 136.10, 28.41, {
    characterSpacing: 0.991,
    content: KUASA_KOSONG,
  }),
  dynamicField("kuasa_3_kosong", KUASA_X, 141.23, 28.41, {
    characterSpacing: 0.991,
    content: KUASA_KOSONG,
  }),
  dynamicField("pspp2_kuasa_1", KUASA_X, 130.97, KUASA_VALUE_WIDTH),
  dynamicField("pspp2_kuasa_2", KUASA_X, 136.10, KUASA_VALUE_WIDTH),
  dynamicField("pspp2_kuasa_3", KUASA_X, 141.23, KUASA_VALUE_WIDTH),

  // Alamat kantor advokat/konsultan hukum.
  dynamicField("alamat_kantor_kosong", ALAMAT_KANTOR_X, 156.81, 51.42, {
    characterSpacing: 1.030,
    content: ALAMAT_KANTOR_KOSONG,
  }),
  dynamicField(
    "pspp2_alamat_kantor",
    ALAMAT_KANTOR_X,
    156.81,
    ALAMAT_KANTOR_VALUE_WIDTH,
  ),

  // Butir-butir hak: tanda hubung di kiri.
  row(["dash_1", "-", 28.103, 202.27, 3]),
  row(["dash_2", "-", 28.103, 222.79, 3]),
  row(["dash_3", "-", 28.103, 238.18, 3]),
];

const PAGE_1: PdfmeField[] = [
  ...PAGE_1_STATIC.map(row),
  {
    name: "judul_garis",
    type: "line",
    position: { x: 79.87, y: 30.435 },
    width: 50.77,
    height: 0.171,
    color: "#000000",
  } as PdfmeField,
  ...PAGE_1_DYNAMIC,
];

/* ------------------------------------------------------------------ */
/* Halaman 2                                                          */
/* ------------------------------------------------------------------ */

const PAGE_2_STATIC: RowSpec[] = [
  [
    "sub_1",
    "Surat Kuasa ini diberikan dengan Hak Substitusi baik sebagian",
    34.07,
    29.24,
    147.83,
    1.923,
  ],
  [
    "sub_2",
    "maupun seluruhnya kepada orang lain apabila sedang berhalangan.",
    34.26,
    34.37,
    142.44,
    1.304,
  ],
  ["pemberi_kuasa", "Pemberi Kuasa", 50.81, 60.02, 31.75, 1.277],
  ["penerima_kuasa", "Penerima Kuasa", 126.96, 60.02, 34.30, 1.325],
  ["ttd_kiri", "( Tanda Tangan )", 50.91, 85.66, 35.17, 1.003],
  ["ttd_kanan", "( Tanda Tangan )", 127.06, 85.66, 35.12, 0.993],
];

const PAGE_2: PdfmeField[] = [
  ...PAGE_2_STATIC.map(row),
  // Tanggal surat: rata kanan, "Pasuruan, ...20**)" saat kosong.
  dynamicField("tanggal_kosong", TANGGAL_BOX.x, 44.63, TANGGAL_BOX.width, {
    align: "right",
    characterSpacing: 0.883,
    content: TANGGAL_KOSONG,
  }),
  dynamicField("pspp2_kota_tanggal", TANGGAL_BOX.x, 44.63, TANGGAL_BOX.width, {
    align: "right",
  }),
  {
    name: "kotak_meterai",
    type: "rectangle",
    position: { x: 49.92, y: 63.26 },
    width: 34.01,
    height: 16.08,
    color: "",
    borderColor: "#000000",
    borderWidth: 0.17,
  } as PdfmeField,
];

/**
 * PSPP 2 — Surat Kuasa Khusus.
 *
 * Dibangun ulang di atas dua halaman kosong A4 210 x 297 mm mengikuti
 * blangko resmi. Setiap baris naskah adalah field teks tersendiri dengan
 * jarak antarkarakter hasil pengukuran blangko (Liberation Serif 12 pt).
 * Isian yang kosong menampilkan titik-titik dan tanda bintang seperti
 * blangko; begitu diisi, titik-titik dan bintang yang menempel pada nilai
 * hilang dan diganti nilai dari formulir.
 */
export const PSPP2_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPaper(PSPP2_WIDTH, PSPP2_HEIGHT, PSPP2_PADDING),
  mapInput: (data) => {
    const nomor = cleanNomor(first(data.nomor, data.pspp2_nomor));
    const tanggal = formatTanggal(first(data.pspp2_kota_tanggal));

    const p1 = {
      nama: first(data.pspp2_p1_nama, data.pspp2_val_1),
      jabatan: first(data.pspp2_p1_jabatan, data.pspp2_jabatan),
      ttl: first(data.pspp2_p1_ttl, data.pspp2_val_2),
      wn: first(data.pspp2_p1_wn, data.pspp2_val_3),
      pekerjaan: first(data.pspp2_p1_pekerjaan, data.pspp2_val_4),
      alamat: first(data.pspp2_p1_alamat, data.pspp2_val_5),
    };
    const p2 = {
      nama: first(data.pspp2_p2_nama, data.pspp2_val_6),
      jabatan: first(data.pspp2_p2_jabatan, data.pspp2_jabatan_2),
      ttl: first(data.pspp2_p2_ttl, data.pspp2_val_7),
      wn: first(data.pspp2_p2_wn, data.pspp2_val_8),
      pekerjaan: first(data.pspp2_p2_pekerjaan, data.pspp2_val_9),
      alamat: first(data.pspp2_p2_alamat, data.pspp2_val_10),
    };
    const kuasa = [
      first(data.pspp2_kuasa_1, data.pspp2_penerima_kuasa),
      first(data.pspp2_kuasa_2, data.pspp2_penerima_kuasa_2),
      first(data.pspp2_kuasa_3, data.pspp2_penerima_kuasa_3),
    ];
    const alamatKantor = first(data.pspp2_alamat_kantor);

    return {
      ...data,
      // Nomor, jabatan, dan tanggal: bintang "*)"/"**)" hanya tampil saat
      // field masih kosong, sama seperti blangko.
      nomor: nomor ? `Nomor ${nomor}` : "",
      nomor_kosong: nomor ? "" : NOMOR_KOSONG,

      pspp2_p1_nama: p1.nama,
      pspp2_p1_jabatan: p1.jabatan,
      pspp2_p1_ttl: p1.ttl,
      pspp2_p1_wn: p1.wn,
      pspp2_p1_pekerjaan: p1.pekerjaan,
      pspp2_p1_alamat: p1.alamat,
      jabatan_kosong: p1.jabatan ? "" : JABATAN_KOSONG,

      pspp2_p2_nama: p2.nama,
      pspp2_p2_jabatan: p2.jabatan,
      pspp2_p2_ttl: p2.ttl,
      pspp2_p2_wn: p2.wn,
      pspp2_p2_pekerjaan: p2.pekerjaan,
      pspp2_p2_alamat: p2.alamat,
      jabatan_2_kosong: p2.jabatan ? "" : JABATAN_KOSONG,

      pspp2_kuasa_1: kuasa[0],
      pspp2_kuasa_2: kuasa[1],
      pspp2_kuasa_3: kuasa[2],
      kuasa_1_kosong: kuasa[0] ? "" : KUASA_KOSONG,
      kuasa_2_kosong: kuasa[1] ? "" : KUASA_KOSONG,
      kuasa_3_kosong: kuasa[2] ? "" : KUASA_KOSONG,

      pspp2_alamat_kantor: alamatKantor,
      alamat_kantor_kosong: alamatKantor ? "" : ALAMAT_KANTOR_KOSONG,

      pspp2_kota_tanggal: tanggal,
      tanggal_kosong: tanggal ? "" : TANGGAL_KOSONG,
    };
  },
  fields: [PAGE_1, PAGE_2],
};
