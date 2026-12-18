import type { PdfmeField } from "../layout";
import type { PdfmeDocumentTemplate } from "./types";
import { BAWASLU_PSPP_LOGO } from "./logo";
import {
  baselineTop,
  blankPspp,
  psppInput,
  psppParagraph,
  psppText,
  str,
} from "./pspp-layout";

function T(
  name: string,
  content: string,
  x: number,
  baseline: number,
  width: number,
  options: {
    fontSize?: number;
    lineHeight?: number;
    height?: number;
    align?: "left" | "center" | "right" | "justify";
    underline?: boolean;
    italic?: boolean;
  } = {},
) {
  const fontSize = options.fontSize ?? 12;
  const lineHeight = options.lineHeight ?? 1.2;
  return psppText(
    name,
    content,
    x,
    baselineTop(baseline, fontSize, lineHeight),
    width,
    {
      fontSize,
      lineHeight,
      align: options.align,
      height: options.height,
      underline: options.underline,
      italic: options.italic,
    },
  );
}

function I(
  name: string,
  x: number,
  baseline: number,
  width: number,
  lineHeight = 1.2,
) {
  return psppInput(name, x, baselineTop(baseline, 12, lineHeight), width, {
    lineHeight,
  });
}

function rowField(
  label: string,
  labelName: string,
  colonName: string,
  fieldName: string,
  baseline: number,
  labelWidth: number,
) {
  return [
    T(labelName, label, 40.45, baseline, labelWidth, { lineHeight: 1.2 }),
    T(colonName, ":", 76.24, baseline, 2.5, { lineHeight: 1.2 }),
    I(fieldName, 80.0, baseline, 104.0, 1.2),
  ];
}

export const PSPP13_BLANK_TEMPLATE: PdfmeDocumentTemplate = {
  basePdf: blankPspp(),
  mapInput: (data) => {
    const nomorRegister =
      str(data.pspp13_nomor_register) || str(data.nomor);
    return {
      nomor: str(data.nomor),
      lampiran: str(data.lampiran),
      perihal: str(data.perihal),
      pspp13_kepada: str(data.pspp13_kepada),
      pspp13_di: str(data.pspp13_di),
      paragraf_pembuka: JSON.stringify({
        pspp13_instansi:
          str(data.pspp13_instansi) ||
          "Badan Pengawas Pemilihan Umum/Badan Pengawas Pemilihan Umum Provinsi/Badan Pengawas Pemilihan Umum Kabupaten/Kota",
        pspp13_nama: str(data.pspp13_nama),
        nomor_register: nomorRegister,
      }),
      pspp13_hari_tanggal: str(data.pspp13_hari_tanggal),
      pspp13_waktu: str(data.pspp13_waktu),
      pspp13_tempat: str(data.pspp13_tempat),
      pspp13_agenda: str(data.pspp13_agenda),
    };
  },
  fields: [
    [
      {
        name: "s13_logo",
        type: "image",
        position: { x: 25.4, y: 26.05 },
        width: 77.61,
        height: 20.25,
        content: BAWASLU_PSPP_LOGO,
        objectFit: "contain",
      } as PdfmeField,

      T("s13_nomor_label", "Nomor", 35.44, 56.22, 26),
      T("s13_nomor_colon", ":", 63.54, 56.22, 2.5),
      I("nomor", 66.5, 56.22, 118.0),
      T("s13_lampiran_label", "Lampiran", 35.44, 61.3, 26),
      T("s13_lampiran_colon", ":", 63.54, 61.3, 2.5),
      I("lampiran", 66.5, 61.3, 118.0),
      T("s13_perihal_label", "Perihal", 35.44, 66.38, 26),
      T("s13_perihal_colon", ":", 63.54, 66.38, 2.5),
      I("perihal", 66.5, 66.38, 118.0),

      T("s13_kepada", "Kepada", 35.44, 80.06, 20),
      T("s13_yht_label", "Yht", 35.44, 85.14, 10),
      I("pspp13_kepada", 45.0, 85.14, 134.0),
      T("s13_di_label", "Di", 35.44, 90.22, 6),
      I("pspp13_di", 41.5, 90.22, 137.5),

      psppParagraph({
        name: "paragraf_pembuka",
        text:
          "  {pspp13_instansi} dengan ini memanggil {pspp13_nama} sebagai Pemohon/Termohon/Pihak Terkait dalam Permohonan Penyelesaian Sengketa Proses Pemilu yang telah didaftar dalam Buku Register Penyelesaian Sengketa Proses Pemilu dengan Nomor Register {nomor_register} untuk menghadiri mediasi/adjudikasi penyelesaian Sengketa Proses Pemilu yang akan diselenggarakan pada :",
        variables: ["pspp13_instansi", "pspp13_nama", "nomor_register"],
        sample: {
          pspp13_instansi: "Badan Pengawas Pemilihan Umum Kota Pasuruan",
          pspp13_nama: "Pemohon Contoh",
          nomor_register: "001/PS.REG/Kota Pasuruan/I/2026",
        },
        x: 35.44,
        y: baselineTop(103.91, 12, 1.2),
        width: 145.3,
        height: 9 * 5.08 + 0.8,
        lineHeight: 1.2,
      }),

      ...rowField(
        "hari/tanggal",
        "s13_hari_label",
        "s13_hari_colon",
        "pspp13_hari_tanggal",
        153.16,
        33,
      ),
      ...rowField(
        "waktu",
        "s13_waktu_label",
        "s13_waktu_colon",
        "pspp13_waktu",
        158.24,
        33,
      ),
      ...rowField(
        "tempat",
        "s13_tempat_label",
        "s13_tempat_colon",
        "pspp13_tempat",
        163.32,
        33,
      ),
      ...rowField(
        "agenda",
        "s13_agenda_label",
        "s13_agenda_colon",
        "pspp13_agenda",
        168.4,
        33,
      ),

      T(
        "s13_penutup",
        "Demikian panggilan ini disampaikan.",
        35.44,
        202.41,
        145.3,
      ),

      T(
        "s13_sig_1",
        "Sekjen/Deputi/Kepala Biro/Kepala",
        105.45,
        220.82,
        82,
        { fontSize: 11 },
      ),
      T(
        "s13_sig_2",
        "Sekretariat/ Kepala Bagian/ Kepala",
        105.45,
        226.17,
        82,
        { fontSize: 11 },
      ),
      T("s13_sig_3", "Subbagian),", 105.45, 231.51, 82, {
        fontSize: 11,
      }),
      T("s13_sig_ttd", "Ttd", 105.45, 240.38, 82, { fontSize: 11 }),
      T("s13_sig_nama", "(Nama Lengkap)", 105.45, 254.6, 82, {
        fontSize: 11,
        underline: true,
      }),
      T("s13_sig_nip", "NIP", 105.45, 259.94, 82, { fontSize: 11 }),
    ],
  ],
};
