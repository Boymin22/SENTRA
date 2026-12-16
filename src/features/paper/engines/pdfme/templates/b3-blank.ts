import type { PdfmeDocumentTemplate } from "./types";
import {
  blankF4,
  headerFields,
  tableStyles,
  textField,
  type PdfmeField,
} from "../layout";

function str(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export interface B3BlankConfig {
  /** Kode model untuk kotak kop, mis. "B.3" atau "B.3.1". */
  model: string;
  judul: string;
  keterangan: string;
  /** Baris contoh tabel dokumen (dipakai Designer & pratinjau kosong). */
  sampleRows: string[][];
  /** Isian bawaan baris dokumen pertama bila formulir dikosongkan. */
  defaultDok1: string;
  defaultDok1Jml: string;
  /** Posisi dan lebar kotak kop agar teks model muat. */
  headerBoxX: number;
  headerBoxWidth: number;
  /**
   * Cetak tanda bintang pada nomor. Dimatikan untuk B.3.1 karena
   * keterangannya ditampilkan di panel kiri Input Laporan.
   */
  nomorBintang?: boolean;
}

/**
 * B.3 / B.3.1 versi halaman kosong.
 *
 * Seluruh kop, label, dan tabel dibangun sebagai elemen pdfme. Karena
 * basePdf berupa halaman kosong, teks alamat dan tabel dokumen bisa
 * bertambah tinggi dan pindah halaman tanpa terpotong.
 */
export function createB3BlankTemplate(
  config: B3BlankConfig,
): PdfmeDocumentTemplate {
  return {
    basePdf: blankF4(),
    mapInput: (data) => {
      const nomor = str(data.nomor);
      const tempatTanggal = str(data.tempat_tgl_ttd);
      const extraRows = str(data.dokumen_tambahan)
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [bentuk, jumlah] = line.split("|").map((part) => part.trim());
          return [bentuk || line, jumlah || ""];
        });
      // Baris yang kosong tidak dicetak supaya penomoran tetap rapat.
      const rows = [
        [
          str(data.dok1) || str(data.dok1_bentuk) || config.defaultDok1,
          str(data.dok1_jml) || config.defaultDok1Jml,
        ],
        [
          str(data.bukti_a) || str(data.dok2_bentuk),
          str(data.dok2_jml),
        ],
        [
          str(data.bukti_b) || str(data.dok3_bentuk),
          str(data.dok3_jml),
        ],
        ...extraRows,
      ]
        .filter(([bentuk]) => bentuk)
        .map(([bentuk, jumlah], index) => [`${index + 1}.`, bentuk, jumlah]);

      return {
        ...data,
        nomor:
          config.nomorBintang === false
            ? nomor
            : nomor
              ? `${nomor}*`
              : "*",
        tempat_tgl_ttd: tempatTanggal ? `${tempatTanggal}***` : "***",
        pelapor_ttd:
          str(data.ttd_pelapor) || str(data.pelapor_nama) || str(data.pelapor),
        penerima: str(data.penerima) || str(data.ttd_penerima),
        tabel_dokumen: JSON.stringify(rows),
      };
    },
    fields: [
      [
        ...headerFields(config.model, config.headerBoxX, config.headerBoxWidth),
        textField("judul", config.judul, 22, 37.2, 171, 7, {
          bold: true,
          align: "center",
        }),
        textField("nomor_label", "NOMOR:", 83.1, 43.75, 18.5, 6, {
          bold: true,
        }),
        textField("nomor", "", 102.14, 43.75, 45, 6),
        textField("telah_diterima", "Telah diterima dari", 22, 54.1, 60, 6),

        textField("label_nama", "Nama", 22, 60.9, 84, 6),
        textField("colon_nama", ":", 107.4, 60.9, 3, 6, { align: "center" }),
        textField("pelapor", "", 138.12, 60.9, 48, 6),

        textField("label_ttl", "Tempat Tanggal Lahir", 22, 67.46, 84, 6),
        textField("colon_ttl", ":", 107.4, 67.46, 3, 6, { align: "center" }),
        textField("ttl", "", 138.12, 67.46, 50, 6),

        textField("label_alamat", "Alamat", 22, 74.02, 84, 6),
        textField("colon_alamat", ":", 107.4, 74.02, 3, 6, {
          align: "center",
        }),
        textField("alamat", "", 138.12, 74.02, 50, 12, {
          valign: "top",
          overflow: "expand",
        }),

        textField("label_hp", "No.Telp/HP", 22, 86.29, 84, 6),
        textField("colon_hp", ":", 107.4, 86.29, 3, 6, { align: "center" }),
        textField("hp", "", 138.12, 86.29, 45, 6),

        textField("label_tanggal", "Hari dan Tanggal", 22, 92.85, 84, 6),
        textField("colon_tanggal", ":", 107.4, 92.85, 3, 6, {
          align: "center",
        }),
        textField("tanggal", "", 138.12, 92.85, 50, 6),

        textField("label_waktu", "Waktu", 22, 99.41, 84, 6),
        textField("colon_waktu", ":", 107.4, 99.41, 3, 6, {
          align: "center",
        }),
        textField("waktu", "", 138.12, 99.41, 30, 6),

        textField("label_dokumen", "Dokumen:", 22, 110.2, 40, 6),

        {
          name: "tabel_dokumen",
          type: "table",
          position: { x: 24.8, y: 117.5 },
          width: 160.5,
          height: 34,
          content: JSON.stringify(config.sampleRows),
          showHead: true,
          // repeatHead dimatikan karena pdfme 6.2.8 menumpuk baris lanjutan
          // dengan header berulang saat tabel pecah ke halaman berikutnya.
          repeatHead: false,
          head: ["No.", "Bentuk Dokumen", "Jumlah"],
          headWidthPercentages: [9, 69, 22],
          ...tableStyles(),
          columnStyles: {
            alignment: { "0": "center", "2": "center" },
          },
          required: false,
          readOnly: false,
        } as PdfmeField,

        textField(
          "catatan_pemilu",
          "Terkait dengan Laporan dugaan pelanggaran Pemilu DPR/DPD/DPRD Provinsi/DPRD Kabupaten/Kota atau Pemilu Presiden dan Wakil Presiden.**",
          22,
          153.2,
          171,
          14,
          { align: "justify", lineHeight: 1.35 },
        ),

        textField("tempat_tgl_ttd", "", 135, 170.12, 60, 6, {
          align: "right",
        }),

        textField("diterima_oleh", "Diterima oleh,", 22, 179.2, 45, 6),

        textField("penerima", "", 46.89, 223.02, 60, 6, { align: "center" }),
        textField("pelapor_ttd", "", 136.58, 223.02, 60, 6, {
          align: "center",
        }),
        textField("label_penerima", "Penerima Laporan", 46.89, 241.6, 60, 6, {
          align: "center",
        }),
        textField("label_pelapor", "Pelapor", 136.58, 241.6, 60, 6, {
          align: "center",
        }),

        textField("keterangan", config.keterangan, 22, 265.2, 171, 25, {
          lineHeight: 1.45,
          valign: "top",
        }),
      ],
    ],
  };
}

const B3_SAMPLE_ROWS = [
  ["1.", "Formulir Laporan Model B.1", "1 Rangkap"],
  ["2.", "Salinan surat keputusan", "1 Bundel"],
  ["3.", "Dokumentasi foto kegiatan", "1 Lembar"],
];

export const B3_BLANK_TEMPLATE: PdfmeDocumentTemplate = createB3BlankTemplate({
  model: "B.3",
  judul: "TANDA BUKTI PENYAMPAIAN LAPORAN",
  keterangan:
    "Keterangan:\n*    diberi nomor penyampaian laporan\n**   diisi sesuai dengan jenis pemilunya\n**   diisi tempat, tanggal, bulan dan tahun",
  sampleRows: B3_SAMPLE_ROWS,
  defaultDok1: "Formulir Laporan Model B.1",
  defaultDok1Jml: "1 Rangkap",
  headerBoxX: 151.4,
  headerBoxWidth: 44,
});
