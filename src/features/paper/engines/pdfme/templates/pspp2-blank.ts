import type { PdfmeDocumentTemplate } from "./types";
import type { PdfmeField } from "../layout";
import {
  PSPP_LINE,
  baselineTop,
  blankPspp,
  psppBox,
  psppExpandText,
  psppInput,
  psppText,
  str,
  tanggalTanpaKota,
} from "./pspp-layout";

function T(
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    fontSize?: number;
    height?: number;
    align?: "left" | "center" | "right" | "justify";
    lineHeight?: number;
    underline?: boolean;
  } = {},
) {
  const fontSize = options.fontSize ?? 12;
  const lineHeight = options.lineHeight ?? 1.2;
  return psppText(name, content, x, baselineTop(baseline, fontSize, lineHeight), width, {
    ...options,
    fontSize,
    lineHeight,
  });
}

function I(
  name: string,
  x: number,
  baseline: number,
  width: number,
  options: { align?: "left" | "center" | "right"; height?: number } = {},
) {
  return psppInput(name, x, baselineTop(baseline), width, options);
}

function pemberiBlock(
  prefix: "p1" | "p2",
  number: string,
  rows: Array<{ key: string; label: string; baseline: number; namaField?: string }>,
): PdfmeField[] {
  const fields: PdfmeField[] = [
    T(`s2_${prefix}_num`, number, 31.59, rows[0].baseline, 6),
  ];
  for (const row of rows) {
    fields.push(
      T(`s2_${prefix}_${row.key}_label`, row.label, 37.94, row.baseline, 38.2),
      T(`s2_${prefix}_${row.key}_colon`, ":", 76.24, row.baseline, 3),
    );
    if (row.namaField) {
      fields.push(I(row.namaField, 79.8, row.baseline, 104));
    }
  }
  return fields;
}

function daftarPenerimaKuasa(data: Record<string, unknown>) {
  const names = [
    str(data.pspp2_kuasa_1) || str(data.pspp2_penerima_kuasa),
    str(data.pspp2_kuasa_2) || str(data.pspp2_penerima_kuasa_2),
    str(data.pspp2_kuasa_3) || str(data.pspp2_penerima_kuasa_3),
  ].filter(Boolean);
  return names.map((name, index) => `${index + 1}. ${name}`).join("\n");
}

export const PSPP2_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => ({
    nomor: str(data.nomor) || str(data.pspp2_nomor),
    pspp2_p1_nama:
      str(data.pelapor) || str(data.pspp2_p1_nama) || str(data.pspp2_val_1),
    pspp2_p1_jabatan:
      str(data.pspp2_p1_jabatan) || "Ketua Umum/Ketua Partai Politik",
    pspp2_p1_ttl: str(data.pspp2_p1_ttl) || str(data.pspp2_val_2),
    pspp2_p1_wn: str(data.pspp2_p1_wn) || str(data.pspp2_val_3),
    pspp2_p1_pekerjaan: str(data.pspp2_p1_pekerjaan) || str(data.pspp2_val_4),
    pspp2_p1_alamat: str(data.pspp2_p1_alamat) || str(data.pspp2_val_5),
    pspp2_p2_nama: str(data.pspp2_p2_nama) || str(data.pspp2_val_6),
    pspp2_p2_jabatan:
      str(data.pspp2_p2_jabatan) || "Ketua Umum/Ketua Partai Politik",
    pspp2_p2_ttl: str(data.pspp2_p2_ttl) || str(data.pspp2_val_7),
    pspp2_p2_wn: str(data.pspp2_p2_wn) || str(data.pspp2_val_8),
    pspp2_p2_pekerjaan: str(data.pspp2_p2_pekerjaan) || str(data.pspp2_val_9),
    pspp2_p2_alamat: str(data.pspp2_p2_alamat) || str(data.pspp2_val_10),
    pspp2_kuasa_list: daftarPenerimaKuasa(data),
    pspp2_alamat_kantor: str(data.pspp2_alamat_kantor),
    pspp2_kota_tanggal:
      tanggalTanpaKota(data.pspp2_kota_tanggal) ||
      tanggalTanpaKota(data.tanggal),
  }),
  fields: [
    [
      T("s2_judul", "SURAT KUASA KHUSUS", 75.43, 29.74, 60, {
        align: "center",
        underline: true,
      }),
      T("s2_nomor_label", "Nomor", 96.15, 34.89, 14.5),
      I("nomor", 111.2, 34.89, 72),

      T("s2_intro", "Yang bertandatangan di bawah ini, kami:", 27.94, 44.96, 140),

      ...pemberiBlock("p1", "1.", [
        { key: "nama", label: "Nama", baseline: 49.71, namaField: "pspp2_p1_nama" },
        { key: "jabatan", label: "Jabatan", baseline: 54.65, namaField: "pspp2_p1_jabatan" },
        { key: "ttl", label: "Tempat/Tgl Lahir", baseline: 59.58, namaField: "pspp2_p1_ttl" },
        { key: "wn", label: "Warga Negara", baseline: 64.52, namaField: "pspp2_p1_wn" },
        { key: "pekerjaan", label: "Pekerjaan", baseline: 69.46, namaField: "pspp2_p1_pekerjaan" },
        { key: "alamat", label: "Alamat", baseline: 74.4, namaField: "pspp2_p1_alamat" },
      ]),
      ...pemberiBlock("p2", "2.", [
        { key: "nama", label: "Nama", baseline: 79.34, namaField: "pspp2_p2_nama" },
        { key: "jabatan", label: "Jabatan", baseline: 84.28, namaField: "pspp2_p2_jabatan" },
        { key: "ttl", label: "Tempat/Tgl Lahir", baseline: 89.22, namaField: "pspp2_p2_ttl" },
        { key: "wn", label: "Warga Negara", baseline: 94.16, namaField: "pspp2_p2_wn" },
        { key: "pekerjaan", label: "Pekerjaan", baseline: 99.1, namaField: "pspp2_p2_pekerjaan" },
        { key: "alamat", label: "Alamat", baseline: 104.03, namaField: "pspp2_p2_alamat" },
      ]),

      T(
        "s2_selanjutnya",
        "Selanjutnya disebut sebagai Pemberi Kuasa. Dalam hal ini Pemberi Kuasa\n" +
          "memberi Kuasa dalam proses penyelesaian Sengketa Proses Pemilu di\n" +
          "Bawaslu Kota Pasuruan kepada :",
        27.94,
        114.3,
        156.77,
        { align: "justify", height: 3 * PSPP_LINE + 0.6 },
      ),

      psppExpandText(
        "pspp2_kuasa_list",
        "1. Kuasa Satu\n2. Kuasa Dua\n3. Kuasa Tiga",
        88.21,
        baselineTop(130.0),
        80,
        3 * PSPP_LINE + 0.6,
      ),

      T(
        "s2_advokat_label",
        "Advokat/Konsultan Hukum beralamat kantor di",
        59.25,
        150.32,
        105,
      ),
      I("pspp2_alamat_kantor", 56.0, 155.47, 107.0, { align: "center" }),

      T(
        "s2_untuk_atas_nama",
        "Untuk dan atas nama Pemberi Kuasa, mewakili dan/atau mendampingi\n" +
          "Pemberi Kuasa dalam proses penyelesaian Sengketa Proses Pemilu pada\n" +
          "proses pengajuan Permohonan dan Adjudikasi serta mendampingi dalam\n" +
          "proses Mediasi di Bawaslu Kota Pasuruan",
        27.94,
        165.28,
        156.77,
        { align: "justify", height: 4 * PSPP_LINE + 0.6 },
      ),

      T(
        "s2_untuk_itu",
        "Untuk itu kepada Penerima Kuasa, baik sendiri dan bersama-sama kami\n" +
          "beri hak:",
        27.94,
        190.75,
        156.77,
        { height: 2 * PSPP_LINE + 0.6 },
      ),

      // Butir pertama
      T("s2_bullet1_dash", "-", 27.94, 200.55, 4),
      T(
        "s2_bullet1_teks",
        "Untuk dan atas nama Pemberi Kuasa mewakili, menghadap,\n" +
          "menemui dan berbicara serta mendampingi dalam proses pengajuan\n" +
          "Permohonan dan adjudikasi penyelesaian Sengketa Proses\n" +
          "Pemilu di Bawaslu Kota Pasuruan",
        34.29,
        200.55,
        150.4,
        { align: "justify", height: 4 * PSPP_LINE + 0.6 },
      ),

      // Butir kedua
      T("s2_bullet2_dash", "-", 27.94, 220.87, 4),
      T(
        "s2_bullet2_teks",
        "Untuk mendampingi Pemberi Kuasa dalam proses Mediasi\n" +
          "penyelesaian Sengketa Proses Pemilu di Bawaslu Kota\n" +
          "Pasuruan",
        34.29,
        220.87,
        150.4,
        { align: "justify", height: 3 * PSPP_LINE + 0.6 },
      ),

      // Butir ketiga
      T("s2_bullet3_dash", "-", 27.94, 236.11, 4),
      T(
        "s2_bullet3_teks",
        "Untuk mengajukan, membuat dan menandatangani segala\n" +
          "surat-surat, memberi dan meminta keterangan-keterangan,\n" +
          "mengajukan saksi/ahli, dan mengajukan bukti-bukti surat yang pada\n" +
          "pokoknya mengerjakan segala sesuatu yang dipandang baik dan perlu\n" +
          "dalam urusan tersebut, guna kepentingan Pemberi Kuasa dan\n" +
          "tidak bertentangan dengan peraturan perundang-undangan ;",
        34.29,
        236.11,
        150.4,
        { align: "justify", height: 6 * PSPP_LINE + 0.6 },
      ),
    ],
    [
      // Halaman 2
      T(
        "s2_hak_substitusi",
        "Surat Kuasa ini diberikan dengan Hak Substitusi baik sebagian\n" +
          "maupun seluruhnya kepada orang lain apabila sedang berhalangan.",
        34.29,
        29.28,
        150.4,
        { align: "justify", height: 2 * PSPP_LINE + 0.6 },
      ),

      T("s2_pasuruan", "Pasuruan,", 127.04, 44.52, 26),
      I("pspp2_kota_tanggal", 149.0, 44.52, 44.0),

      T("s2_pemberi_kuasa", "Pemberi Kuasa", 50.84, 59.76, 50),
      T("s2_penerima_kuasa", "Penerima Kuasa", 127.04, 59.76, 50),

      psppBox("s2_kotak_ttd", 50.11, 62.74, 33.92, 15.93),

      T("s2_ttd_pemberi", "( Tanda Tangan )", 50.84, 85.16, 50),
      T("s2_ttd_penerima", "( Tanda Tangan )", 127.04, 85.16, 50),
    ],
  ],
};
