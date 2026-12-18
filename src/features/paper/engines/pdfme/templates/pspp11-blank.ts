import type { PdfmeField } from "../layout";
import type { PdfmeDocumentTemplate } from "./types";
import { GARUDA_PANCASILA_LOGO } from "./logo";
import {
  baselineTop,
  blankPspp,
  psppInput,
  psppParagraph,
  psppText,
  str,
} from "./pspp-layout";

const LH_ID = 1.55;

function T(
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    lineHeight?: number;
    align?: "left" | "center" | "right" | "justify";
    height?: number;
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

function I(name: string, x: number, baseline: number, width: number, lineHeight = LH_ID) {
  return psppInput(name, x, baselineTop(baseline, 12, lineHeight), width, { lineHeight });
}

function identityRow(fieldKey: number, label: string, baseline: number, firstX = 38.14): PdfmeField[] {
  return [
    T(`s11_id_${fieldKey}_label`, label, firstX, baseline, 50, { lineHeight: LH_ID }),
    T(`s11_id_${fieldKey}_colon`, ":", 88.94, baseline, 2.5, { lineHeight: LH_ID }),
    I(`pspp11_id_${fieldKey}`, 92.0, baseline, 92.0),
  ];
}

const PAGE1_LEAD =
  "Bawaslu Kota Pasuruan memeriksa dan memutus permohonan sebagai Pihak Terkait dalam penyelesaian Sengketa Proses Pemilu pada Permohonan Penyelesaian Sengketa Proses Pemilu dengan Nomor Register {nomor} menjatuhkan putusan sebagai berikut :";
const PAGE1_RECEIVE =
  "Menimbang bahwa Bawaslu Kota Pasuruan telah menerima permohonan Pihak Terkait pada Permohonan Penyelesaian Sengketa Proses Pemilu dengan Nomor Register {nomor} dari";
const PAGE2_POWER =
  "dengan permohonan sebagai Pihak Terkait tanggal {tanggal}, memberikan kuasa kepada {kuasa} dan dicatat sebagai bagian dari penyelesaian Sengketa Proses Pemilu atas Permohonan Penyelesaian Sengketa Proses Pemilu dengan Nomor Register {nomor}";
const PAGE2_SUMMONS =
  "Menimbang bahwa majelis adjudikasi telah memanggil pihak terkait atau kuasa hukumnya secara patut dua kali secara berturut-turut sesuai dengan Surat Panggilan Nomor {no_panggilan} Tanggal {tgl_panggilan} dan tanda terima surat nomor {no_terima} tanggal {tgl_terima}, namun Pihak Terkait atau kuasa hukumnya tidak hadir dalam proses adjudikasi.";
const PAGE2_RULE =
  "Menimbang bahwa berdasarkan ketentuan Pasal {pasal} Peraturan Badan Pengawas Pemilihan Umum Nomor {perbawaslu_nomor} Tahun {perbawaslu_tahun} tentang Tata Cara Penyelesaian Sengketa Proses Pemilu, permohonan sebagai Pihak Terkait dinyatakan gugur karena pihak terkait atau kuasa hukumnya tidak hadir 2 (dua) kali secara berturut-turut setelah dipanggil secara patut dalam adjudikasi permohonan penyelesaian Sengketa Proses Pemilu.";
const PAGE2_CONCLUSION =
  "Bahwa Kota Pasuruan terhadap permohonan Pihak Terkait pada Permohonan Penyelesaian Sengketa Proses Pemilu dengan Nomor Register {nomor}, mengambil kesimpulan sebagai berikut :";
const PAGE2_REMEMBER =
  "Mengingat Undang-Undang Nomor 7 Tahun 2017 tentang Pemilihan Umum juncto Peraturan Bawaslu Nomor {perbawaslu_nomor} Tahun {perbawaslu_tahun} tentang Tata Cara Penyelesaian Sengketa Proses Pemilu.";
const PAGE3_DECISION =
  "Demikian diputuskan di dalam rapat pleno Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota pada hari {pleno_hari} tanggal {pleno_tanggal} bulan {pleno_bulan} tahun {pleno_tahun} yang dihadiri oleh {pleno_anggota} masing-masing sebagai Anggota Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan dibacakan di hadapan para pihak serta terbuka untuk umum pada hari {baca_hari} tanggal {baca_tanggal} bulan {baca_bulan} tahun {baca_tahun} oleh {majelis_1}, {majelis_2}, {majelis_3} masing-masing sebagai majelis adjudikasi Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan dibantu oleh {sekretaris} sebagai sekretaris.";
const PAGE3_DECISION_ALTERNATIVE =
  "Demikian diputuskan di dalam rapat pleno Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota pada hari {pleno_hari} tanggal {pleno_tanggal} bulan {pleno_bulan} tahun {pleno_tahun} yang dihadiri oleh {pleno_anggota} masing-masing sebagai Anggota Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan dibacakan di hadapan para pihak serta terbuka untuk umum pada hari {baca_hari} tanggal {baca_tanggal} bulan {baca_bulan} tahun {baca_tahun} oleh {majelis_1}, {majelis_2}, {majelis_3} masing-masing sebagai majelis adjudikasi Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Kota dan {majelis_pengganti} sebagai majelis pengganti serta dibantu oleh {sekretaris} sebagai sekretaris.";

const PAGE3_VARIABLES = [
  "pleno_hari",
  "pleno_tanggal",
  "pleno_bulan",
  "pleno_tahun",
  "pleno_anggota",
  "baca_hari",
  "baca_tanggal",
  "baca_bulan",
  "baca_tahun",
  "majelis_1",
  "majelis_2",
  "majelis_3",
  "sekretaris",
];
const PAGE3_SAMPLE = {
  pleno_hari: "Kamis",
  pleno_tanggal: "15",
  pleno_bulan: "Januari",
  pleno_tahun: "2026",
  pleno_anggota: "Anggota Bawaslu Kota Pasuruan",
  baca_hari: "Kamis",
  baca_tanggal: "15",
  baca_bulan: "Januari",
  baca_tahun: "2026",
  majelis_1: "Majelis Satu",
  majelis_2: "Majelis Dua",
  majelis_3: "Majelis Tiga",
  sekretaris: "Sekretaris Bawaslu",
};

export const PSPP11_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomor = str(data.nomor) || str(data.pspp11_nomor_register);
    return {
      nomor,
      judul: JSON.stringify({ nomor: nomor ? `\n${nomor}` : "" }),
      paragraf_putusan: JSON.stringify({ nomor }),
      paragraf_terima: JSON.stringify({ nomor }),
      pspp11_id_1: str(data.pspp11_id_1),
      pspp11_id_2: str(data.pspp11_id_2),
      pspp11_id_3: str(data.pspp11_id_3),
      pspp11_id_4: str(data.pspp11_id_4),
      pspp11_id_5: str(data.pspp11_id_5),
      pspp11_id_6: str(data.pspp11_id_6),
      pspp11_id_7: str(data.pspp11_id_7),
      pspp11_id_8: str(data.pspp11_id_8),
      pspp11_id_9: str(data.pspp11_id_9),
      pspp11_id_10: str(data.pspp11_id_10),
      paragraf_kuasa: JSON.stringify({
        nomor,
        tanggal: str(data.pspp11_tanggal_permohonan),
        kuasa: str(data.pspp11_kuasa_nama),
      }),
      paragraf_panggilan: JSON.stringify({
        no_panggilan: str(data.pspp11_panggilan_nomor),
        tgl_panggilan: str(data.pspp11_panggilan_tanggal),
        no_terima: str(data.pspp11_terima_nomor),
        tgl_terima: str(data.pspp11_terima_tanggal),
      }),
      paragraf_ketentuan: JSON.stringify({
        pasal: str(data.pspp11_pasal),
        perbawaslu_nomor: str(data.pspp11_perbawaslu_nomor),
        perbawaslu_tahun: str(data.pspp11_perbawaslu_tahun),
      }),
      paragraf_kesimpulan: JSON.stringify({ nomor }),
      paragraf_kesimpulan_list: JSON.stringify({
        pspp11_kesimpulan_1: str(data.pspp11_kesimpulan_1),
        pspp11_kesimpulan_2: str(data.pspp11_kesimpulan_2),
      }),
      paragraf_mengingat: JSON.stringify({
        perbawaslu_nomor: str(data.pspp11_perbawaslu_nomor),
        perbawaslu_tahun: str(data.pspp11_perbawaslu_tahun),
      }),
      paragraf_keputusan: JSON.stringify({
        pleno_hari: str(data.pspp11_pleno_hari),
        pleno_tanggal: str(data.pspp11_pleno_tanggal),
        pleno_bulan: str(data.pspp11_pleno_bulan),
        pleno_tahun: str(data.pspp11_pleno_tahun),
        pleno_anggota: str(data.pspp11_pleno_anggota),
        baca_hari: str(data.pspp11_baca_hari),
        baca_tanggal: str(data.pspp11_baca_tanggal),
        baca_bulan: str(data.pspp11_baca_bulan),
        baca_tahun: str(data.pspp11_baca_tahun),
        majelis_1: str(data.pspp11_majelis_1),
        majelis_2: str(data.pspp11_majelis_2),
        majelis_3: str(data.pspp11_majelis_3),
        majelis_pengganti: str(data.pspp11_majelis_pengganti),
        sekretaris: str(data.pspp11_sekretaris),
      }),
      paragraf_keputusan_pengganti: JSON.stringify({
        pleno_hari: str(data.pspp11_pleno_hari),
        pleno_tanggal: str(data.pspp11_pleno_tanggal),
        pleno_bulan: str(data.pspp11_pleno_bulan),
        pleno_tahun: str(data.pspp11_pleno_tahun),
        pleno_anggota: str(data.pspp11_pleno_anggota),
        baca_hari: str(data.pspp11_baca_hari),
        baca_tanggal: str(data.pspp11_baca_tanggal),
        baca_bulan: str(data.pspp11_baca_bulan),
        baca_tahun: str(data.pspp11_baca_tahun),
        majelis_1: str(data.pspp11_majelis_1),
        majelis_2: str(data.pspp11_majelis_2),
        majelis_3: str(data.pspp11_majelis_3),
        majelis_pengganti: str(data.pspp11_majelis_pengganti),
        sekretaris: str(data.pspp11_sekretaris),
      }),
    };
  },
  fields: [
    [
      {
        name: "s11_garuda",
        type: "image",
        position: { x: 87.05, y: 26.39 },
        width: 34.39,
        height: 36.51,
        content: GARUDA_PANCASILA_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T("s11_instansi", "BADAN PENGAWAS PEMILIHAN UMUM KOTA PASURUAN", 25.44, 76.11, 159.3, {
        align: "center",
      }),
      psppParagraph({
        name: "judul",
        text:
          "PUTUSAN GUGUR PERMOHONAN PIHAK TERKAIT DALAM\n" +
          "PENYELESAIAN SENGKETA PROSES PEMILU Nomor Register:{nomor}",
        variables: ["nomor"],
        sample: { nomor: "\n001/PS.REG/Kota Pasuruan/I/2026" },
        x: 25.44,
        y: baselineTop(87.21, 12, 1.79),
        width: 159.3,
        height: 2 * 7.57 + 0.8,
        lineHeight: 1.79,
        align: "center",
      }),
      T("s11_demi", "DEMI KEADILAN BERDASARKAN KETUHANAN YANG MAHA ESA", 25.44, 105.87, 159.3, {
        align: "center",
      }),

      psppParagraph({
        name: "paragraf_putusan",
        text: PAGE1_LEAD,
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/Kota Pasuruan/I/2026" },
        x: 25.44,
        y: baselineTop(124.6, 12, 1.8),
        width: 159.3,
        height: 4 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),
      psppParagraph({
        name: "paragraf_terima",
        text: PAGE1_RECEIVE,
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/Kota Pasuruan/I/2026" },
        x: 25.44,
        y: baselineTop(158.61, 12, 1.8),
        width: 159.3,
        height: 3 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),

      T("s11_id_1_label", "1. a. Nama Pekerjaan", 31.79, 185.0, 55, { lineHeight: LH_ID }),
      T("s11_id_1_colon", ":", 88.94, 185.0, 2.5, { lineHeight: LH_ID }),
      I("pspp11_id_1", 92.0, 185.0, 92.0),
      ...identityRow(2, "b. Kewarganegaraan", 192.62),
      ...identityRow(3, "c. Alamat", 200.24),
      ...identityRow(4, "d. Nomor Telepon/HP", 207.86),
      ...identityRow(5, "e. Alamat e-mail", 215.48),
      T("s11_id_6_label", "2. a. Nama", 31.79, 223.1, 55, { lineHeight: LH_ID }),
      T("s11_id_6_colon", ":", 88.94, 223.1, 2.5, { lineHeight: LH_ID }),
      I("pspp11_id_6", 92.0, 223.1, 92.0),
      ...identityRow(7, "b. Kewarganegaraan", 230.72),
      ...identityRow(8, "c. Alamat", 238.34),
      ...identityRow(9, "d. Nomor Telepon/HP", 245.96),
      ...identityRow(10, "e Alamat e-mail", 253.58),
    ],
    [
      psppParagraph({
        name: "paragraf_kuasa",
        text: PAGE2_POWER,
        variables: ["nomor", "tanggal", "kuasa"],
        sample: {
          nomor: "001/PS.REG/Kota Pasuruan/I/2026",
          tanggal: "14 Januari 2026",
          kuasa: "Advokat Contoh, S.H.",
        },
        x: 25.44,
        y: baselineTop(40.43, 12, 1.79),
        width: 159.3,
        height: 4 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),
      psppParagraph({
        name: "paragraf_panggilan",
        text: PAGE2_SUMMONS,
        variables: ["no_panggilan", "tgl_panggilan", "no_terima", "tgl_terima"],
        sample: {
          no_panggilan: "001/SP/PSPP/2026",
          tgl_panggilan: "10 Januari 2026",
          no_terima: "002/TT/PSPP/2026",
          tgl_terima: "10 Januari 2026",
        },
        x: 25.44,
        y: baselineTop(74.22, 12, 1.79),
        width: 159.3,
        height: 5 * 7.62 + 0.8,
        lineHeight: 1.79,
      }),
      psppParagraph({
        name: "paragraf_ketentuan",
        text: PAGE2_RULE,
        variables: ["pasal", "perbawaslu_nomor", "perbawaslu_tahun"],
        sample: { pasal: "25", perbawaslu_nomor: "3", perbawaslu_tahun: "2022" },
        x: 25.44,
        y: baselineTop(115.85, 12, 1.8),
        width: 159.3,
        height: 6 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),
      psppParagraph({
        name: "paragraf_kesimpulan",
        text: PAGE2_CONCLUSION,
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/Kota Pasuruan/I/2026" },
        x: 25.44,
        y: baselineTop(165.1, 12, 1.79),
        width: 159.3,
        height: 3 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),
      psppParagraph({
        name: "paragraf_kesimpulan_list",
        text: "1. {pspp11_kesimpulan_1}\n2. {pspp11_kesimpulan_2}",
        variables: ["pspp11_kesimpulan_1", "pspp11_kesimpulan_2"],
        sample: {
          pspp11_kesimpulan_1: "Pihak Terkait tidak hadir dua kali berturut-turut.",
          pspp11_kesimpulan_2: "Pihak Terkait dinyatakan gugur.",
        },
        x: 31.79,
        y: baselineTop(191.33, 12, 1.79),
        width: 152.0,
        height: 2 * 7.57 + 0.8,
        lineHeight: 1.79,
        align: "left",
      }),
      psppParagraph({
        name: "paragraf_mengingat",
        text: PAGE2_REMEMBER,
        variables: ["perbawaslu_nomor", "perbawaslu_tahun"],
        sample: { perbawaslu_nomor: "3", perbawaslu_tahun: "2022" },
        x: 25.44,
        y: baselineTop(214.03, 12, 1.79),
        width: 159.3,
        height: 3 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),
      T("s11_memutuskan", "Memutuskan:", 25.44, 240.42, 159.3, { align: "center" }),
      T("s11_putusan", "Permohonan Pihak Terkait Gugur", 25.44, 249.03, 159.3, {
        align: "center",
      }),
    ],
    [
      psppParagraph({
        name: "paragraf_keputusan",
        text: PAGE3_DECISION,
        variables: PAGE3_VARIABLES,
        sample: PAGE3_SAMPLE,
        x: 25.44,
        y: baselineTop(29.28, 12, 1.8),
        width: 159.3,
        height: 9 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),
      T("s11_atau", "ATAU", 25.44, 101.39, 159.3, { align: "center" }),
      T(
        "s11_majelis_pengganti_label",
        "Jika terdapat majelis pengganti",
        25.44,
        112.54,
        159.3,
        { italic: true },
      ),
      psppParagraph({
        name: "paragraf_keputusan_pengganti",
        text: PAGE3_DECISION_ALTERNATIVE,
        variables: [...PAGE3_VARIABLES, "majelis_pengganti"],
        sample: {
          ...PAGE3_SAMPLE,
          majelis_pengganti: "Majelis Pengganti",
        },
        x: 25.44,
        y: baselineTop(121.9, 12, 1.8),
        width: 159.3,
        height: 10 * 7.62 + 0.8,
        lineHeight: 1.8,
      }),
      T("s11_majelis", "Majelis Adjudikasi", 25.44, 201.63, 159.3, {
        align: "center",
      }),
      T("s11_bawaslu", "Bawaslu Kota Pasuruan", 25.44, 210.98, 159.3, {
        align: "center",
      }),
      T("s11_anggota_kiri", "Anggota Majelis", 38.14, 219.09, 60),
      T("s11_ketua", "Ketua Majelis", 88.94, 219.09, 60),
      T("s11_anggota_kanan", "Anggota Mejelis", 139.74, 219.09, 60),
      T("s11_ttd_kiri", "( Nama dan TTD )", 38.14, 251.55, 60),
      T("s11_ttd_ketua", "( Nama dan TTD )", 88.94, 251.55, 60),
      T("s11_ttd_kanan", "( Nama dan TTD )", 139.74, 251.55, 60),
    ],
    [
      T("s11_sekretaris_label", "Sekretaris", 25.44, 29.28, 80),
      T("s11_sekretaris_ttd", "(nama jelas, NIP dan tanda tangan)", 25.44, 51.84, 120),
    ],
  ],
};
