import type { PdfmeDocumentTemplate } from "./types";
import {
  blankF4,
  F4_HEIGHT,
  F4_WIDTH,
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
 * Koordinat vertikal (mm dari tepi atas halaman).
 *
 * Jarak antarbaris identitas 5 mm dan "Dokumen:" 10 mm di bawah baris
 * terakhir mengikuti naskah Perbawaslu 7/2022. Ruang tanda tangan dibuat
 * 12 mm (label 9,5 mm di bawah nama) dan blok Keterangan 19,5 mm di
 * bawah label supaya rapat seperti naskah resmi.
 *
 * Field di bawah `tabel` sengaja ditulis dengan angka "mentah" yang
 * mengandaikan tinggi tabel 34 mm. pdfme mengganti tinggi itu dengan
 * tinggi baris sebenarnya lalu menggeser semua field di bawahnya, jadi
 * jaraknya dari tepi bawah tabel selalu tetap berapa pun jumlah baris.
 */
const Y = {
  judul: 37.2,
  nomor: 42.3,
  telahDiterima: 51.8,
  nama: 56.8,
  ttl: 61.8,
  alamat: 66.8,
  // Sengaja 6,2 mm di bawah alamat: alamat bisa jadi dua baris sehingga
  // baris HP tetap ±5,8 mm dari baris terakhir alamat.
  hp: 73.0,
  tanggal: 78.0,
  waktu: 83.0,
  dokumen: 93.0,
  tabel: 98.6,
  catatan: 134.3,
  tempatTgl: 149.6,
  diterimaOleh: 159.6,
  namaTtd: 171.6,
  labelTtd: 181.1,
  keterangan: 200.6,
} as const;

/** Tinggi field teks satu baris (teks 12 pt tetap muat). */
const ROW = 6;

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
    pageSize: { width: F4_WIDTH, height: F4_HEIGHT },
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
            : nomor || "*",
        // Tanda bintang keterangan hanya tampil selama isian masih kosong.
        tempat_tgl_ttd: tempatTanggal || "***",
        pelapor_ttd:
          str(data.ttd_pelapor) || str(data.pelapor_nama) || str(data.pelapor),
        penerima: str(data.penerima) || str(data.ttd_penerima),
        tabel_dokumen: JSON.stringify(rows),
      };
    },
    fields: [
      [
        ...headerFields(config.model, config.headerBoxX, config.headerBoxWidth),
        textField("judul", config.judul, 22, Y.judul, 171, 7, {
          bold: true,
          align: "center",
        }),
        textField("nomor_label", "NOMOR:", 83.1, Y.nomor, 18.5, ROW, {
          bold: true,
        }),
        textField("nomor", "", 102.14, Y.nomor, 45, ROW),
        textField(
          "telah_diterima",
          "Telah diterima dari",
          22,
          Y.telahDiterima,
          60,
          ROW,
        ),

        textField("label_nama", "Nama", 22, Y.nama, 84, ROW),
        textField("colon_nama", ":", 107.4, Y.nama, 3, ROW, {
          align: "center",
        }),
        textField("pelapor", "", 138.12, Y.nama, 48, ROW),

        textField("label_ttl", "Tempat Tanggal Lahir", 22, Y.ttl, 84, ROW),
        textField("colon_ttl", ":", 107.4, Y.ttl, 3, ROW, {
          align: "center",
        }),
        textField("ttl", "", 138.12, Y.ttl, 50, ROW),

        textField("label_alamat", "Alamat", 22, Y.alamat, 84, ROW),
        textField("colon_alamat", ":", 107.4, Y.alamat, 3, ROW, {
          align: "center",
        }),
        // Alamat satu baris memakai tinggi ROW; bila lebih panjang, pdfme
        // menambah tinggi field dan menggeser baris di bawahnya.
        textField("alamat", "", 138.12, Y.alamat, 50, ROW, {
          valign: "top",
          overflow: "expand",
        }),

        textField("label_hp", "No.Telp/HP", 22, Y.hp, 84, ROW),
        textField("colon_hp", ":", 107.4, Y.hp, 3, ROW, { align: "center" }),
        textField("hp", "", 138.12, Y.hp, 45, ROW),

        textField("label_tanggal", "Hari dan Tanggal", 22, Y.tanggal, 84, ROW),
        textField("colon_tanggal", ":", 107.4, Y.tanggal, 3, ROW, {
          align: "center",
        }),
        textField("tanggal", "", 138.12, Y.tanggal, 50, ROW),

        textField("label_waktu", "Waktu", 22, Y.waktu, 84, ROW),
        textField("colon_waktu", ":", 107.4, Y.waktu, 3, ROW, {
          align: "center",
        }),
        textField("waktu", "", 138.12, Y.waktu, 30, ROW),

        textField("label_dokumen", "Dokumen:", 22, Y.dokumen, 40, ROW),

        {
          name: "tabel_dokumen",
          type: "table",
          position: { x: 24.8, y: Y.tabel },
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
          Y.catatan,
          171,
          14,
          { align: "justify", lineHeight: 1.35 },
        ),

        textField("tempat_tgl_ttd", "", 135, Y.tempatTgl, 60, ROW, {
          align: "right",
        }),

        textField("diterima_oleh", "Diterima oleh,", 22, Y.diterimaOleh, 45, ROW),

        textField("penerima", "", 46.89, Y.namaTtd, 60, ROW, {
          align: "center",
        }),
        textField("pelapor_ttd", "", 136.58, Y.namaTtd, 60, ROW, {
          align: "center",
        }),
        textField("label_penerima", "Penerima Laporan", 46.89, Y.labelTtd, 60, ROW, {
          align: "center",
        }),
        textField("label_pelapor", "Pelapor", 136.58, Y.labelTtd, 60, ROW, {
          align: "center",
        }),

        textField("keterangan", config.keterangan, 22, Y.keterangan, 171, 25, {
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
