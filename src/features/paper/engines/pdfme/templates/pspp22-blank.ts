import type { PdfmeField } from "../layout";
import { blankPaper } from "../layout";
import type { PdfmeDocumentTemplate } from "./types";
import { BAWASLU_PSPP_LOGO } from "./logo";
import {
  baselineTop,
  psppBox,
  psppInput,
  psppLine,
  psppText,
  psppTextHeight,
  str,
} from "./pspp-layout";

/** Blangko PSPP 22 resmi memakai kertas Letter mendatar (279,4 x 215,9 mm). */
const PAGE_WIDTH = 279.4;
const PAGE_HEIGHT = 215.9;

const LH = 1.38;
const LH_LIST = 1.2;

/** Tinggi field agar penambahan satu baris menggeser field berikut tepat satu baris. */
function H(lines: number, fontSize = 12, lineHeight = LH) {
  return psppTextHeight(lines, fontSize, lineHeight) + 0.02;
}

function T(
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    fontSize?: number;
    lineHeight?: number;
    align?: "left" | "center" | "right" | "justify";
    italic?: boolean;
    height?: number;
  } = {},
) {
  const fontSize = options.fontSize ?? 12;
  const lineHeight = options.lineHeight ?? LH;
  return psppText(
    name,
    content,
    x,
    baselineTop(baseline, fontSize, lineHeight),
    width,
    {
      fontSize,
      lineHeight,
      align: options.align,
      italic: options.italic,
      height: options.height ?? H(1, fontSize, lineHeight),
    },
  );
}

function I(
  name: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    fontSize?: number;
    lineHeight?: number;
    align?: "left" | "center" | "right";
  } = {},
) {
  const fontSize = options.fontSize ?? 12;
  const lineHeight = options.lineHeight ?? LH;
  return psppInput(name, x, baselineTop(baseline, fontSize, lineHeight), width, {
    fontSize,
    lineHeight,
    height: H(1, fontSize, lineHeight),
    align: options.align,
  });
}

const COLON_X = 200.5;
const VALUE_X = 203.4;

/** Baris identitas bernomor: "1." + label + ":" + isian. */
function identityRow(
  number: number,
  prefix: string,
  label: string,
  baseline: number,
  fontSize: number,
  inputName: string,
): PdfmeField[] {
  const key = label.toLowerCase().replace(/[^a-z]+/g, "_");
  return [
    T(`s22_${prefix}_${key}_no`, `${number}.`, 141.41, baseline, 4, {
      fontSize,
    }),
    T(`s22_${prefix}_${key}_label`, label, 147.76, baseline, 52, { fontSize }),
    T(`s22_${prefix}_${key}_colon`, ":", COLON_X, baseline, 3, { fontSize }),
    I(inputName, VALUE_X, baseline, 60, { fontSize }),
  ];
}

/** Butir "(1)"–"(5)" dengan isian selebar kolom. */
function listItems(
  prefix: string,
  namePrefix: string,
  baselines: number[],
  lineHeight = LH,
): PdfmeField[] {
  return baselines.flatMap((baseline, index) => [
    T(`s22_${prefix}_${index + 1}_label`, `(${index + 1})`, 20.25, baseline, 8, {
      lineHeight,
    }),
    I(`${namePrefix}_${index + 1}`, 28.5, baseline, 234, { lineHeight }),
  ]);
}

/** Butir "1."–"5." di dalam kotak hasil (kolom kiri/kanan). */
function numberedItems(
  prefix: string,
  namePrefix: string,
  x: number,
  itemX: number,
  baselines: number[],
  width: number,
  lineHeight: number,
): PdfmeField[] {
  return baselines.flatMap((baseline, index) => [
    T(`s22_${prefix}_${index + 1}_no`, `${index + 1}.`, x, baseline, 5, {
      lineHeight,
    }),
    I(`${namePrefix}_${index + 1}`, itemX, baseline, width, { lineHeight }),
  ]);
}

const BASELINE_PERMASALAHAN = [130.65, 136.49, 142.33, 148.17, 154.01];
const BASELINE_TANGGAPAN = [177.36, 183.2, 189.04, 194.87, 200.71];
const BASELINE_BUKTI = [28.43, 34.27, 40.11, 45.95, 51.79];
const BASELINE_KESEPAKATAN = [110.37, 115.45, 120.53, 125.61, 130.69];
const BASELINE_PUTUSAN = [104.53, 110.37, 116.2, 122.04, 127.88];

export const PSPP22_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPaper(PAGE_WIDTH, PAGE_HEIGHT, [0, 0, 0, 0]),
  mapInput: (data) => ({
    nomor: str(data.nomor),
    pspp22_tanggal: str(data.pspp22_tanggal),
    pspp22_tempat_kejadian: str(data.pspp22_tempat_kejadian),
    pspp22_pemohon_nama: str(data.pspp22_pemohon_nama),
    pspp22_pemohon_ktp: str(data.pspp22_pemohon_ktp) || "Ada/Tidak ada",
    pspp22_pemohon_surat_kuasa:
      str(data.pspp22_pemohon_surat_kuasa) || "Ada/Tidak ada",
    pspp22_termohon_nama: str(data.pspp22_termohon_nama),
    pspp22_termohon_ktp: str(data.pspp22_termohon_ktp) || "Ada/Tidak ada",
    pspp22_termohon_surat_kuasa:
      str(data.pspp22_termohon_surat_kuasa) || "Ada/Tidak ada",
    pspp22_permasalahan_1: str(data.pspp22_permasalahan_1),
    pspp22_permasalahan_2: str(data.pspp22_permasalahan_2),
    pspp22_permasalahan_3: str(data.pspp22_permasalahan_3),
    pspp22_permasalahan_4: str(data.pspp22_permasalahan_4),
    pspp22_permasalahan_5: str(data.pspp22_permasalahan_5),
    pspp22_tanggapan_1: str(data.pspp22_tanggapan_1),
    pspp22_tanggapan_2: str(data.pspp22_tanggapan_2),
    pspp22_tanggapan_3: str(data.pspp22_tanggapan_3),
    pspp22_tanggapan_4: str(data.pspp22_tanggapan_4),
    pspp22_tanggapan_5: str(data.pspp22_tanggapan_5),
    pspp22_bukti_1: str(data.pspp22_bukti_1),
    pspp22_bukti_2: str(data.pspp22_bukti_2),
    pspp22_bukti_3: str(data.pspp22_bukti_3),
    pspp22_bukti_4: str(data.pspp22_bukti_4),
    pspp22_bukti_5: str(data.pspp22_bukti_5),
    pspp22_hasil_status:
      str(data.pspp22_hasil_status) || "Sepakat/ Tidak Sepakat",
    pspp22_kesepakatan_1: str(data.pspp22_kesepakatan_1),
    pspp22_kesepakatan_2: str(data.pspp22_kesepakatan_2),
    pspp22_kesepakatan_3: str(data.pspp22_kesepakatan_3),
    pspp22_kesepakatan_4: str(data.pspp22_kesepakatan_4),
    pspp22_kesepakatan_5: str(data.pspp22_kesepakatan_5),
    pspp22_putusan_1: str(data.pspp22_putusan_1),
    pspp22_putusan_2: str(data.pspp22_putusan_2),
    pspp22_putusan_3: str(data.pspp22_putusan_3),
    pspp22_putusan_4: str(data.pspp22_putusan_4),
    pspp22_putusan_5: str(data.pspp22_putusan_5),
    pspp22_nama_pemohon:
      str(data.pspp22_nama_pemohon) || str(data.pspp22_pemohon_nama),
    pspp22_nama_termohon:
      str(data.pspp22_nama_termohon) || str(data.pspp22_termohon_nama),
    pspp22_nama_ketua: str(data.pspp22_nama_ketua),
  }),
  fields: [
    // Halaman 1
    [
      // Garis kotak resmi lebih dulu agar tidak tergeser oleh isian.
      psppLine("s22_garis_atas", 12.7, 52.19, 252.55, 0),
      psppLine("s22_garis_tengah", 12.7, 115.02, 252.55, 0),
      psppLine("s22_garis_bawah", 12.7, 202.65, 252.55, 0),
      psppLine("s22_garis_kiri", 12.7, 52.19, 0, 150.46),
      psppLine("s22_garis_kanan", 265.25, 52.19, 0, 150.46),
      psppLine("s22_garis_pemisah", 139.7, 52.19, 0, 62.83),

      {
        name: "s22_logo",
        type: "image",
        position: { x: 12.7, y: 12.68 },
        width: 75.27,
        height: 20.34,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,

      T(
        "s22_judul",
        "FORMULIR PENYELESAIAN SENGKETA ANTARPESERTA PEMILU",
        0,
        41.15,
        PAGE_WIDTH,
        { align: "center" },
      ),

      // Blok kiri atas
      T(
        "s22_perihal_1",
        "Perihal: Permohonan Penyelesaian Sengketa antar-Peserta",
        14.64,
        56.0,
        124,
        { fontSize: 11.5 },
      ),
      T("s22_perihal_2", "Pemilu", 14.64, 61.6, 30, { fontSize: 11.5 }),
      T("s22_kepada", "Kepada Yth,", 14.64, 67.19, 60, { fontSize: 11.5 }),
      T(
        "s22_ketua_bawaslu",
        "Ketua Bawaslu Kota Pasuruan",
        14.64,
        72.78,
        110,
        { fontSize: 11.5 },
      ),
      T("s22_di", "Di", 14.64, 78.53, 10),
      T("s22_tempat", "tempat", 14.64, 84.37, 30),

      // Blok kanan atas
      T("s22_tanggal_label", "Tanggal :", 141.64, 56.0, 18.5, {
        fontSize: 11.5,
      }),
      I("pspp22_tanggal", 160.5, 56.0, 100, { fontSize: 11.5 }),
      T("s22_tempat_kejadian_label", "Tempat Kejadian :", 141.64, 61.6, 36.5, {
        fontSize: 11.5,
      }),
      I("pspp22_tempat_kejadian", 178.6, 61.6, 84, { fontSize: 11.5 }),
      T("s22_identitas_pemohon", "Identitas Pemohon :", 141.64, 67.19, 40, {
        fontSize: 11.5,
      }),
      ...identityRow(1, "pemohon", "Nama", 72.78, 11.5, "pspp22_pemohon_nama"),
      ...identityRow(2, "pemohon", "KTP", 78.37, 11.5, "pspp22_pemohon_ktp"),
      ...identityRow(
        3,
        "pemohon",
        "Surat Kuasa Kampanye",
        83.96,
        11.5,
        "pspp22_pemohon_surat_kuasa",
      ),

      T("s22_identitas_termohon", "Identitas Termohon", 141.41, 95.55, 50),
      ...identityRow(1, "termohon", "Nama", 101.39, 12, "pspp22_termohon_nama"),
      ...identityRow(2, "termohon", "KTP", 107.23, 12, "pspp22_termohon_ktp"),
      ...identityRow(
        3,
        "termohon",
        "Surat Kuasa Kampanye",
        113.07,
        12,
        "pspp22_termohon_surat_kuasa",
      ),

      // 1. Permasalahan yang disengketakan
      T("s22_permasalahan_no", "1.", 13.9, 118.97, 4),
      T(
        "s22_permasalahan_label",
        "Permasalahan yang disengketakan",
        20.25,
        118.97,
        90,
      ),
      ...listItems("permasalahan", "pspp22_permasalahan", BASELINE_PERMASALAHAN),

      // 2. Tanggapan termohon
      T("s22_tanggapan_no", "2.", 13.9, 165.68, 4),
      T("s22_tanggapan_label", "Tanggapan termohon", 20.25, 165.68, 80),
      ...listItems("tanggapan", "pspp22_tanggapan", BASELINE_TANGGAPAN),
    ],
    // Halaman 2
    [
      psppBox("s22_kotak_bukti", 12.7, 12.79, 252.55, 46.85, 0.18),
      psppBox("s22_kotak_hasil", 12.7, 78.55, 252.55, 92.28, 0.18),
      psppLine("s22_hasil_baris_1", 12.7, 88.88, 252.55, 0),
      psppLine("s22_hasil_baris_2", 12.7, 135.73, 252.55, 0),
      psppLine("s22_hasil_pemisah", 139.7, 88.88, 0, 81.95),

      // 3. Bukti
      T("s22_bukti_no", "3.", 13.9, 16.76, 4),
      T("s22_bukti_label", "Bukti", 20.25, 16.76, 30),
      ...listItems("bukti", "pspp22_bukti", BASELINE_BUKTI),

      // Hasil penyelesaian sengketa
      T(
        "s22_hasil_judul",
        "Hasil Penyelesaian Sengketa",
        12.7,
        82.51,
        252.55,
        { align: "center" },
      ),
      I("pspp22_hasil_status", 14.64, 92.85, 120),
      T("s22_kesepakatan_judul", "Hal-hal yang disepakati:", 14.64, 104.53, 118),
      ...numberedItems(
        "kesepakatan",
        "pspp22_kesepakatan",
        14.64,
        19.5,
        BASELINE_KESEPAKATAN,
        117,
        LH_LIST,
      ),

      T(
        "s22_putusan_label_1",
        "Putusan Pengawas Pemilu (jika tidak tercapai",
        143.44,
        92.85,
        119,
      ),
      T("s22_putusan_label_2", "kesepakatan)", 143.44, 98.69, 60, {
        italic: true,
      }),
      ...numberedItems(
        "putusan",
        "pspp22_putusan",
        143.44,
        148.4,
        BASELINE_PUTUSAN,
        114,
        LH,
      ),

      // Tanda tangan
      T("s22_pemohon_label", "Pemohon,", 18.58, 139.54, 30, { fontSize: 11.5 }),
      T("s22_termohon_label", "Termohon,", 67.47, 139.54, 35, { fontSize: 11.5 }),
      I("pspp22_nama_pemohon", 18.58, 163.76, 46, { fontSize: 11.5 }),
      I("pspp22_nama_termohon", 67.47, 163.76, 68, { fontSize: 11.5 }),
      T("s22_mengetahui", "Mengetahui/Telah Memutus,", 170.14, 139.54, 80, {
        fontSize: 11.5,
      }),
      I("pspp22_nama_ketua", 172.5, 159.5, 60, { align: "center" }),
      T("s22_ketua_pengawas", "Ketua Pengawas Pemilu", 172.5, 164.47, 60, {
        align: "center",
      }),
      T("s22_ketua_anggota", "Ketua/Anggota (a.n Ketua )", 172.5, 169.55, 60, {
        align: "center",
      }),
    ],
  ],
};
