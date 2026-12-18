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
  } = {},
) {
  const lineHeight = options.lineHeight ?? 1.2;
  return psppText(name, content, x, baselineTop(baseline, 12, lineHeight), width, {
    lineHeight,
    align: options.align,
    height: options.height,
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
    T(`s20_id_${fieldKey}_label`, label, firstX, baseline, 55, {
      lineHeight: LH_ID,
    }),
    T(`s20_id_${fieldKey}_colon`, ":", 88.94, baseline, 2.5, {
      lineHeight: LH_ID,
    }),
    I(`pspp20_id_${fieldKey}`, 92.0, baseline, 92.0),
  ];
}

function parseLines(value: unknown) {
  return str(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const PAGE2_DECISION_VARIABLES = [
  "pspp20_pleno_hari",
  "pspp20_pleno_tanggal",
  "pspp20_pleno_bulan",
  "pspp20_pleno_tahun",
  "pspp20_pleno_anggota",
  "pspp20_baca_hari",
  "pspp20_baca_tanggal",
  "pspp20_baca_bulan",
  "pspp20_baca_tahun",
  "pspp20_majelis_1",
  "pspp20_majelis_2",
  "pspp20_majelis_3",
];
const PAGE2_DECISION_SAMPLE = {
  pspp20_pleno_hari: "Sabtu",
  pspp20_pleno_tanggal: "27",
  pspp20_pleno_bulan: "Mei",
  pspp20_pleno_tahun: "2023",
  pspp20_pleno_anggota: "1) Anggota Satu, 2) Anggota Dua, 3) Anggota Tiga",
  pspp20_baca_hari: "Sabtu",
  pspp20_baca_tanggal: "27",
  pspp20_baca_bulan: "Mei",
  pspp20_baca_tahun: "2023",
  pspp20_majelis_1: "Majelis Satu",
  pspp20_majelis_2: "Majelis Dua",
  pspp20_majelis_3: "Majelis Tiga",
};
const PAGE2_DECISION_1 =
  "Demikian diputuskan di dalam rapat pleno Bawaslu Penanggungan pada hari {pspp20_pleno_hari} tanggal {pspp20_pleno_tanggal} bulan {pspp20_pleno_bulan} tahun {pspp20_pleno_tahun} yang dihadiri oleh {pspp20_pleno_anggota} masing-masing sebagai Anggota Bawaslu Kota Pasuruan dan dibacakan di hadapan para pihak serta terbuka untuk umum pada hari {pspp20_baca_hari} tanggal {pspp20_baca_tanggal} bulan {pspp20_baca_bulan} tahun {pspp20_baca_tahun} oleh {pspp20_majelis_1}, {pspp20_majelis_2}, {pspp20_majelis_3}";

export const PSPP20_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomor = str(data.nomor) || str(data.pspp20_nomor_register);
    const alasanTambahan = parseLines(data.pspp20_alasan_tambahan);
    const alasanList = [
      "1) pemohon mencabut permohonannya",
      ...alasanTambahan.map((line, index) => `${index + 2}) ${line}`),
    ].join("\n");
    const kesimpulanTambahan = parseLines(data.pspp20_kesimpulan_tambahan);
    const kesimpulanList = [
      "1. permohonan penyelesaian Sengketa Proses Pemilu dinyatakan Gugur seluruhnya karena pemohon mencabut permohonanya",
      ...kesimpulanTambahan.map((line, index) => `${index + 2}. ${line}`),
    ].join("\n");
    return {
      nomor,
      s20_judul_nomor: JSON.stringify({ nomor }),
      paragraf_pembuka: JSON.stringify({ nomor }),
      paragraf_menimbang: JSON.stringify({ nomor }),
      pspp20_id_1: str(data.pspp20_id_1),
      pspp20_id_2: str(data.pspp20_id_2),
      pspp20_id_3: str(data.pspp20_id_3),
      pspp20_id_4: str(data.pspp20_id_4),
      pspp20_id_5: str(data.pspp20_id_5),
      pspp20_id_6: str(data.pspp20_id_6),
      pspp20_id_7: str(data.pspp20_id_7),
      pspp20_id_8: str(data.pspp20_id_8),
      paragraf_panggilan_1: JSON.stringify({
        pspp20_panggilan_nomor: str(data.pspp20_panggilan_nomor),
        pspp20_panggilan_tanggal: str(data.pspp20_panggilan_tanggal),
        pspp20_panggilan_bulan: str(data.pspp20_panggilan_bulan),
        pspp20_panggilan_tahun: str(data.pspp20_panggilan_tahun),
      }),
      paragraf_panggilan_2: JSON.stringify({
        pspp20_terima_nomor: str(data.pspp20_terima_nomor),
        pspp20_terima_tanggal: str(data.pspp20_terima_tanggal),
        pspp20_terima_bulan: str(data.pspp20_terima_bulan),
        pspp20_terima_tahun: str(data.pspp20_terima_tahun),
      }),
      pspp20_alasan_list: alasanList,
      pspp20_kesimpulan_list: kesimpulanList,
      paragraf_keputusan_1: JSON.stringify({
        pspp20_pleno_hari: str(data.pspp20_pleno_hari),
        pspp20_pleno_tanggal: str(data.pspp20_pleno_tanggal),
        pspp20_pleno_bulan: str(data.pspp20_pleno_bulan),
        pspp20_pleno_tahun: str(data.pspp20_pleno_tahun),
        pspp20_pleno_anggota: str(data.pspp20_pleno_anggota),
        pspp20_baca_hari: str(data.pspp20_baca_hari),
        pspp20_baca_tanggal: str(data.pspp20_baca_tanggal),
        pspp20_baca_bulan: str(data.pspp20_baca_bulan),
        pspp20_baca_tahun: str(data.pspp20_baca_tahun),
        pspp20_majelis_1: str(data.pspp20_majelis_1),
        pspp20_majelis_2: str(data.pspp20_majelis_2),
        pspp20_majelis_3: str(data.pspp20_majelis_3),
      }),
      paragraf_keputusan_2: JSON.stringify({
        pspp20_sekretaris: str(data.pspp20_sekretaris),
      }),
    };
  },
  fields: [
    [
      {
        name: "s20_garuda",
        type: "image",
        position: { x: 87.05, y: 25.38 },
        width: 34.13,
        height: 37.57,
        content: GARUDA_PANCASILA_LOGO,
        objectFit: "contain",
      } as PdfmeField,
      T(
        "s20_instansi_1",
        "BADAN PENGAWAS PEMILIHAN UMUM BADAN PENGAWAS PEMILIHAN",
        25.4,
        76.11,
        160.02,
        { align: "center" },
      ),
      T(
        "s20_instansi_2",
        "UMUM KOTA PASURUAN",
        25.4,
        83.68,
        160.02,
        { align: "center" },
      ),
      T(
        "s20_judul",
        "PUTUSAN GUGUR PENYELESAIAN SENGKETA PROSES PEMILU",
        25.4,
        94.77,
        160.02,
        { align: "center" },
      ),
      psppParagraph({
        name: "s20_judul_nomor",
        text: "Nomor Register : {nomor}",
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/Kota Pasuruan/I/2026" },
        x: 25.4,
        y: baselineTop(102.34, 12, 1.2),
        width: 160.02,
        height: 5.8,
        lineHeight: 1.2,
        align: "center",
      }),
      T(
        "s20_demi",
        "DEMI KEADILAN BERDASARKAN KETUHANAN YANG MAHA ESA",
        25.4,
        117.48,
        160.02,
        { align: "center" },
      ),

      psppParagraph({
        name: "paragraf_pembuka",
        text:
          "Bawaslu Kabupaten Penanggungan memeriksa dan memutus Permohonan Penyelesaian Sengketa Proses Pemilu dengan Nomor Register {nomor} menjatuhkan putusan sebagai berikut,",
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/K.JI-29/05/2023" },
        x: 25.44,
        y: baselineTop(125.04, 12, 1.79),
        width: 159.25,
        height: 3 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),
      psppParagraph({
        name: "paragraf_menimbang",
        text:
          "Menimbang bahwa Bawaslu Kabupaten Penanggungan telah menerima Permohonan Penyelesaian Sengketa Proses Pemilu dengan Nomor Register {nomor} dari:",
        variables: ["nomor"],
        sample: { nomor: "001/PS.REG/K.JI-29/05/2023" },
        x: 25.44,
        y: baselineTop(151.27, 12, 1.79),
        width: 159.25,
        height: 3 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),

      T("s20_id_1_label", "1. a. Nama", 31.79, 177.5, 55, {
        lineHeight: LH_ID,
      }),
      T("s20_id_1_colon", ":", 88.94, 177.5, 2.5, {
        lineHeight: LH_ID,
      }),
      I("pspp20_id_1", 92.0, 177.5, 92.0),
      ...identityRow(2, "b. Pekerjaan", 185.07),
      ...identityRow(3, "c. Kewarganegaraan", 192.63),
      ...identityRow(4, "d. Alamat", 200.2),
      T("s20_id_5_label", "2. a. Nama", 31.79, 207.77, 55, {
        lineHeight: LH_ID,
      }),
      T("s20_id_5_colon", ":", 88.94, 207.77, 2.5, {
        lineHeight: LH_ID,
      }),
      I("pspp20_id_5", 92.0, 207.77, 92.0),
      ...identityRow(6, "b. Pekerjaan", 215.34),
      ...identityRow(7, "c. Kewarganegaraan", 222.9),
      ...identityRow(8, "d. Alamat", 230.47),

      psppParagraph({
        name: "paragraf_panggilan_1",
        text:
          "Menimbang bahwa pimpinan mediasi/majelis adjudikasi telah memanggil Pemohon atau kuasa hukumnya secara patut dua kali secara berturut-turut sesuai dengan Surat Panggilan Nomor {pspp20_panggilan_nomor} tanggal {pspp20_panggilan_tanggal} Bulan {pspp20_panggilan_bulan} tahun {pspp20_panggilan_tahun} dan tanda terima surat nomor",
        variables: [
          "pspp20_panggilan_nomor",
          "pspp20_panggilan_tanggal",
          "pspp20_panggilan_bulan",
          "pspp20_panggilan_tahun",
        ],
        sample: {
          pspp20_panggilan_nomor: "001/SP/PSPP/2023",
          pspp20_panggilan_tanggal: "10",
          pspp20_panggilan_bulan: "Mei",
          pspp20_panggilan_tahun: "2023",
        },
        x: 32.95,
        y: baselineTop(241.56, 12, 1.79),
        width: 151.8,
        height: 4 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),
    ],
    [
      psppParagraph({
        name: "paragraf_panggilan_2",
        text:
          "{pspp20_terima_nomor} tanggal {pspp20_terima_tanggal} bulan {pspp20_terima_bulan} tahun {pspp20_terima_tahun} namun Pemohon atau kuasa hukumnya tidak hadir dalam proses penyelesaian Sengketa Proses Pemilu.",
        variables: [
          "pspp20_terima_nomor",
          "pspp20_terima_tanggal",
          "pspp20_terima_bulan",
          "pspp20_terima_tahun",
        ],
        sample: {
          pspp20_terima_nomor: "002/TT/PSPP/2023",
          pspp20_terima_tanggal: "10",
          pspp20_terima_bulan: "Mei",
          pspp20_terima_tahun: "2023",
        },
        x: 32.95,
        y: baselineTop(29.28, 12, 1.79),
        width: 151.8,
        height: 3 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),

      psppExpandText(
        "s20_ketentuan",
        "Menimbang bahwa sesuai dengan ketentuan Peraturan Bawaslu Nomor 9 Tahun 2022 tentang Tata Cara Penyelesaian Sengketa Proses Pemilu, permohonan penyelesaian Sengketa Proses Pemilu dinyatakan Gugur karena:",
        32.95,
        baselineTop(55.51, 12, 1.79),
        151.8,
        4 * 7.57 + 0.8,
        { lineHeight: 1.79, align: "justify" },
      ),
      psppExpandText(
        "pspp20_alasan_list",
        "1) pemohon mencabut permohonannya",
        32.95,
        baselineTop(89.31, 12, 1.79),
        153.05,
        3 * 7.57 + 0.8,
        { lineHeight: 1.79 },
      ),

      psppExpandText(
        "s20_bahwa",
        "Bahwa Bawaslu Penanggungan dalam penyelesaian Sengketa Proses Pemilu mengambil kesimpulan sebagai berikut :",
        32.95,
        baselineTop(119.57, 12, 1.79),
        153.05,
        2 * 7.57 + 0.8,
        { lineHeight: 1.79 },
      ),
      psppExpandText(
        "pspp20_kesimpulan_list",
        "1. permohonan penyelesaian Sengketa Proses Pemilu dinyatakan Gugur seluruhnya karena pemohon mencabut permohonanya",
        32.95,
        baselineTop(134.81, 12, 1.8),
        153.05,
        4 * 7.62 + 0.8,
        { lineHeight: 1.8 },
      ),

      psppExpandText(
        "s20_mengingat",
        "Mengingat Undang-Undang Nomor 7 Tahun 2017 tentang Pemilihan Umum juncto Peraturan Bawaslu Nomor 9 Tahun 2022 tentang Tata Cara Penyelesaian Sengketa Proses Pemilu.",
        32.95,
        baselineTop(168.82, 12, 1.79),
        151.83,
        3 * 7.57 + 0.8,
        { lineHeight: 1.79, align: "justify" },
      ),
      T("s20_memutuskan", "Memutuskan:", 25.4, 206.36, 160.02, {
        align: "center",
      }),
      T(
        "s20_putusan",
        "Permohonan Pemohon Gugur",
        25.4,
        213.92,
        160.02,
        { align: "center" },
      ),

      psppParagraph({
        name: "paragraf_keputusan_1",
        text: PAGE2_DECISION_1,
        variables: PAGE2_DECISION_VARIABLES,
        sample: PAGE2_DECISION_SAMPLE,
        x: 25.44,
        y: baselineTop(229.52, 12, 1.79),
        width: 159.25,
        height: 5 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),
    ],
    [
      psppParagraph({
        name: "paragraf_keputusan_2",
        text:
          "masing-masing sebagai majelis adjudikasi Bawaslu Kota Pasuruan dan dibantu oleh {pspp20_sekretaris} sebagai sekretaris.",
        variables: ["pspp20_sekretaris"],
        sample: { pspp20_sekretaris: "Sekretaris Bawaslu" },
        x: 25.44,
        y: baselineTop(29.28, 12, 1.79),
        width: 159.25,
        height: 2 * 7.57 + 0.8,
        lineHeight: 1.79,
      }),
      T(
        "s20_majelis",
        "Majelis Adjudikasi",
        25.44,
        59.2,
        159.25,
        { align: "center" },
      ),
      T(
        "s20_bawaslu",
        "Bawaslu Kota Pasuruan",
        25.44,
        68.54,
        159.25,
        { align: "center" },
      ),
      T("s20_anggota_kiri", "Anggota Majelis", 38.14, 84.79, 60),
      T("s20_ketua", "Ketua Majelis", 88.94, 84.79, 60),
      T("s20_anggota_kanan", "Anggota Majelis", 139.74, 84.79, 60),
      T("s20_ttd_kiri", "(Nama)", 38.14, 106.08, 60),
      T("s20_ttd_ketua", "(Nama)", 88.94, 106.08, 60),
      T("s20_ttd_kanan", "(Nama)", 139.74, 106.08, 60),
      T("s20_sekretaris", "Sekretaris", 37.94, 132.47, 100),
      T(
        "s20_sekretaris_ttd",
        "(nama jelas, NIP dan tanda tangan)",
        37.94,
        160.57,
        145,
      ),
    ],
    [],
  ],
};
