import type { PdfmeDocumentTemplate } from "./types";
import {
  blankF4,
  F4_HEIGHT,
  F4_WIDTH,
  headerFields,
  textField,
  type PdfmeField,
} from "../layout";
import { PDFME_FONT } from "../fonts";

function str(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

const PARAGRAF =
  "Sehubungan dengan laporan yang telah saya sampaikan pada hari {hari_lapor} " +
  "tanggal {tanggal} sebagaimana dimaksud Tanda Bukti Penyampaian Laporan " +
  "Nomor: {nomor} dengan ini saya sebagai Pelapor menyatakan mencabut " +
  "laporan dimaksud dengan alasan {alasan}";

const PARAGRAF_SAMPLE = JSON.stringify({
  hari_lapor: "Rabu",
  tanggal: "14 Januari 2026",
  nomor: "002/TBPL/2026",
  alasan:
    "Pelapor mencabut laporan karena telah menyelesaikan permasalahan secara " +
    "kekeluargaan dan tidak akan melanjutkan proses laporan ini.",
});

/**
 * B.4 versi halaman kosong.
 *
 * Paragraf isi pencabutan memakai multiVariableText dengan overflow
 * `expand`, sehingga alasan yang panjang menambah tinggi paragraf dan
 * mendorong blok tanda tangan ke halaman berikutnya bila perlu.
 */
export const B4_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankF4(),
  pageSize: { width: F4_WIDTH, height: F4_HEIGHT },
  mapInput: (data) => {
    const tempatTanggal = str(data.tempat_tgl_ttd);
    const pelapor =
      str(data.ttd_pelapor) || str(data.pelapor_nama) || str(data.pelapor);
    const nomor = str(data.nomor_tbpl) || str(data.nomor);

    return {
      ...data,
      isi_pencabutan: JSON.stringify({
        hari_lapor: str(data.hari_lapor),
        tanggal: str(data.tanggal) || str(data.tgl_lapor),
        // Tanda ** keterangan menempel pada nomor selama isian masih kosong.
        nomor: nomor || "**",
        alasan: str(data.alasan),
      }),
      tempat_tgl_ttd: tempatTanggal || "***",
      pelapor: pelapor ? `(${pelapor})` : "",
    };
  },
  fields: [
    [
      ...headerFields("B.4", 144.4, 49),
    textField("hal", "Hal: Pencabutan Laporan", 25, 37.1, 90, 6),
    textField("kepada", "Kepada Yth.", 25, 47.7, 60, 6),
    textField(
      "tujuan_1",
      "Ketua Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Bawaslu",
      25,
      54.1,
      171,
      6,
    ),
    textField(
      "tujuan_2",
      "Kabupaten/Kota/Panwaslu Kecamatan/Panwaslu LN*",
      25,
      60.4,
      171,
      6,
    ),
    textField("di_label", "di -", 25, 66.8, 20, 6),
    textField("di_tempat", "", 29.5, 72.56, 60, 6),

    {
      name: "isi_pencabutan",
      type: "multiVariableText",
      text: PARAGRAF,
      variables: ["hari_lapor", "tanggal", "nomor", "alasan"],
      content: PARAGRAF_SAMPLE,
      position: { x: 25, y: 85.3 },
      width: 171,
      height: 32,
      fontSize: 12,
      fontName: PDFME_FONT,
      fontColor: "#000000",
      alignment: "justify",
      verticalAlignment: "top",
      lineHeight: 1.55,
      overflow: "expand",
      required: false,
      readOnly: false,
    } as PdfmeField,

    textField(
      "demikian",
      "Demikian pencabutan ini disampaikan.",
      25,
      118.6,
      171,
      6,
    ),

    textField("tempat_tgl_ttd", "", 125, 131.6, 65, 6, {
      align: "right",
    }),
    textField("label_pelapor", "Pelapor", 136.6, 140, 40, 6, {
      align: "center",
    }),

    {
      name: "kotak_materai",
      type: "rectangle",
      position: { x: 141.5, y: 149.5 },
      width: 28,
      height: 13,
      color: "",
      borderColor: "#000000",
      borderWidth: 0.3,
    } as PdfmeField,
    textField("teks_materai", "Materai 10.000", 141.5, 153.5, 28, 5, {
      align: "center",
      fontSize: 10,
    }),

    textField("pelapor", "", 125, 164.7, 65, 6, { align: "center" }),

    textField(
      "keterangan",
      "Keterangan:\n*     diisi sesuai dengan nama lembaganya.\n**    diisi dengan nomor yang ada pada Tanda Bukti Penyampaian Laporan\n***   diisi tempat, tanggal, bulan, dan tahun",
      25,
      178.1,
      171,
      25,
      { lineHeight: 1.45, valign: "top" },
    ),
    ],
  ],
};
