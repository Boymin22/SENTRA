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

const SAMPLE_ROWS = [
  ["1.", "Formulir Laporan Model B.1", "1 Rangkap"],
  ["2.", "Salinan surat keputusan", "1 Bundel"],
  ["3.", "Dokumentasi foto kegiatan", "1 Lembar"],
];

/**
 * B.3 versi halaman kosong.
 *
 * Seluruh kop, label, dan tabel dibangun sebagai elemen pdfme. Karena
 * basePdf berupa halaman kosong, teks alamat dan tabel dokumen bisa
 * bertambah tinggi dan pindah halaman tanpa terpotong.
 */
export const B3_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankF4(),
  mapInput: (data) => {
    const nomor = str(data.nomor);
    const tempatTanggal = str(data.tempat_tgl_ttd);
    const extraRows = str(data.dokumen_tambahan)
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, index) => {
        const [bentuk, jumlah] = line.split("|").map((part) => part.trim());
        return [`${index + 4}.`, bentuk || line, jumlah || ""];
      });
    const rows = [
      [
        "1.",
        str(data.dok1) || str(data.dok1_bentuk) || "Formulir Laporan Model B.1",
        str(data.dok1_jml) || "1 Rangkap",
      ],
      [
        "2.",
        str(data.bukti_a) || str(data.dok2_bentuk),
        str(data.dok2_jml),
      ],
      [
        "3.",
        str(data.bukti_b) || str(data.dok3_bentuk),
        str(data.dok3_jml),
      ],
      ...extraRows,
    ];

    return {
      ...data,
      nomor: nomor ? `${nomor}*` : "*",
      tempat_tgl_ttd: tempatTanggal ? `${tempatTanggal}***` : "***",
      pelapor_ttd:
        str(data.ttd_pelapor) || str(data.pelapor_nama) || str(data.pelapor),
      penerima: str(data.penerima) || str(data.ttd_penerima),
      tabel_dokumen: JSON.stringify(rows),
    };
  },
  fields: [
    [
      ...headerFields("B.3", 151.4, 44),
    textField(
      "judul",
      "TANDA BUKTI PENYAMPAIAN LAPORAN",
      22,
      37.2,
      171,
      7,
      { bold: true, align: "center" },
    ),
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
    textField("colon_alamat", ":", 107.4, 74.02, 3, 6, { align: "center" }),
    textField("alamat", "", 138.12, 74.02, 50, 12, {
      valign: "top",
      overflow: "expand",
    }),

    textField("label_hp", "No.Telp/HP", 22, 86.29, 84, 6),
    textField("colon_hp", ":", 107.4, 86.29, 3, 6, { align: "center" }),
    textField("hp", "", 138.12, 86.29, 45, 6),

    textField("label_tanggal", "Hari dan Tanggal", 22, 92.85, 84, 6),
    textField("colon_tanggal", ":", 107.4, 92.85, 3, 6, { align: "center" }),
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
      content: JSON.stringify(SAMPLE_ROWS),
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

    textField(
      "keterangan",
      "Keterangan:\n*    diberi nomor penyampaian laporan\n**   diisi sesuai dengan jenis pemilunya\n**   diisi tempat, tanggal, bulan dan tahun",
      22,
      265.2,
      171,
      25,
      { lineHeight: 1.45, valign: "top" },
    ),
    ],
  ],
};
