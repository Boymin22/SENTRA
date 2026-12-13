import type { Plugins } from "@pdfme/common";
import {
  barcodes,
  ellipse,
  image,
  line,
  rectangle,
  signature,
  svg,
  table,
  text,
} from "@pdfme/schemas";

/**
 * Plugin pdfme yang dipakai editor dan generator.
 *
 * Harus sama di kedua sisi supaya field yang ditambahkan lewat editor
 * (tabel, garis, gambar, dan sebagainya) juga ikut tercetak di PDF.
 */
export const PDFME_PLUGINS: Plugins = {
  Text: text,
  Table: table,
  Image: image,
  Signature: signature,
  SVG: svg,
  Line: line,
  Rectangle: rectangle,
  Ellipse: ellipse,
  "QR Code": barcodes.qrcode,
};
