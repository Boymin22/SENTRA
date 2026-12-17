import type { PdfmeDocumentTemplate } from "./types";
import type { PdfmeField } from "../layout";
import { PDFME_FONT_BOOKMAN } from "../fonts";
import {
  PSPP_LINE,
  baselineTop,
  blankPspp,
  psppBox,
  psppExpandText,
  psppInput,
  psppParagraph,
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
    italic?: boolean;
    bold?: boolean;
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
  options: {
    fontSize?: number;
    height?: number;
    align?: "left" | "center" | "right";
  } = {},
) {
  const fontSize = options.fontSize ?? 12;
  return psppInput(name, x, baselineTop(baseline, fontSize, 1.2), width, {
    ...options,
    fontSize,
  });
}

function identityRow(
  fieldKey: number,
  label: string,
  baseline: number,
  options: { italicTail?: string; tailX?: number } = {},
): PdfmeField[] {
  const fields: PdfmeField[] = [];
  if (options.italicTail) {
    fields.push(
      T(`s1_id_${fieldKey}_label`, label, 50.84, baseline, 21),
      T(`s1_id_${fieldKey}_italic`, options.italicTail, options.tailX ?? 71.74, baseline, 18, {
        italic: true,
      }),
    );
  } else {
    fields.push(T(`s1_id_${fieldKey}_label`, label, 50.84, baseline, 50));
  }
  fields.push(
    T(`s1_id_${fieldKey}_colon`, ":", 101.64, baseline, 3),
    I(`pspp1_id_${fieldKey}`, 106.0, baseline, 78),
  );
  return fields;
}

function sectionHeading(
  key: string,
  num: string,
  title: string,
  baseline: number,
): PdfmeField[] {
  return [
    T(`s1_${key}_num`, num, 31.79, baseline, 12),
    T(`s1_${key}_title`, title, 44.49, baseline, 140),
  ];
}

/** Isian bagian II–VIII di halaman 2; kosong = tidak mengambil ruang. */
function sectionContent(name: string, headingBaseline: number): PdfmeField {
  return {
    name,
    type: "text",
    content: "",
    position: { x: 45.44, y: baselineTop(headingBaseline) + 4.1 },
    width: 139.3,
    height: 0.3,
    fontSize: 12,
    fontName: PDFME_FONT_BOOKMAN,
    fontColor: "#000000",
    alignment: "justify",
    verticalAlignment: "top",
    lineHeight: 1.2,
    overflow: "expand",
    required: false,
    readOnly: false,
  } as PdfmeField;
}

function daftarKuasa(data: Record<string, unknown>) {
  const names = [
    str(data.pspp1_kuasa_1) || str(data.kuasa_1),
    str(data.pspp1_kuasa_2) || str(data.kuasa_2),
    str(data.pspp1_kuasa_3) || str(data.kuasa_3),
  ].filter(Boolean);
  return names.map((name, index) => `${index + 1}. ${name}`).join("\n");
}

export const PSPP1_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const namaPemohon =
      str(data.pelapor) || str(data.pspp1_id_1) || str(data.nama) || "";
    const namaKuasa =
      str(data.pspp1_nama_kuasa_hukum) ||
      str(data.pspp1_kuasa_1) ||
      str(data.kuasa_1);
    return {
      nomor: str(data.nomor),
      baris_lampiran: JSON.stringify({ lampiran: str(data.lampiran) }),
      pspp1_id_1: namaPemohon,
      pspp1_id_2: str(data.pspp1_id_2),
      pspp1_id_3: str(data.pspp1_id_3),
      pspp1_id_4: str(data.pspp1_id_4),
      pspp1_id_5: str(data.pspp1_id_5),
      pspp1_id_6: str(data.pspp1_id_6),
      pspp1_id_7: str(data.pspp1_id_7),
      pspp1_id_8: str(data.pspp1_id_8),
      pspp1_id_9: str(data.pspp1_id_9),
      pspp1_id_10: str(data.pspp1_id_10),
      paragraf_bertindak: JSON.stringify({
        pspp1_partai: str(data.pspp1_partai),
        pspp1_surat_kuasa_nomor: str(data.pspp1_surat_kuasa_nomor),
        pspp1_surat_kuasa_tanggal: str(data.pspp1_surat_kuasa_tanggal),
      }),
      pspp1_kuasa_list: daftarKuasa(data),
      paragraf_advokat: JSON.stringify({
        pspp1_advokat_kedudukan: str(data.pspp1_advokat_kedudukan),
        pspp1_advokat_alamat: str(data.pspp1_advokat_alamat),
        pspp1_advokat_telp: str(data.pspp1_advokat_telp),
        pspp1_advokat_nomor: str(data.pspp1_advokat_nomor),
        pspp1_advokat_email: str(data.pspp1_advokat_email),
      }),
      paragraf_objek: JSON.stringify({
        pspp1_objek_nomor: str(data.pspp1_objek_nomor),
        pspp1_objek_tahun: str(data.pspp1_objek_tahun),
        pspp1_objek_tentang: str(data.pspp1_objek_tentang),
        pspp1_objek_tanggal: str(data.pspp1_objek_tanggal),
      }),
      paragraf_termohon: JSON.stringify({
        pspp1_termohon_kedudukan: str(data.pspp1_termohon_kedudukan),
        pspp1_termohon_alamat: str(data.pspp1_termohon_alamat),
        pspp1_termohon_telp: str(data.pspp1_termohon_telp),
      }),
      pspp1_bagian_2: str(data.pspp1_bagian_2),
      pspp1_bagian_3: str(data.pspp1_bagian_3),
      pspp1_bagian_4: str(data.pspp1_bagian_4),
      pspp1_bagian_5: str(data.pspp1_bagian_5),
      pspp1_bagian_6: str(data.pspp1_bagian_6),
      pspp1_bagian_7: str(data.pspp1_bagian_7),
      pspp1_bagian_8: str(data.pspp1_bagian_8),
      pspp1_kota_tanggal:
        tanggalTanpaKota(data.pspp1_kota_tanggal) ||
        tanggalTanpaKota(data.tanggal),
      pspp1_nama_pemohon: str(data.pspp1_nama_pemohon) || namaPemohon,
      pspp1_nama_kuasa_hukum: namaKuasa,
    };
  },
  fields: [
    [
      // Judul & kepala surat
      T(
        "s1_judul_daftar",
        "DAFTAR FORMULIR DALAM PENYELESAIAN SENGKETA PROSE PEMILU",
        27.94,
        29.26,
        154,
        { align: "center" },
      ),
      T(
        "s1_judul",
        "PERMOHONAN PENYELESAIAN SENGKETA PROSES PEMILU",
        37.41,
        52.19,
        140,
      ),

      T("s1_nomor_label", "Nomor", 37.41, 62.25, 22),
      T("s1_nomor_colon", ":", 62.85, 62.25, 3),
      I("nomor", 65.56, 62.25, 112),

      psppParagraph({
        name: "baris_lampiran",
        text: "Lampiran    : {lampiran} dokumen",
        variables: ["lampiran"],
        sample: { lampiran: "1 berkas" },
        x: 37.41,
        y: baselineTop(67.4),
        width: 100,
        height: PSPP_LINE + 0.6,
        align: "left",
      }),

      T("s1_perihal_label", "Perihal", 37.41, 72.28, 22),
      T("s1_perihal_colon", ":", 62.85, 72.28, 3),
      T(
        "s1_perihal_isi1",
        "Permohonan Penyelesaian Sengketa Proses Pemilu",
        65.56,
        72.28,
        120,
      ),
      T(
        "s1_perihal_isi2",
        "terkait Keputusan KPU Kota Pasuruan",
        65.44,
        77.36,
        120,
      ),

      T("s1_kepada1", "Kepada", 37.41, 87.44, 60),
      T("s1_kepada2", "Yth. Ketua Bawaslu Kota Pasuruan", 37.41, 92.59, 100),
      T("s1_kepada3", "Di Pasuruan", 37.41, 97.47, 60),

      // I. Identitas
      ...sectionHeading("sec1", "I.", "IDENTITAS PEMOHON DAN TERMOHON", 107.63),
      T("s1_id1_num", "1.", 44.49, 112.71, 6),
      ...identityRow(1, "a. Nama Pekerjaan", 112.71),
      ...identityRow(2, "b. Kewarganegaraan", 117.79),
      ...identityRow(3, "c. Alamat", 122.87),
      ...identityRow(4, "d. Nomor Telepen/HP", 127.95),
      ...identityRow(5, "e. Alamat ", 133.03, {
        italicTail: "e-mail",
        tailX: 71.74,
      }),
      T("s1_id2_num", "2.", 44.49, 138.11, 6),
      ...identityRow(6, "a. Nama Pekerjaan", 138.11),
      ...identityRow(7, "b. Kewarganegaraan", 143.19),
      ...identityRow(8, "c. Alamat", 148.27),
      ...identityRow(9, "d. Nomor Telepon/HP", 153.35),
      ...identityRow(10, "e. Alamat ", 158.43, {
        italicTail: "e-mail",
        tailX: 71.75,
      }),

      // Paragraf bertindak
      psppParagraph({
        name: "paragraf_bertindak",
        text:
          "Dalam hal ini bertindak untuk dan atas namanya sendiri/Partai\n" +
          "Politik {pspp1_partai} sebagai Bakal Calon Peserta Pemilu/ Calon Peserta\n" +
          "Pemilu/ Peserta Pemilu yang dirugikan secara langsung\n" +
          "akibat dikeluarkannya Keputusan KPU Kota Pasuruan dalam hal\n" +
          "ini berdasarkan Surat Kuasa Khusus Nomor {pspp1_surat_kuasa_nomor} tanggal {pspp1_surat_kuasa_tanggal}\n" +
          "memberikan Kuasa kepada :",
        variables: [
          "pspp1_partai",
          "pspp1_surat_kuasa_nomor",
          "pspp1_surat_kuasa_tanggal",
        ],
        sample: {
          pspp1_partai: "Partai Contoh",
          pspp1_surat_kuasa_nomor: "01/SK/2026",
          pspp1_surat_kuasa_tanggal: "10 Januari 2026",
        },
        x: 45.44,
        y: baselineTop(163.97),
        width: 139.3,
        height: 6 * PSPP_LINE + 0.6,
      }),

      psppExpandText(
        "pspp1_kuasa_list",
        "1. Kuasa Satu\n2. Kuasa Dua",
        45.44,
        baselineTop(194.91),
        139.3,
        3 * PSPP_LINE + 0.6,
      ),

      psppParagraph({
        name: "paragraf_advokat",
        text:
          "Semuanya adalah Advokat sebagai Penerima Kuasa, yang\n" +
          "berkedudukan di {pspp1_advokat_kedudukan} dengan alamat {pspp1_advokat_alamat}, nomor\n" +
          "telepon/HP {pspp1_advokat_telp}, nomor {pspp1_advokat_nomor}, alamat\n" +
          "email {pspp1_advokat_email} baik sendiri-sendiri atau bersama-sama bertindak untuk\n" +
          "dan atas nama Pemberi Kuasa selanjutnya disebut PEMOHON.",
        variables: [
          "pspp1_advokat_kedudukan",
          "pspp1_advokat_alamat",
          "pspp1_advokat_telp",
          "pspp1_advokat_nomor",
          "pspp1_advokat_email",
        ],
        sample: {
          pspp1_advokat_kedudukan: "Kota Pasuruan",
          pspp1_advokat_alamat: "Jl. Advokat No. 7",
          pspp1_advokat_telp: "0812-0000-3333",
          pspp1_advokat_nomor: "01/ADV/2026",
          pspp1_advokat_email: "advokat@example.com",
        },
        x: 45.44,
        y: baselineTop(210.15),
        width: 139.3,
        height: 5 * PSPP_LINE + 0.6,
      }),

      psppParagraph({
        name: "paragraf_objek",
        text:
          "Dalam hal ini mengajukan Permohonan penyelesaian Sengketa\n" +
          "Proses Pemilu terkait Keputusan KPU Kota Pasuruan berupa\n" +
          "Surat Keputusan/Berita Acara Nomor {pspp1_objek_nomor} Tahun {pspp1_objek_tahun} tentang {pspp1_objek_tentang}\n" +
          "tanggal {pspp1_objek_tanggal}",
        variables: [
          "pspp1_objek_nomor",
          "pspp1_objek_tahun",
          "pspp1_objek_tentang",
          "pspp1_objek_tanggal",
        ],
        sample: {
          pspp1_objek_nomor: "123/KPU/2026",
          pspp1_objek_tahun: "2026",
          pspp1_objek_tentang: "Keputusan penetapan peserta Pemilu",
          pspp1_objek_tanggal: "5 Januari 2026",
        },
        x: 45.44,
        y: baselineTop(240.21),
        width: 139.3,
        height: 4 * PSPP_LINE + 0.6,
      }),
    ],
    [
      // Halaman 2
      T("s1_terhadap", "Terhadap", 45.44, 34.36, 60),

      psppParagraph({
        name: "paragraf_termohon",
        text:
          "KPU Kota Pasuruan yang berkedudukan di {pspp1_termohon_kedudukan} dengan\n" +
          "alamat {pspp1_termohon_alamat} nomor telepon {pspp1_termohon_telp} selanjutnya disebut TERMOHON.",
        variables: [
          "pspp1_termohon_kedudukan",
          "pspp1_termohon_alamat",
          "pspp1_termohon_telp",
        ],
        sample: {
          pspp1_termohon_kedudukan: "Kota Pasuruan",
          pspp1_termohon_alamat: "Jl. Termohon No. 2, Kota Pasuruan",
          pspp1_termohon_telp: "0812-0000-2222",
        },
        x: 45.44,
        y: baselineTop(44.52),
        width: 139.3,
        height: 2 * PSPP_LINE + 0.6,
      }),

      ...sectionHeading(
        "sec2",
        "II.",
        "KEWENANGAN      BAWASLU KOTA PASURUAN",
        64.75,
      ),
      sectionContent("pspp1_bagian_2", 64.75),
      ...sectionHeading("sec3", "III.", "KEDUDUKAN HUKUM PEMOHON", 69.83),
      sectionContent("pspp1_bagian_3", 69.83),
      ...sectionHeading("sec4", "IV.", "KEDUDUKAN HUKUM TERMOHON", 74.91),
      sectionContent("pspp1_bagian_4", 74.91),
      ...sectionHeading(
        "sec5",
        "V.",
        "TENGGAT WAKTU PENGAJUAN PERMOHONAN",
        79.99,
      ),
      sectionContent("pspp1_bagian_5", 79.99),
      ...sectionHeading("sec6", "VI.", "POKOK PERMOHONAN", 85.07),
      sectionContent("pspp1_bagian_6", 85.07),
      ...sectionHeading("sec7", "VII.", "ALASAN PERMOHONAN", 90.15),
      sectionContent("pspp1_bagian_7", 90.15),
      ...sectionHeading(
        "sec8",
        "VIII.",
        "PETITUM (hal-hal yang dimohonkan Pemohon)",
        95.23,
      ),
      sectionContent("pspp1_bagian_8", 95.23),

      T(
        "s1_demikian",
        "Demikianlah permohonan Pemohon disampaikan, dengan harapan\n" +
          "Majelis Adjudikasi dapat segera memeriksa dan memutus\n" +
          "permohonan ini dengan seadil-adilnya.",
        30.44,
        105.46,
        154.25,
        { align: "justify", height: 3 * PSPP_LINE + 0.6 },
      ),

      T("s1_pasuruan", "Pasuruan,", 127.04, 130.16, 26),
      I("pspp1_kota_tanggal", 149.0, 130.16, 44.0),

      T("s1_hormat", "Hormat kami,", 43.13, 140.11, 80),
      T(
        "s1_pemohon_kuasa",
        "PEMOHON /KUASA HUKUM PEMOHON",
        42.95,
        145.26,
        120,
      ),

      T("s1_sig_kiri_judul", "PEMOHON", 63.54, 155.13, 42),
      T("s1_sig_kanan_judul", "KUASA HUKUM", 127.04, 155.13, 42),
      I("pspp1_nama_pemohon", 63.54, 160.07, 42),
      I("pspp1_nama_kuasa_hukum", 127.04, 160.07, 42),

      psppBox("s1_kotak_meterai", 60.96, 162.33, 33.92, 15.93),
      T("s1_meterai", "Meterai 10.000", 63.54, 173.13, 30, {
        fontSize: 9,
        height: 4.2,
      }),
      T("s1_ttd_kiri", "( tanda tangan )", 63.54, 182.99, 42),
      T("s1_ttd_kanan", "( tanda tangan )", 127.04, 182.99, 42),
    ],
  ],
};
