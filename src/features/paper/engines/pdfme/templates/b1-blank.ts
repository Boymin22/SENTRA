import type { PdfmeDocumentTemplate } from "./types";
import {
  blankPaper,
  textField,
  type PdfmeField,
} from "../layout";
import { BAWASLU_HEADER_LOGO } from "./logo";

const B1_WIDTH = 210;
const B1_HEIGHT = 330;
/** [atas, kanan, bawah, kiri] dalam milimeter. */
const B1_PADDING: [number, number, number, number] = [18, 18, 8, 22];

function str(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

/** Field isian dengan garis bawah; nilai kosong tetap berupa spasi agar garis tetap tercetak. */
function inputField(
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  options: {
    align?: "left" | "center" | "right";
    fontSize?: number;
    lineHeight?: number;
    overflow?: "visible" | "expand";
    bottomBorder?: boolean;
    valign?: "top" | "middle" | "bottom";
  } = {},
): PdfmeField {
  return textField(name, " ", x, y, width, height, {
    fontSize: options.fontSize ?? 12,
    align: options.align ?? "left",
    valign: options.valign ?? "middle",
    lineHeight: options.lineHeight ?? 1.1,
    overflow: options.overflow ?? "expand",
    bottomBorder: options.bottomBorder ?? true,
  });
}

function rowY(top: number, offset = 0.55) {
  return top - offset;
}

function sectionHeading(
  id: string,
  number: string,
  title: string,
  top: number,
  titleWidth = 90,
): PdfmeField[] {
  return [
    textField(`sec_${id}_num`, number, 22.1, rowY(top), 5, 5.6, {
      serif: true,
    }),
    textField(`sec_${id}_title`, title, 34.8, rowY(top), titleWidth, 5.6),
  ];
}

function infoRow({
  key,
  letter,
  label,
  top,
  labelWidth = 74,
  colonX = 120,
  inputX = 123.2,
  inputWidth = 52.1,
  height = 5.6,
}: {
  key: string;
  letter: string;
  label: string;
  top: number;
  labelWidth?: number;
  colonX?: number;
  inputX?: number;
  inputWidth?: number;
  height?: number;
}): PdfmeField[] {
  const y = rowY(top);
  return [
    textField(`letter_${key}`, letter, 34.6, y, 4.5, height),
    textField(`label_${key}`, label, 42.8, y, labelWidth, height),
    textField(`colon_${key}`, ":", colonX, y, 2.5, height),
    inputField(key, inputX, y, inputWidth, height),
  ];
}

function saksiRow({
  key,
  label,
  top,
  letter = "",
}: {
  key: string;
  label: string;
  top: number;
  letter?: string;
}): PdfmeField[] {
  const y = rowY(top, 0.45);
  return [
    ...(letter
      ? [textField(`letter_${key}`, letter, 34.6, y, 4.5, 4.6)]
      : []),
    textField(`label_${key}`, label, 42.3, y, 29.5, 4.6),
    textField(`colon_${key}`, ":", 74.6, y, 2.5, 4.6),
    inputField(key, 77.8, y, 53.2, 4.6, { lineHeight: 1 }),
  ];
}

function saksiNumber(key: string, number: string, top: number) {
  return textField(`num_${key}`, number, 34.6, rowY(top, 0.45), 4.5, 4.6);
}

const PAGE_1: PdfmeField[] = [
  // Kop & judul
  {
    name: "kop_logo",
    type: "image",
    position: { x: 14.82, y: 5.93 },
    width: 73.22,
    height: 17.14,
    content: BAWASLU_HEADER_LOGO,
    objectFit: "contain",
  } as PdfmeField,
  {
    name: "kop_kotak",
    type: "rectangle",
    position: { x: 137.0, y: 10.6 },
    width: 56.1,
    height: 7.9,
    color: "",
    borderColor: "#000000",
    borderWidth: 0.5,
  } as PdfmeField,
  textField("kop_model", "FORMULIR MODEL B.1", 137.0, 12.1, 56.1, 5.8, {
    serif: true,
    align: "center",
  }),
  textField("judul", "FORMULIR LAPORAN", 72.5, 34.75, 70, 6.2, {
    serif: true,
    align: "center",
    underline: true,
  }),

  textField("nomor_label", "Nomor", 78.6, 41.95, 14.5, 5.8, {
    serif: true,
  }),
  textField("nomor_colon", ":", 93.7, 41.95, 2.5, 5.8, { serif: true }),
  textField("nomor_bintang", "*", 133.8, 41.95, 3, 5.8, { serif: true }),
  inputField("nomor", 96.9, 41.7, 36.2, 10.6, {
    lineHeight: 1.12,
    valign: "top",
    overflow: "visible",
    bottomBorder: false,
  }),
  {
    name: "nomor_garis",
    type: "line",
    position: { x: 96.9, y: 47.2 },
    width: 36.2,
    height: 0.25,
    color: "#000000",
  } as PdfmeField,

  // 1. Identitas Pelapor
  ...sectionHeading("1", "1.", "Identitas Pelapor", 64.8),
  ...infoRow({
    key: "pelapor_nama",
    letter: "a.",
    label: "Nama",
    top: 71.8,
  }),
  ...infoRow({
    key: "pelapor_ttl",
    letter: "b.",
    label: "Tempat/Tgl Lahir",
    top: 78.9,
  }),
  ...infoRow({
    key: "pelapor_jk",
    letter: "c.",
    label: "Jenis Kelamin",
    top: 86.0,
  }),
  ...infoRow({
    key: "pelapor_pekerjaan",
    letter: "d.",
    label: "Pekerjaan",
    top: 93.1,
  }),
  ...infoRow({
    key: "pelapor_wni",
    letter: "e.",
    label: "Kewarganegaraan",
    top: 100.3,
  }),
  ...infoRow({
    key: "pelapor_alamat",
    letter: "f.",
    label: "Alamat",
    top: 107.4,
  }),
  ...infoRow({
    key: "pelapor_hp",
    letter: "g.",
    label: "No.Telp/HP",
    top: 114.5,
  }),
  ...infoRow({
    key: "pelapor_email",
    letter: "h.",
    label: "E-Mail**",
    top: 121.6,
  }),

  // 2. Identitas Terlapor
  ...sectionHeading("2", "2.", "Identitas Terlapor", 133.6),
  ...infoRow({
    key: "terlapor_nama",
    letter: "a.",
    label: "Nama",
    top: 140.7,
  }),
  ...infoRow({
    key: "terlapor_alamat",
    letter: "b.",
    label: "Alamat**",
    top: 147.8,
  }),
  ...infoRow({
    key: "terlapor_hp",
    letter: "c.",
    label: "No. Telp/HP***",
    top: 154.9,
  }),

  // 3. Peristiwa yang dilaporkan
  ...sectionHeading(
    "3",
    "3.",
    "Peristiwa yang dilaporkan:",
    169.1,
    60,
  ),
  ...infoRow({
    key: "peristiwa_nama",
    letter: "a.",
    label: "Peristiwa",
    top: 176.2,
  }),
  ...infoRow({
    key: "peristiwa_tempat",
    letter: "b.",
    label: "Tempat Kejadian",
    top: 183.3,
  }),
  ...infoRow({
    key: "peristiwa_tgl_kejadian",
    letter: "c.",
    label: "Hari dan Tanggal Kejadian",
    top: 190.4,
  }),
  ...infoRow({
    key: "peristiwa_tgl_diketahui",
    letter: "g.",
    label: "Hari dan Tanggal diketahui",
    top: 197.6,
  }),

  // 4. Saksi-saksi
  ...sectionHeading("4", "4.", "Saksi –saksi.***", 212.3, 60),
  saksiNumber("saksi1", "1.", 219.3),
  ...saksiRow({
    key: "saksi1_nama",
    label: "Nama",
    top: 219.3,
  }),
  ...saksiRow({
    key: "saksi1_alamat",
    label: "Alamat",
    top: 224.1,
  }),
  ...saksiRow({
    key: "saksi1_hp",
    label: "No.Telp/Hp",
    top: 229.1,
  }),
  saksiNumber("saksi2", "2.", 239.0),
  ...saksiRow({
    key: "saksi2_nama",
    label: "Nama",
    top: 239.0,
  }),
  ...saksiRow({
    key: "saksi2_alamat",
    label: "Alamat",
    top: 243.9,
  }),
  ...saksiRow({
    key: "saksi2_hp",
    label: "No.Telp/Hp",
    top: 248.9,
  }),
  saksiNumber("saksi3", "3.", 258.6),
  ...saksiRow({
    key: "saksi3_nama",
    label: "Nama",
    top: 258.6,
  }),
  ...saksiRow({
    key: "saksi3_alamat",
    label: "Alamat",
    top: 263.6,
  }),
  ...saksiRow({
    key: "saksi3_hp",
    label: "No.Telp/Hp",
    top: 268.5,
  }),

  // 5. Bukti-Bukti
  ...sectionHeading("5", "5.", "Bukti-Bukti", 288.1, 38),
  textField("colon_bukti", ":", 74.4, rowY(288.1), 2.5, 5.6),
  textField("letter_bukti_a", "a.", 34.6, rowY(295.1), 4.5, 5.6),
  inputField("bukti_a", 42.1, rowY(295.1), 123.4, 5.6, { lineHeight: 1.1 }),
  textField("letter_bukti_b", "b.", 34.6, rowY(302.1), 4.5, 5.6),
  inputField("bukti_b", 42.1, rowY(302.1), 123.4, 5.6, { lineHeight: 1.1 }),
  textField("letter_bukti_c", "c.", 34.6, rowY(309.0), 4.5, 5.6),
  textField("bukti_dst", "dst", 42.1, rowY(309.0), 20, 5.6),
];

const PAGE_2: PdfmeField[] = [
  // 6. Uraian singkat kejadian
  ...sectionHeading(
    "6",
    "6.",
    "Uraian singkat kejadian:",
    20.5,
    90,
  ),
  textField(
    "uraian_prompt_1",
    "(diuraikan secara kronologis peristiwa apa yang dianggap sebagai dugaan",
    34.8,
    rowY(27.5),
    155,
    5.6,
  ),
  textField(
    "uraian_prompt_2",
    "pelanggaran pemilu, di mana, kapan, dan bagaimana peristiwa tersebut",
    34.8,
    rowY(34.6),
    150,
    5.6,
  ),
  textField(
    "uraian_prompt_3",
    "terjadi)…………………………………………………........................................",
    34.8,
    rowY(41.7),
    150,
    5.6,
  ),
  inputField("uraian", 34.8, 48.2, 148.4, 54, {
    valign: "top",
    lineHeight: 1.17,
    overflow: "expand",
    bottomBorder: false,
  }),

  // Dilaporkan di
  textField("label_dilaporkan_di", "Dilaporkan di", 22.1, rowY(108.3, 0.45), 40, 4.6),
  textField("colon_dilaporkan_di", ":", 65.0, rowY(108.3, 0.45), 2.5, 4.6),
  inputField("dilaporkan_di", 68.0, rowY(108.3, 0.45), 120, 4.6, {
    lineHeight: 1,
    bottomBorder: false,
  }),
  textField("label_tanggal", "Hari dan Tanggal", 22.1, rowY(113.2, 0.45), 40, 4.6),
  textField("colon_tanggal", ":", 65.0, rowY(113.2, 0.45), 2.5, 4.6),
  inputField("tanggal", 68.0, rowY(113.2, 0.45), 90, 4.6, {
    lineHeight: 1,
    bottomBorder: false,
  }),
  textField("label_dilaporkan_pukul", "Pukul", 22.1, rowY(118.0, 0.45), 40, 4.6),
  textField("colon_dilaporkan_pukul", ":", 65.0, rowY(118.0, 0.45), 2.5, 4.6),
  inputField("dilaporkan_pukul", 68.0, rowY(118.0, 0.45), 60, 4.6, {
    lineHeight: 1,
    bottomBorder: false,
  }),

  // Pernyataan
  textField(
    "pernyataan",
    "Saya menyatakan bahwa isi laporan ini adalah yang sebenar-benarnya dan saya bersedia\nmempertanggungjawabkannya di hadapan hukum.",
    22.1,
    126.9,
    171,
    12,
    { valign: "top", lineHeight: 1.16, fontSize: 12 },
  ),

  // Tanda tangan
  textField("label_penerima", "Penerima Laporan", 39.3, 146.35, 60, 5.6, {
    align: "center",
  }),
  textField("label_pelapor", "Pelapor", 126.6, 146.35, 60, 5.6, {
    align: "center",
  }),
  {
    name: "cap_lingkaran",
    type: "ellipse",
    position: { x: 39.67, y: 162.14 },
    width: 20.57,
    height: 18.08,
    color: "",
    borderColor: "#000000",
    borderWidth: 0.35,
  } as PdfmeField,
  textField("cap_teks", "CAP", 39.67, 166.1, 20.57, 5.6, {
    serif: true,
    bold: true,
    align: "center",
  }),
  inputField("penerima", 53.3, 173.65, 43, 5.8, {
    align: "center",
    lineHeight: 1.1,
  }),
  inputField("pelapor_ttd", 137.6, 173.65, 48, 5.8, {
    align: "center",
    lineHeight: 1.1,
  }),

  // Keterangan
  textField("ket_judul", "Keterangan:", 22.1, rowY(195.8, 0.45), 60, 4.6),
  textField("ket_bintang_1", "*", 22.1, rowY(200.7, 0.45), 5, 4.6),
  textField(
    "ket_1",
    "diberi nomor penyampaian laporan",
    30.0,
    rowY(200.7, 0.45),
    120,
    4.6,
  ),
  textField("ket_bintang_2", "**", 22.1, rowY(205.7, 0.45), 6, 4.6),
  textField(
    "ket_2a",
    "jika alamat tempat tinggal Terlapor tidak lengkap/tidak diketahui, cukup",
    30.0,
    rowY(205.7, 0.45),
    155,
    4.6,
  ),
  textField(
    "ket_2b",
    "disebutkan dusun/desa/kelurahan",
    30.0,
    rowY(210.6, 0.45),
    120,
    4.6,
  ),
  textField("ket_bintang_3", "***", 22.1, rowY(215.6, 0.45), 7, 4.6),
  textField(
    "ket_3",
    "tidak wajib diisi",
    30.0,
    rowY(215.6, 0.45),
    100,
    4.6,
  ),
];

/**
 * B.1 — Formulir Laporan.
 *
 * Dibangun ulang di atas dua halaman kosong 210 x 330 mm mengikuti blangko
 * resmi. Seluruh kop, judul, label, baris isian, tanda tangan, dan keterangan
 * adalah field pdfme yang bisa diedit. Tanda bintang keterangan melekat pada
 * label/template sehingga petugas tidak perlu mengetikkannya saat mengisi.
 */
export const B1_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPaper(B1_WIDTH, B1_HEIGHT, B1_PADDING),
  mapInput: (data) => {
    const value = (key: string) => str(data[key]) || " ";
    const nomor = str(data.nomor);

    const pelaporNama =
      str(data.pelapor_nama) || str(data.pelapor) || str(data.nama) || " ";
    const tanggal =
      str(data.tanggal) ||
      str(data.dilaporkan_tgl) ||
      str(data.hari_tgl) ||
      " ";

    return {
      ...data,
      // Bintang keterangan hanya menempel pada nomor saat masih kosong.
      nomor_bintang: nomor ? "" : "*",
      nomor: value("nomor"),
      pelapor_nama: pelaporNama,
      pelapor_ttl: value("pelapor_ttl"),
      pelapor_jk: value("pelapor_jk"),
      pelapor_pekerjaan: value("pelapor_pekerjaan"),
      pelapor_wni: value("pelapor_wni"),
      pelapor_alamat: value("pelapor_alamat"),
      pelapor_hp: value("pelapor_hp"),
      pelapor_email: value("pelapor_email"),
      terlapor_nama: value("terlapor_nama"),
      terlapor_alamat: value("terlapor_alamat"),
      terlapor_hp: value("terlapor_hp"),
      peristiwa_nama: value("peristiwa_nama"),
      peristiwa_tempat: value("peristiwa_tempat"),
      peristiwa_tgl_kejadian: value("peristiwa_tgl_kejadian"),
      peristiwa_tgl_diketahui: value("peristiwa_tgl_diketahui"),
      saksi1_nama: value("saksi1_nama"),
      saksi1_alamat: value("saksi1_alamat"),
      saksi1_hp: value("saksi1_hp"),
      saksi2_nama: value("saksi2_nama"),
      saksi2_alamat: value("saksi2_alamat"),
      saksi2_hp: value("saksi2_hp"),
      saksi3_nama: value("saksi3_nama"),
      saksi3_alamat: value("saksi3_alamat"),
      saksi3_hp: value("saksi3_hp"),
      bukti_a: value("bukti_a"),
      bukti_b: value("bukti_b"),
      uraian: value("uraian"),
      dilaporkan_di: value("dilaporkan_di"),
      tanggal,
      dilaporkan_pukul: value("dilaporkan_pukul"),
      penerima: str(data.penerima) || str(data.ttd_penerima) || " ",
      pelapor_ttd:
        str(data.pelapor_ttd) ||
        str(data.ttd_pelapor) ||
        str(data.pelapor_nama) ||
        str(data.pelapor) ||
        " ",
    };
  },
  fields: [PAGE_1, PAGE_2],
};
