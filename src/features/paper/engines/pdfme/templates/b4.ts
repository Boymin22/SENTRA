import type { Template } from "@pdfme/common";

export interface PdfmeDocumentTemplate {
  /** PDF blangko bersih tanpa nilai isian. */
  basePdfUrl: string;
  /** Ubah data formulir menjadi nilai field pdfme. */
  mapInput?: (data: Record<string, unknown>) => Record<string, unknown>;
  fields: Template["schemas"][number];
}

/**
 * Template pdfme B.4 — Pencabutan Laporan.
 *
 * Koordinat dalam milimeter, dihitung dari kertas F4 215 x 330 mm.
 * Base PDF berasal dari formulir HTML yang dibersihkan nilai isiannya,
 * sehingga garis, kop, dan teks resmi tetap vektor.
 *
 * CATATAN PERCOBAAN:
 * Base PDF ini masih memiliki sisa tata letak dari nilai contoh (mis.
 * celah justify dan titik sisa). Field `alasan` juga hanya cocok untuk
 * teks pendek; teks panjang akan menumpuk karena halaman pdfme dengan
 * basePdf kustom bersifat fixed dan tidak mengalir seperti HTML.
 * Template ini belum layak dipakai produksi.
 */
export const B4_PDFME_TEMPLATE: PdfmeDocumentTemplate = {
  basePdfUrl: "/paper-templates/B4/base.pdf",
  mapInput: (data) => ({
    ...data,
    pelapor: data.ttd_pelapor || data.pelapor_nama || data.pelapor || "",
  }),
  fields: [
    {
      name: "di_tempat",
      type: "text",
      position: { x: 29.5, y: 72.56 },
      width: 40,
      height: 6,
      fontSize: 12,
      lineHeight: 1.35,
      fontColor: "#000000",
      alignment: "left",
      verticalAlignment: "middle",
    },
    {
      name: "hari_lapor",
      type: "text",
      position: { x: 166.03, y: 85.26 },
      width: 22,
      height: 6,
      fontSize: 12,
      lineHeight: 1.35,
      fontColor: "#000000",
      alignment: "left",
      verticalAlignment: "middle",
    },
    {
      name: "tanggal",
      type: "text",
      position: { x: 25.26, y: 92.67 },
      width: 30,
      height: 6,
      fontSize: 12,
      lineHeight: 1.35,
      fontColor: "#000000",
      alignment: "left",
      verticalAlignment: "middle",
    },
    {
      name: "nomor",
      type: "text",
      position: { x: 25.26, y: 100.07 },
      width: 40,
      height: 6,
      fontSize: 12,
      lineHeight: 1.35,
      fontColor: "#000000",
      alignment: "left",
      verticalAlignment: "middle",
    },
    {
      name: "alasan",
      type: "text",
      position: { x: 73.51, y: 107.48 },
      width: 120,
      height: 6,
      fontSize: 12,
      lineHeight: 1.35,
      fontColor: "#000000",
      alignment: "left",
      verticalAlignment: "middle",
    },
    {
      name: "tempat_tgl_ttd",
      type: "text",
      position: { x: 132.66, y: 131.08 },
      width: 55,
      height: 6,
      fontSize: 12,
      lineHeight: 1.35,
      fontColor: "#000000",
      alignment: "center",
      verticalAlignment: "middle",
    },
    {
      name: "pelapor",
      type: "text",
      position: { x: 141.84, y: 164.2 },
      width: 40,
      height: 6,
      fontSize: 12,
      lineHeight: 1.35,
      fontColor: "#000000",
      alignment: "center",
      verticalAlignment: "middle",
    },
  ],
};
