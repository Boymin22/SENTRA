import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { generate } from "@pdfme/generator";
import type { Template } from "@pdfme/common";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { PDFME_PLUGINS } from "../../src/features/paper/engines/pdfme/plugins";
import {
  PDFME_FONT,
  PDFME_FONT_BOLD,
  PDFME_FONT_BOOKMAN,
  PDFME_FONT_BOOKMAN_DEMI,
  PDFME_FONT_BOOKMAN_ITALIC,
  PDFME_FONT_SERIF,
  PDFME_FONT_SERIF_BOLD,
} from "../../src/features/paper/engines/pdfme/fonts";
import { PDFME_TEMPLATES } from "../../src/features/paper/engines/pdfme/templates";
import { getPaperSample } from "../../src/features/paper/dev/paper-samples";

function loadFonts() {
  const fontDir = path.join(process.cwd(), "public", "fonts");
  const read = (name: string) =>
    new Uint8Array(fs.readFileSync(path.join(fontDir, name)));
  return {
    [PDFME_FONT]: {
      data: read("LiberationSans-Regular.ttf"),
      fallback: true,
    },
    [PDFME_FONT_BOLD]: { data: read("LiberationSans-Bold.ttf") },
    [PDFME_FONT_SERIF]: { data: read("LiberationSerif-Regular.ttf") },
    [PDFME_FONT_SERIF_BOLD]: { data: read("LiberationSerif-Bold.ttf") },
    [PDFME_FONT_BOOKMAN]: { data: read("URWBookman-Light.otf") },
    [PDFME_FONT_BOOKMAN_DEMI]: { data: read("URWBookman-Demi.otf") },
    [PDFME_FONT_BOOKMAN_ITALIC]: {
      data: read("URWBookman-LightItalic.otf"),
    },
  };
}

const FONTS = loadFonts();

/** Bangun PDF seperti generatePdfmeBlob: gabungan defaultContent + mapInput. */
async function buildPdf(model: string, data: Record<string, unknown>) {
  const definition = PDFME_TEMPLATES[model];
  expect(definition, `template ${model} terdaftar`).toBeTruthy();
  const fields = definition.fields;
  const defaultContent = Object.fromEntries(
    fields
      .flat()
      .filter(
        (field) =>
          typeof field.content === "string" && field.content.length > 0,
      )
      .map((field) => [field.name, field.content as string]),
  );
  const mapped = definition.mapInput ? definition.mapInput(data) : data;
  const template: Template = {
    basePdf: definition.basePdf!,
    schemas: fields,
  };
  return generate({
    template,
    inputs: [{ ...defaultContent, ...mapped } as Record<string, string>],
    plugins: PDFME_PLUGINS,
    options: { font: FONTS },
  });
}

/** Ekstrak teks PDF per baris (dikelompokkan berdasarkan posisi y). */
async function pdfLines(bytes: Uint8Array) {
  const doc = await getDocument({
    data: new Uint8Array(bytes),
    useSystemFonts: true,
  }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const rows: Array<{
      y: number;
      parts: Array<{ x: number; s: string }>;
    }> = [];
    for (const item of content.items) {
      if (!("str" in item)) continue;
      const y = item.transform[5];
      const x = item.transform[4];
      const row = rows.find((entry) => Math.abs(entry.y - y) <= 2);
      if (row) {
        row.parts.push({ x, s: item.str });
      } else {
        rows.push({ y, parts: [{ x, s: item.str }] });
      }
    }
    pages.push(
      rows
        .map((row) =>
          row.parts
            .sort((a, b) => a.x - b.x)
            .map((part) => part.s)
            .join(""),
        )
        .join("\n"),
    );
  }
  await doc.cleanup();
  return pages;
}

const mapped = (model: string, data: Record<string, unknown>) => {
  const template = PDFME_TEMPLATES[model];
  expect(template, `template ${model} terdaftar`).toBeTruthy();
  expect(template.mapInput, `template ${model} punya mapInput`).toBeTruthy();
  return template.mapInput!(data) as Record<string, string>;
};

test("aturan bintang: field kosong mempertahankan bintang, terisi menghilangkannya", () => {
  // B.1 — bintang hanya pada field nomor_bintang.
  expect(mapped("B1", {}).nomor_bintang).toBe("*");
  const b1Filled = mapped("B1", { nomor: "001/LP/2026" });
  expect(b1Filled.nomor).toBe("001/LP/2026");
  expect(b1Filled.nomor_bintang).toBe("");
  const b1Drive = mapped("B1", {
    bukti_a: "Foto dokumentasi",
    bukti_a_drive: "https://drive.google.com/drive/folders/abc",
  });
  expect(b1Drive.bukti_a).toBe(
    "Foto dokumentasi — https://drive.google.com/drive/folders/abc",
  );
  const b1DriveOnly = mapped("B1", {
    bukti_a_drive: "https://drive.google.com/file/d/xyz/view",
  });
  expect(b1DriveOnly.bukti_a).toBe(
    "https://drive.google.com/file/d/xyz/view",
  );

  // B.3 — bintang menempel pada nomor dan tempat/tanggal.
  const b3Blank = mapped("B3", {});
  expect(b3Blank.nomor).toBe("*");
  expect(b3Blank.tempat_tgl_ttd).toBe("***");
  const b3Filled = mapped("B3", {
    nomor: "002/TBPL/2026",
    tempat_tgl_ttd: "Pasuruan, 14 Januari 2026",
  });
  expect(b3Filled.nomor).toBe("002/TBPL/2026");
  expect(b3Filled.tempat_tgl_ttd).toBe("Pasuruan, 14 Januari 2026");

  // B.3.1 — nomor memang tanpa bintang sejak awal, tempat/tanggal sama.
  const b31Blank = mapped("B3_1", {});
  expect(b31Blank.nomor).toBe("");
  expect(b31Blank.tempat_tgl_ttd).toBe("***");
  const b31Filled = mapped("B3_1", {
    nomor: "002/TBPL/2026",
    tempat_tgl_ttd: "Pasuruan, 14 Januari 2026",
  });
  expect(b31Filled.nomor).toBe("002/TBPL/2026");
  expect(b31Filled.tempat_tgl_ttd).toBe("Pasuruan, 14 Januari 2026");

  // B.4 — ** pada paragraf dan *** pada tempat/tanggal.
  const b4Blank = mapped("B4", {});
  expect(JSON.parse(b4Blank.isi_pencabutan).nomor).toBe("**");
  expect(b4Blank.tempat_tgl_ttd).toBe("***");
  const b4Filled = mapped("B4", {
    nomor: "002/TBPL/2026",
    tempat_tgl_ttd: "Pasuruan, 15 Januari 2026",
  });
  expect(JSON.parse(b4Filled.isi_pencabutan).nomor).toBe("002/TBPL/2026");
  expect(b4Filled.tempat_tgl_ttd).toBe("Pasuruan, 15 Januari 2026");

  // PSPP 1 — penanda bintang dan titik-titik tidak dicetak sama sekali.
  const p1Blank = mapped("PSPP1", {});
  expect(p1Blank.nomor).toBe("");
  expect(JSON.parse(p1Blank.paragraf_bertindak)).toMatchObject({
    pspp1_partai: "",
    pspp1_surat_kuasa_tanggal: "",
  });
  const p1Filled = mapped("PSPP1", {
    nomor: "001/PSPP/KOTA/2026",
    pspp1_partai: "Partai Contoh",
    pspp1_surat_kuasa_tanggal: "10 Januari 2026",
  });
  expect(p1Filled.nomor).toBe("001/PSPP/KOTA/2026");
  expect(JSON.parse(p1Filled.paragraf_bertindak)).toMatchObject({
    pspp1_partai: "Partai Contoh",
    pspp1_surat_kuasa_tanggal: "10 Januari 2026",
  });

  // PSPP 2 — tidak ada placeholder titik/bintang; jabatan memakai bawaan bersih.
  const p2Blank = mapped("PSPP2", {});
  expect(p2Blank.nomor).toBe("");
  expect(p2Blank.pspp2_p1_jabatan).toBe("Ketua Umum/Ketua Partai Politik");
  expect(p2Blank.pspp2_p2_jabatan).toBe("Ketua Umum/Ketua Partai Politik");
  expect(p2Blank.pspp2_kuasa_list).toBe("");
  expect(p2Blank.pspp2_kota_tanggal).toBe("");

  const p2Filled = mapped("PSPP2", {
    nomor: "001/SK/PSPP/2026",
    pspp2_kota_tanggal: "14 Januari 2026",
    pspp2_p1_jabatan: "Ketua Umum DPC Partai Contoh",
    pspp2_kuasa_1: "Advokat Contoh Satu, S.H.",
    pspp2_alamat_kantor: "Jl. Advokat No. 7, Kota Pasuruan",
  });
  expect(p2Filled.nomor).toBe("001/SK/PSPP/2026");
  expect(p2Filled.pspp2_p1_jabatan).toBe("Ketua Umum DPC Partai Contoh");
  expect(p2Filled.pspp2_kota_tanggal).toBe("14 Januari 2026");
  expect(p2Filled.pspp2_kuasa_list).toBe("1. Advokat Contoh Satu, S.H.");
  expect(p2Filled.pspp2_alamat_kantor).toBe("Jl. Advokat No. 7, Kota Pasuruan");

  // PSPP 3 — tabel tidak membawa bintang/titik instruksi.
  const p3Blank = mapped("PSPP3", {});
  expect(p3Blank.nomor).toBe("");
  expect(p3Blank.pspp3_nama_list).toBe("");
  expect(p3Blank.tabel_dokumen).not.toContain("*");
  expect(JSON.parse(p3Blank.tabel_dokumen)).toHaveLength(11);

  // PSPP 7 — nomor dan identitas bersih tanpa bintang/titik.
  const p7Blank = mapped("PSPP7", {});
  expect(p7Blank.nomor).toBe("");
  expect(p7Blank.pspp7_id_1).toBe("");
  expect(JSON.parse(p7Blank.paragraf_pembuka)).toMatchObject({
    pspp7_tanggal: "",
    pspp7_bulan: "",
    pspp7_tahun: "",
    pspp7_nomor_tanda_terima: "",
  });
  const p7Filled = mapped("PSPP7", {
    nomor: "001/PS.PNM.(ONL/LG)/001/I/2026",
    pspp7_tanggal: "16",
    pspp7_bulan: "Januari",
    pspp7_tahun: "2026",
    pspp7_kota_tanggal: "Pasuruan, 16 Januari 2026",
  });
  expect(p7Filled.nomor).toBe("001/PS.PNM.(ONL/LG)/001/I/2026");
  expect(JSON.parse(p7Filled.paragraf_pembuka)).toMatchObject({
    pspp7_tanggal: "16",
    pspp7_bulan: "Januari",
    pspp7_tahun: "2026",
    pspp7_nomor_tanda_terima: "001/PS.PNM.(ONL/LG)/001/I/2026",
  });
  expect(p7Filled.pspp7_kota_tanggal).toBe("16 Januari 2026");

  // PSPP 10 — tabel alat bukti dibangun dari baris "nama | keterangan".
  const p10Blank = mapped("PSPP10", {});
  expect(p10Blank.nomor).toBe("");
  expect(JSON.parse(p10Blank.tabel_alat_bukti)).toHaveLength(5);
  expect(JSON.stringify(JSON.parse(p10Blank.tabel_alat_bukti))).not.toContain(
    "*",
  );
  const p10Filled = mapped("PSPP10", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp10_di: "Kota Pasuruan",
    pspp10_alat_bukti: "Formulir Permohonan | Asli\nKTP | Fotokopi",
  });
  expect(JSON.parse(p10Filled.tabel_alat_bukti)).toEqual([
    ["1", "Formulir Permohonan", "Asli"],
    ["2", "KTP", "Fotokopi"],
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ]);

  // PSPP 11 — seluruh isian mengikuti data formulir.
  const p11Blank = mapped("PSPP11", {});
  expect(p11Blank.nomor).toBe("");
  expect(JSON.parse(p11Blank.paragraf_ketentuan)).toMatchObject({
    pasal: "",
    perbawaslu_nomor: "",
    perbawaslu_tahun: "",
  });
  expect(JSON.parse(p11Blank.paragraf_keputusan_pengganti)).toMatchObject({
    pleno_hari: "",
    majelis_pengganti: "",
  });
  const p11Filled = mapped("PSPP11", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp11_id_1: "Pihak Terkait Contoh",
    pspp11_pasal: "25",
    pspp11_perbawaslu_nomor: "3",
    pspp11_perbawaslu_tahun: "2022",
    pspp11_majelis_pengganti: "Majelis Pengganti",
  });
  expect(p11Filled.nomor).toBe("001/PS.REG/Kota Pasuruan/I/2026");
  expect(p11Filled.pspp11_id_1).toBe("Pihak Terkait Contoh");
  expect(JSON.parse(p11Filled.paragraf_ketentuan)).toMatchObject({
    pasal: "25",
    perbawaslu_nomor: "3",
    perbawaslu_tahun: "2022",
  });
  expect(JSON.parse(p11Filled.paragraf_keputusan_pengganti)).toMatchObject({
    majelis_pengganti: "Majelis Pengganti",
  });

  // PSPP 12 — status dan nomor register mengikuti data formulir.
  const p12Blank = mapped("PSPP12", {});
  expect(p12Blank.nomor).toBe("");
  expect(JSON.parse(p12Blank.paragraf_status).pspp12_status).toBe(
    "diterima/tidak dapat diterima",
  );
  const p12Filled = mapped("PSPP12", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp12_tanggal: "16",
    pspp12_bulan: "Januari",
    pspp12_tahun: "2026",
    pspp12_status: "tidak dapat diterima",
    pspp12_kota_tanggal: "Pasuruan, 16 Januari 2026",
  });
  expect(p12Filled.nomor).toBe("001/PS.REG/Kota Pasuruan/I/2026");
  expect(JSON.parse(p12Filled.paragraf_pembuka)).toMatchObject({
    pspp12_tanggal: "16",
    pspp12_bulan: "Januari",
    pspp12_tahun: "2026",
    nomor_register: "001/PS.REG/Kota Pasuruan/I/2026",
  });
  expect(JSON.parse(p12Filled.paragraf_status).pspp12_status).toBe(
    "tidak dapat diterima",
  );
  expect(p12Filled.pspp12_kota_tanggal).toBe("16 Januari 2026");

  // PSPP 13 — surat panggilan dengan register fallback ke nomor surat.
  const p13Blank = mapped("PSPP13", {});
  expect(p13Blank.nomor).toBe("");
  expect(JSON.parse(p13Blank.paragraf_pembuka)).toMatchObject({
    pspp13_nama: "",
    nomor_register: "",
  });
  const p13Filled = mapped("PSPP13", {
    nomor: "001/SP/PSPP/I/2026",
    pspp13_nama: "Pemohon Contoh",
    pspp13_instansi: "Badan Pengawas Pemilihan Umum Kota Pasuruan",
    pspp13_hari_tanggal: "Senin, 19 Januari 2026",
  });
  expect(p13Filled.nomor).toBe("001/SP/PSPP/I/2026");
  expect(JSON.parse(p13Filled.paragraf_pembuka)).toMatchObject({
    pspp13_instansi: "Badan Pengawas Pemilihan Umum Kota Pasuruan",
    pspp13_nama: "Pemohon Contoh",
    nomor_register: "001/SP/PSPP/I/2026",
  });
  expect(p13Filled.pspp13_hari_tanggal).toBe("Senin, 19 Januari 2026");

  // PSPP 14 — tabel jadwal dibangun dari baris berpemisah |.
  const p14Blank = mapped("PSPP14", {});
  expect(JSON.parse(p14Blank.pspp14_jadwal)).toEqual([
    ["1", "", "", "", "", ""],
    ["2", "", "", "", "", ""],
    ["dst", "", "", "", "", ""],
  ]);
  const p14Filled = mapped("PSPP14", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp14_jadwal: "Senin, 19 Januari 2026 | 10.00 WIB | Majelis | Awal | Kantor",
  });
  expect(JSON.parse(p14Filled.pspp14_jadwal)).toEqual([
    ["1", "Senin, 19 Januari 2026", "10.00 WIB", "Majelis", "Awal", "Kantor"],
  ]);

  // PSPP 15 & 16 — pilihan sumpah/berjanji diselaraskan dengan kalimat penutup.
  const p15Blank = mapped("PSPP15", {});
  expect(JSON.parse(p15Blank.paragraf_pembuka).pspp15_sumpah).toBe(
    "bersumpah/berjanji",
  );
  expect(JSON.parse(p15Blank.paragraf_penutup).pspp15_janji_noun).toBe(
    "sumpah/janji",
  );
  const p15Filled = mapped("PSPP15", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp15_nama: "Ahli Contoh, S.H.",
    pspp15_sumpah: "bersumpah",
    pspp15_agama: "Islam",
  });
  expect(JSON.parse(p15Filled.paragraf_pembuka)).toMatchObject({
    pspp15_nama: "Ahli Contoh, S.H.",
    pspp15_sumpah: "bersumpah",
    pspp15_agama: "Islam",
    nomor_register: "001/PS.REG/Kota Pasuruan/I/2026",
  });
  expect(JSON.parse(p15Filled.paragraf_penutup).pspp15_janji_noun).toBe(
    "sumpah",
  );
  expect(JSON.parse(p15Filled.s15_saya_janji).pspp15_sumpah).toBe(
    "bersumpah",
  );

  const p16Filled = mapped("PSPP16", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp16_nama: "Saksi Contoh",
    pspp16_sumpah: "berjanji",
  });
  expect(JSON.parse(p16Filled.paragraf_pembuka)).toMatchObject({
    pspp16_nama: "Saksi Contoh",
    pspp16_sumpah: "berjanji",
  });
  expect(JSON.parse(p16Filled.paragraf_penutup).pspp16_janji_noun).toBe(
    "janji",
  );

  // PSPP 17 — daftar hadir dan blok catatan/hasil kesepakatan.
  const p17Blank = mapped("PSPP17", {});
  expect(JSON.parse(p17Blank.paragraf_status).pspp17_status).toBe(
    "tidak/telah",
  );
  expect(p17Blank.pspp17_pemohon_list).toBe("");
  expect(p17Blank.pspp17_catatan_block).toBe("");
  expect(p17Blank.pspp17_hasil_block).toBe("");
  const p17Filled = mapped("PSPP17", {
    pelapor: "Pemohon Contoh",
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp17_pemohon: "Pemohon Contoh\nKuasa Hukum Contoh",
    pspp17_status: "telah",
    pspp17_hasil: "Satu\nDua",
  });
  expect(p17Filled.pspp17_pemohon_list).toBe(
    "a. Pemohon Contoh\nb. Kuasa Hukum Contoh",
  );
  expect(JSON.parse(p17Filled.paragraf_status).pspp17_status).toBe("telah");
  expect(p17Filled.pspp17_hasil_block).toContain(
    "dengan hasil kesepakatan para pihak sebagai berikut:",
  );
  expect(p17Filled.pspp17_hasil_block).toContain("1. Satu");
  expect(p17Filled.pspp17_hasil_block).toContain("2. Dua");

  // PSPP 18 — daftar pihak dan saksi/ahli.
  const p18Blank = mapped("PSPP18", {});
  expect(JSON.parse(p18Blank.s18_nomor_register).nomor).toBe("");
  expect(p18Blank.pspp18_saksi_pemohon_list).toBe("");
  const p18Filled = mapped("PSPP18", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp18_ketua: "Ketua Majelis Contoh",
    pspp18_hari: "Senin",
    pspp18_pemohon: "A\nB",
    pspp18_saksi_pemohon: "S1\nS2",
  });
  expect(p18Filled.pspp18_ketua).toBe("Ketua Majelis Contoh");
  expect(p18Filled.pspp18_pemohon_list).toBe("a. A\nb. B");
  expect(p18Filled.pspp18_saksi_pemohon_list).toBe("a. S1\nb. S2");
  expect(JSON.parse(p18Filled.paragraf_pembuka)).toMatchObject({
    pspp18_hari: "Senin",
  });

  // PSPP 19 — putusan kesepakatan dengan daftar kuasa dan kesepakatan.
  const p19Blank = mapped("PSPP19", {});
  expect(JSON.parse(p19Blank.paragraf_mediasi).pspp19_berita_acara_nomor).toBe(
    "",
  );
  const p19Filled = mapped("PSPP19", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp19_pemohon_kuasa: "A\nB",
    pspp19_kesepakatan: "K1\nK2",
    pspp19_majelis_pengganti: "Majelis Pengganti",
    pspp19_pleno_hari: "Kamis",
    pspp19_pleno_anggota: "1) A",
  });
  expect(p19Filled.pspp19_pemohon_kuasa_list).toBe("1. A\n2. B");
  expect(p19Filled.pspp19_kesepakatan_list).toBe("1. K1\n2. K2");
  expect(JSON.parse(p19Filled.paragraf_mediasi).pspp19_berita_acara_nomor).toBe(
    "001/PS.REG/Kota Pasuruan/I/2026",
  );
  expect(JSON.parse(p19Filled.paragraf_keputusan_pengganti)).toMatchObject({
    pspp19_majelis_pengganti: "Majelis Pengganti",
    pspp19_pleno_hari: "Kamis",
  });

  // PSPP 20 — alasan dan kesimpulan tambahan.
  const p20Blank = mapped("PSPP20", {});
  expect(p20Blank.pspp20_alasan_list).toBe("1) pemohon mencabut permohonannya");
  expect(p20Blank.pspp20_kesimpulan_list).toContain(
    "1. permohonan penyelesaian Sengketa Proses Pemilu dinyatakan Gugur",
  );
  const p20Filled = mapped("PSPP20", {
    nomor: "001/PS.REG/K.I/2023",
    pspp20_alasan_tambahan: "Alasan dua",
    pspp20_kesimpulan_tambahan: "Kesimpulan dua",
    pspp20_sekretaris: "Sekretaris Bawaslu",
  });
  expect(p20Filled.pspp20_alasan_list).toBe(
    "1) pemohon mencabut permohonannya\n2) Alasan dua",
  );
  expect(p20Filled.pspp20_kesimpulan_list).toContain("2. Kesimpulan dua");
  expect(JSON.parse(p20Filled.paragraf_keputusan_2)).toMatchObject({
    pspp20_sekretaris: "Sekretaris Bawaslu",
  });

  // PSPP 21 — putusan sengketa dengan tabel bukti, daftar kuasa, dan pleno.
  const p21Blank = mapped("PSPP21", {});
  expect(p21Blank.pspp21_pemohon_1).toBe("");
  expect(p21Blank.pspp21_pemohon_kuasa_list).toBe("");
  expect(JSON.parse(p21Blank.pspp21_tabel_bukti_p)).toEqual([
    ["P-1", "", ""],
    ["P-2", "", ""],
    ["P-3", "", ""],
  ]);
  const p21Filled = mapped("PSPP21", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp21_pemohon_1: "Pemohon Contoh",
    pspp21_pemohon_kuasa: "A\nB",
    pspp21_termohon_kuasa: "C\nD",
    pspp21_bukti_p: "Surat A | Keterangan A\nSurat B | Keterangan B",
    pspp21_bukti_t: "Surat T | Keterangan T",
    pspp21_bukti_pt: "",
    pspp21_majelis_pengganti: "Majelis Pengganti",
    pspp21_pleno_hari: "Kamis",
  });
  expect(p21Filled.pspp21_pemohon_kuasa_list).toBe("1. A\n2. B");
  expect(p21Filled.pspp21_termohon_kuasa_list).toBe("1. C\n2. D");
  expect(JSON.parse(p21Filled.pspp21_tabel_bukti_p)).toEqual([
    ["P-1", "Surat A", "Keterangan A"],
    ["P-2", "Surat B", "Keterangan B"],
    ["P-3", "", ""],
  ]);
  expect(JSON.parse(p21Filled.pspp21_tabel_bukti_t)).toEqual([
    ["T-1", "Surat T", "Keterangan T"],
    ["T-2", "", ""],
    ["T-3", "", ""],
  ]);
  expect(JSON.parse(p21Filled.pspp21_tabel_bukti_pt)[0][0]).toBe("PT-1");
  expect(JSON.parse(p21Filled.paragraf_pleno)).toMatchObject({
    pspp21_pleno_hari: "Kamis",
  });
  expect(JSON.parse(p21Filled.paragraf_pleno_pengganti)).toMatchObject({
    pspp21_majelis_pengganti: "Majelis Pengganti",
    pspp21_pleno_hari: "Kamis",
  });
  expect(JSON.parse(p21Filled.s21_nomor).nomor).toBe(
    "001/PS.REG/Kota Pasuruan/I/2026",
  );

  // PSPP 22 — formulir penyelesaian sengketa antarpeserta pemilu.
  const p22Blank = mapped("PSPP22", {});
  expect(p22Blank.pspp22_pemohon_ktp).toBe("Ada/Tidak ada");
  expect(p22Blank.pspp22_pemohon_surat_kuasa).toBe("Ada/Tidak ada");
  expect(p22Blank.pspp22_termohon_ktp).toBe("Ada/Tidak ada");
  expect(p22Blank.pspp22_termohon_surat_kuasa).toBe("Ada/Tidak ada");
  expect(p22Blank.pspp22_hasil_status).toBe("Sepakat/ Tidak Sepakat");
  expect(p22Blank.pspp22_pemohon_nama).toBe("");
  expect(p22Blank.pspp22_nama_pemohon).toBe("");
  const p22Filled = mapped("PSPP22", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp22_pemohon_nama: "Pemohon Contoh",
    pspp22_termohon_nama: "Termohon Contoh",
    pspp22_pemohon_ktp: "Ada",
    pspp22_termohon_surat_kuasa: "Tidak ada",
    pspp22_hasil_status: "Sepakat",
    pspp22_permasalahan_1: "Permasalahan pertama",
  });
  expect(p22Filled.pspp22_pemohon_ktp).toBe("Ada");
  expect(p22Filled.pspp22_termohon_ktp).toBe("Ada/Tidak ada");
  expect(p22Filled.pspp22_termohon_surat_kuasa).toBe("Tidak ada");
  expect(p22Filled.pspp22_hasil_status).toBe("Sepakat");
  expect(p22Filled.pspp22_nama_pemohon).toBe("Pemohon Contoh");
  expect(p22Filled.pspp22_nama_termohon).toBe("Termohon Contoh");
  expect(p22Filled.pspp22_permasalahan_1).toBe("Permasalahan pertama");
  expect(p22Filled.nomor).toBe("001/PS.REG/Kota Pasuruan/I/2026");

  // PSPP 23 — petikan putusan penyelesaian sengketa proses pemilu.
  const p23Blank = mapped("PSPP23", {});
  expect(p23Blank.pspp23_pemohon_1).toBe("");
  expect(p23Blank.pspp23_nama_majelis_1).toBe("");
  expect(p23Blank.pspp23_sekretaris_ttd).toBe("");
  expect(JSON.parse(p23Blank.paragraf_objek)).toMatchObject({
    pspp23_objek_nomor: "",
    pspp23_objek_tentang: "",
    pspp23_objek_tanggal: "",
  });
  const p23Filled = mapped("PSPP23", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp23_pemohon_1: "Pemohon Contoh",
    pspp23_objek_nomor: "123/KPU/2026",
    pspp23_petitum: "perintah penghentian tahapan",
    pspp23_pleno_hari: "Kamis",
    pspp23_majelis_pengganti: "Majelis Pengganti",
    pspp23_sekretaris: "Sekretaris Bawaslu",
    pspp23_nama_majelis_1: "Anggota Satu",
  });
  expect(p23Filled.pspp23_pemohon_1).toBe("Pemohon Contoh");
  expect(p23Filled.pspp23_nama_majelis_1).toBe("Anggota Satu");
  expect(JSON.parse(p23Filled.s23_nomor)).toEqual({
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
  });
  expect(JSON.parse(p23Filled.paragraf_objek)).toMatchObject({
    pspp23_objek_nomor: "123/KPU/2026",
  });
  expect(JSON.parse(p23Filled.paragraf_putusan_3)).toMatchObject({
    pspp23_petitum: "perintah penghentian tahapan",
  });
  expect(JSON.parse(p23Filled.paragraf_pleno)).toMatchObject({
    pspp23_pleno_hari: "Kamis",
  });
  expect(JSON.parse(p23Filled.paragraf_baca_lanjutan)).toMatchObject({
    pspp23_sekretaris: "Sekretaris Bawaslu",
  });
  expect(JSON.parse(p23Filled.paragraf_pleno_pengganti)).toMatchObject({
    pspp23_majelis_pengganti: "Majelis Pengganti",
    pspp23_sekretaris: "Sekretaris Bawaslu",
  });

  // PSPP 24 — buku penerimaan permohonan dibangun dari baris berpemisah |.
  const p24Blank = mapped("PSPP24", {});
  expect(JSON.parse(p24Blank.pspp24_buku)).toEqual([
    ["1", "", "", "", "", "", "", "", "", ""],
    ["2", "", "", "", "", "", "", "", "", ""],
    ["3", "", "", "", "", "", "", "", "", ""],
    ["4", "", "", "", "", "", "", "", "", ""],
    ["dst", "", "", "", "", "", "", "", "", ""],
  ]);
  expect(p24Blank.nomor).toBe("");
  const p24Filled = mapped("PSPP24", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp24_buku:
      "Senin, 12 Januari 2026 | 001/PS.PNM/2026 | Pemohon Contoh | Formulir Permohonan | Termohon Contoh | Salinan Keputusan | Pihak Terkait Contoh | Surat Kuasa | Lengkap",
  });
  expect(JSON.parse(p24Filled.pspp24_buku)).toEqual([
    [
      "1",
      "Senin, 12 Januari 2026",
      "001/PS.PNM/2026",
      "Pemohon Contoh",
      "Formulir Permohonan",
      "Termohon Contoh",
      "Salinan Keputusan",
      "Pihak Terkait Contoh",
      "Surat Kuasa",
      "Lengkap",
    ],
    ["2", "", "", "", "", "", "", "", "", ""],
    ["3", "", "", "", "", "", "", "", "", ""],
    ["4", "", "", "", "", "", "", "", "", ""],
    ["dst", "", "", "", "", "", "", "", "", ""],
  ]);
  expect(p24Filled.nomor).toBe("001/PS.REG/Kota Pasuruan/I/2026");

  // PSPP 25 — buku register permohonan penyelesaian sengketa dibangun dari baris berpemisah |.
  const p25Blank = mapped("PSPP25", {});
  expect(JSON.parse(p25Blank.pspp25_register)).toEqual([
    ["1", "", "", "", "", "", "", ""],
    ["2", "", "", "", "", "", "", ""],
    ["3", "", "", "", "", "", "", ""],
    ["4", "", "", "", "", "", "", ""],
    ["dst", "", "", "", "", "", "", ""],
  ]);
  expect(p25Blank.nomor).toBe("");
  const p25Filled = mapped("PSPP25", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp25_register:
      "001/PS.PNM/2026 | 001/PS.REG/Kota Pasuruan/I/2026 | 12 Januari 2026 | Pemohon Contoh | Termohon Contoh | Pihak Terkait Contoh | Diterima Lengkap",
  });
  expect(JSON.parse(p25Filled.pspp25_register)).toEqual([
    [
      "1",
      "001/PS.PNM/2026",
      "001/PS.REG/Kota Pasuruan/I/2026",
      "12 Januari 2026",
      "Pemohon Contoh",
      "Termohon Contoh",
      "Pihak Terkait Contoh",
      "Diterima Lengkap",
    ],
    ["2", "", "", "", "", "", "", ""],
    ["3", "", "", "", "", "", "", ""],
    ["4", "", "", "", "", "", "", ""],
    ["dst", "", "", "", "", "", "", ""],
  ]);
  expect(p25Filled.nomor).toBe("001/PS.REG/Kota Pasuruan/I/2026");

  // PSPP 26 — tanda terima salinan putusan penyelesaian sengketa.
  const p26Blank = mapped("PSPP26", {});
  expect(p26Blank.nomor).toBe("");
  expect(JSON.parse(p26Blank.s26_nomor)).toEqual({ nomor: "" });
  expect(JSON.parse(p26Blank.paragraf_penerimaan)).toEqual({
    nomor_register: "",
  });
  expect(p26Blank.pspp26_instansi).toBe("Bawaslu Kota Pasuruan");
  expect(p26Blank.pspp26_kota_tanggal).toBe("");
  const p26Filled = mapped("PSPP26", {
    nomor: "001/PS.TT/Kota Pasuruan/I/2026",
    pspp26_nomor_register: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp26_nama_petugas: "Petugas Contoh",
    pspp26_instansi: "Bawaslu Kota Pasuruan",
    pspp26_kota_tanggal: "Pasuruan, 21 Desember 2026",
    pspp26_pukul: "10.00 WIB",
  });
  expect(p26Filled.nomor).toBe("001/PS.TT/Kota Pasuruan/I/2026");
  expect(JSON.parse(p26Filled.s26_nomor)).toEqual({
    nomor: "001/PS.TT/Kota Pasuruan/I/2026",
  });
  expect(JSON.parse(p26Filled.paragraf_penerimaan)).toEqual({
    nomor_register: "001/PS.REG/Kota Pasuruan/I/2026",
  });
  expect(p26Filled.pspp26_nama_petugas).toBe("Petugas Contoh");
  expect(p26Filled.pspp26_kota_tanggal).toBe("21 Desember 2026");
  expect(p26Filled.pspp26_pukul).toBe("10.00 WIB");
  const p26Fallback = mapped("PSPP26", {
    nomor: "002/PS.TT/Kota Pasuruan/I/2026",
    tanggal: "Pasuruan, 21 Desember 2026",
  });
  expect(JSON.parse(p26Fallback.paragraf_penerimaan).nomor_register).toBe(
    "002/PS.TT/Kota Pasuruan/I/2026",
  );
  expect(p26Fallback.pspp26_kota_tanggal).toBe("21 Desember 2026");

  // PSPP 27 — buku pencatatan penyelesaian sengketa antarpeserta pemilu.
  const p27Blank = mapped("PSPP27", {});
  expect(JSON.parse(p27Blank.pspp27_buku)).toEqual([
    ["1", "", "", "", "", "", "", "", ""],
    ["2", "", "", "", "", "", "", "", ""],
    ["3", "", "", "", "", "", "", "", ""],
  ]);
  expect(p27Blank.nomor).toBe("");
  const p27Filled = mapped("PSPP27", {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp27_buku:
      "001/CAT/2026 | 12 Januari 2026 | Sengketa kepengurusan | Pemohon Contoh | Termohon Contoh | Mediasi | Sepakat | Selesai",
  });
  expect(JSON.parse(p27Filled.pspp27_buku)).toEqual([
    [
      "1",
      "001/CAT/2026",
      "12 Januari 2026",
      "Sengketa kepengurusan",
      "Pemohon Contoh",
      "Termohon Contoh",
      "Mediasi",
      "Sepakat",
      "Selesai",
    ],
    ["2", "", "", "", "", "", "", "", ""],
    ["3", "", "", "", "", "", "", "", ""],
  ]);
  expect(p27Filled.nomor).toBe("001/PS.REG/Kota Pasuruan/I/2026");
});

test("PDF B.1: bintang nomor hilang setelah diisi, bintang label tetap", async () => {
  const judul = PDFME_TEMPLATES.B1.fields[0].find(
    (field) => field.name === "judul",
  ) as { underline?: boolean } | undefined;
  expect(judul).toBeTruthy();
  expect(judul?.underline).toBeUndefined();

  // B.1 tampil tanpa garis-garis: tidak ada field garis maupun garis bawah isian.
  const b1Fields = PDFME_TEMPLATES.B1.fields.flat();
  expect(b1Fields.filter((field) => field.type === "line")).toHaveLength(0);
  expect(
    b1Fields.filter(
      (field) =>
        field.borderWidth &&
        typeof field.borderWidth === "object" &&
        (field.borderWidth as { bottom?: number }).bottom,
    ),
  ).toHaveLength(0);

  const blank = (await pdfLines(await buildPdf("B1", {}))).join("\n");
  expect(blank).toContain("FORMULIR LAPORAN");
  expect(blank).not.toContain("SIMULASI");
  expect(blank).toContain("Nomor : *");
  expect(blank).toContain("E-Mail** :");
  expect(blank).toContain("saksi.***");

  const sample = getPaperSample("B1")!;
  const filled = (await pdfLines(await buildPdf("B1", sample.data))).join(
    "\n",
  );
  expect(filled).toMatch(/Nomor : 001\/LP\/PL\/Kota-/);
  expect(filled).not.toContain("Nomor : *");
  expect(filled).toContain("E-Mail** : ahmad@example.com");
  expect(filled).toContain("saksi.***");
});

test("PDF B.3 dan B.3.1: bintang nomor & tempat/tanggal hilang setelah diisi", async () => {
  const b3Blank = (await pdfLines(await buildPdf("B3", {}))).join("\n");
  expect(b3Blank).toContain("NOMOR: *");
  // Baris tanda tangan kosong berupa ***.
  expect(b3Blank.split("\n").filter((line) => line === "***")).toHaveLength(
    1,
  );

  const b3Sample = getPaperSample("B3")!;
  const b3Filled = (
    await pdfLines(await buildPdf("B3", b3Sample.data))
  ).join("\n");
  expect(b3Filled).toContain("NOMOR: 002/TBPL/2026");
  expect(b3Filled).not.toContain("NOMOR: *");
  expect(b3Filled).toContain("Pasuruan, 14 Januari 2026");
  expect(b3Filled.split("\n").filter((line) => line === "***")).toHaveLength(
    0,
  );
  // Legenda keterangan tetap memuat bintang.
  expect(b3Filled).toContain("* diberi nomor penyampaian laporan");

  const b31Blank = (await pdfLines(await buildPdf("B3_1", {}))).join("\n");
  expect(b31Blank).not.toContain("NOMOR: *");
  expect(b31Blank.split("\n").filter((line) => line === "***")).toHaveLength(
    1,
  );
  const b31Sample = getPaperSample("B3_1")!;
  const b31Filled = (
    await pdfLines(await buildPdf("B3_1", b31Sample.data))
  ).join("\n");
  expect(b31Filled).toContain("NOMOR: 002/TBPL/2026");
  expect(b31Filled.split("\n").filter((line) => line === "***")).toHaveLength(
    0,
  );
});

test("PDF B.4: ** pada nomor dan *** tempat/tanggal hilang setelah diisi", async () => {
  const blank = (await pdfLines(await buildPdf("B4", {}))).join("\n");
  expect(blank).toMatch(/Nomor: \*\*/);
  expect(blank.split("\n").filter((line) => line === "***")).toHaveLength(1);

  const sample = getPaperSample("B4")!;
  const filled = (await pdfLines(await buildPdf("B4", sample.data))).join(
    "\n",
  );
  expect(filled).toMatch(/Nomor: 002\//);
  expect(filled).not.toContain("Nomor: **");
  expect(filled).toContain("Pasuruan, 15 Januari 2026");
  expect(filled.split("\n").filter((line) => line === "***")).toHaveLength(0);
  // Legenda keterangan tetap utuh.
  expect(filled).toContain("*** diisi tempat, tanggal, bulan, dan tahun");
});

test("PDF PSPP 1: penanda bintang/titik tidak tercetak, isian tampil", async () => {
  const blank = (await pdfLines(await buildPdf("PSPP1", {}))).join("\n");
  expect(blank).toContain("Nomor");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP1")!;
  const filled = (await pdfLines(await buildPdf("PSPP1", sample.data))).join(
    "\n",
  );
  expect(filled).toContain("001/PSPP/KOTA/2026");
  expect(filled).toContain("Partai Contoh");
  expect(filled).toContain("01/SK/2026");
  expect(filled).toContain("10 Januari 2026");
  expect(filled).toMatch(/Pasuruan,\s*14 Januari 2026/);
  expect(filled).not.toContain("*");
  expect(filled).not.toContain(".....");
});

test("PDF PSPP 2: dua halaman 210 x 294 mm, tanpa bintang/titik", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP2", {}));
  expect(blankPages).toHaveLength(2);
  expect(blankPages[0]).toContain("SURAT KUASA KHUSUS");
  expect(blankPages[0]).toContain("Ketua Umum/Ketua Partai Politik");
  expect(blankPages[0]).not.toContain("*");
  expect(blankPages[0]).not.toContain(".....");

  const sample = getPaperSample("PSPP2")!;
  const filledPages = await pdfLines(await buildPdf("PSPP2", sample.data));
  const p1 = filledPages[0];
  const p2 = filledPages[1];
  expect(p1).toContain("001/SK/PSPP/2026");
  expect(p1).toContain("Pemberi Kuasa Contoh");
  expect(p1).toContain("Ketua Umum DPC Partai Contoh");
  expect(p1).toContain("Advokat Contoh Satu, S.H.");
  expect(p1).toContain("Jl. Advokat No. 7, Kota Pasuruan");
  expect(p1).not.toContain("*");
  expect(p2).toMatch(/Pasuruan,\s*14 Januari 2026/);
  expect(p2).not.toContain("*");
  expect(p2).not.toContain(".....");
});

test("PDF PSPP 3: tabel dokumen tanpa bintang/titik instruksi", async () => {
  const blank = (await pdfLines(await buildPdf("PSPP3", {}))).join("\n");
  expect(blank).toContain("TANDA TERIMA DOKUMEN");
  expect(blank).toContain("Permohonan Pemohon / Jawaban");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain("dan seterusnya");
  expect(blank).not.toContain("Diisi dengan penjelasan");

  const sample = getPaperSample("PSPP3")!;
  const filled = (await pdfLines(await buildPdf("PSPP3", sample.data))).join(
    "\n",
  );
  expect(filled).toContain("Pemohon Contoh");
  expect(filled).toContain("Asli dan salinan digital");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 4–6: dua halaman 210 x 294 mm, bersih tanpa bintang", async () => {
  for (const model of ["PSPP4", "PSPP5", "PSPP6"]) {
    const blankPages = await pdfLines(await buildPdf(model, {}));
    expect(blankPages, `${model} dua halaman`).toHaveLength(2);
    const blank = blankPages.join("\n");
    expect(blank).not.toContain("*");
    expect(blank).not.toContain(".....");

    const sample = getPaperSample(model)!;
    const filledPages = await pdfLines(await buildPdf(model, sample.data));
    expect(filledPages, `${model} sampel dua halaman`).toHaveLength(2);
    const filled = filledPages.join("\n");
    expect(filled).toContain("Bawaslu Kota Pasuruan");
    expect(filled).not.toContain("*");
  }
  const pspp4 = (await pdfLines(await buildPdf("PSPP4", {}))).join("\n");
  expect(pspp4).toContain("BERITA ACARA");
  expect(pspp4).toContain("Lengkap/Tidak Lengkap");
  const pspp5 = (await pdfLines(await buildPdf("PSPP5", {}))).join("\n");
  expect(pspp5).toContain("HASIL PERBAIKAN");
  const pspp6 = (await pdfLines(await buildPdf("PSPP6", {}))).join("\n");
  expect(pspp6).toContain("PEMBERITAHUAN");
  expect(pspp6).toContain("REGISTRASI PERMOHONAN");
});

test("PDF PSPP 7: dua halaman 210 x 294 mm, bersih tanpa bintang/titik", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP7", {}));
  expect(blankPages).toHaveLength(2);
  const blank = blankPages.join("\n");
  expect(blank).toContain("PEMBERITAHUAN");
  expect(blank).toContain("TIDAK DAPAT DITERIMA");
  expect(blank).toContain("objek permohonan dikecualikan;");
  expect(blank).toContain("( tanda tangan dan nama jelas )");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP7")!;
  const filledPages = await pdfLines(await buildPdf("PSPP7", sample.data));
  expect(filledPages).toHaveLength(2);
  const filled = filledPages.join("\n");
  expect(filled).toContain("001/PS.PNM.(ONL/LG)/001/I/2026");
  expect(filled).toContain("Pemohon Contoh");
  expect(filled).toContain("KPU Kota Pasuruan");
  expect(filled).toMatch(/Pasuruan,\s*16 Januari 2026/);
  expect(filled).not.toContain("*");
});

test("PDF PSPP 10: satu halaman 210 x 294 mm dengan tabel alat bukti", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP10", {}));
  expect(blankPages).toHaveLength(1);
  const blank = blankPages.join("\n");
  expect(blank).toContain("DAFTAR ALAT BUKTI");
  expect(blank).toContain("NAMA ALAT BUKTI");
  expect(blank).toContain("KETERANGAN");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP10")!;
  const filledPages = await pdfLines(await buildPdf("PSPP10", sample.data));
  expect(filledPages).toHaveLength(1);
  const filled = filledPages.join("\n");
  expect(filled).toContain("001/PS.REG/Kota Pasuruan/I/2026");
  expect(filled).toContain("Formulir Permohonan");
  expect(filled).toContain("Keputusan KPU");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 11: empat halaman 210 x 294 mm, bersih tanpa bintang/titik", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP11", {}));
  expect(blankPages).toHaveLength(4);
  const blank = blankPages.join("\n");
  expect(blank).toContain("PUTUSAN GUGUR");
  expect(blank).toContain("DEMI KEADILAN");
  expect(blank).toContain("Memutuskan:");
  expect(blank).toContain("Permohonan Pihak Terkait Gugur");
  expect(blank).toContain("ATAU");
  expect(blank).toContain("Jika terdapat majelis pengganti");
  expect(blank).toContain("Majelis Adjudikasi");
  expect(blank).toContain("Sekretaris");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP11")!;
  const filledPages = await pdfLines(await buildPdf("PSPP11", sample.data));
  expect(filledPages).toHaveLength(4);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Pihak Terkait Contoh");
  expect(filled).toContain("Advokat Contoh, S.H.");
  expect(filled).toContain("001/SP/PSPP/2026");
  expect(filled).toContain("Majelis Pengganti");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 12: dua halaman, status bersih tanpa bintang/titik", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP12", {}));
  expect(blankPages).toHaveLength(2);
  const blank = blankPages.join("\n");
  expect(blank).toContain("PEMBERITAHUAN");
  expect(blank).toContain("STATUS PERMOHONAN PIHAK TERKAIT");
  expect(blank).toContain("PROSES PEMILU");
  expect(blank).toContain("dinyatakan diterima/tidak dapat diterima.");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");
  expect(blank).not.toContain("Jika tidak dapat diterima");

  const sample = getPaperSample("PSPP12")!;
  const filledPages = await pdfLines(await buildPdf("PSPP12", sample.data));
  expect(filledPages).toHaveLength(2);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Pemohon Contoh");
  expect(filled).toContain("dinyatakan tidak dapat diterima.");
  expect(filled).toContain("Nomor 3 Tahun");
  expect(filled).toContain("2022 tentang Tata Cara Penyelesaian");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 13: surat panggilan tanpa instruksi template", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP13", {}));
  expect(blankPages).toHaveLength(1);
  const blank = blankPages.join("\n");
  expect(blank).toContain("Kepada");
  expect(blank).toContain("memanggil");
  expect(blank).toContain("menghadiri mediasi/adjudikasi");
  expect(blank).toContain("Demikian panggilan ini disampaikan.");
  expect(blank).toContain("(Nama Lengkap)");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");
  expect(blank).not.toContain("Jika panggilan disampaikan");
  expect(blank).not.toContain("Demi mengefektifkan");

  const sample = getPaperSample("PSPP13")!;
  const filledPages = await pdfLines(await buildPdf("PSPP13", sample.data));
  expect(filledPages).toHaveLength(1);
  const filled = filledPages.join("\n");
  expect(filled).toContain("001/SP/PSPP/I/2026");
  expect(filled).toContain("Pemohon Contoh");
  expect(filled).toContain("Badan Pengawas Pemilihan Umum Kota Pasuruan");
  expect(filled).toContain("Mediasi pertama");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 14: satu halaman jadwal dengan tabel", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP14", {}));
  expect(blankPages).toHaveLength(1);
  const blank = blankPages.join("\n");
  expect(blank).toContain("JADWAL PELAKSANAAN");
  expect(blank).toContain("PENYELESAIAN SENGKETA PROSES");
  expect(blank).toContain("HARI/TANGGAL");
  expect(blank).toContain("PIMPINAN MEDIASI/");
  expect(blank).toContain("AGENDA");
  expect(blank).toContain("dst");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP14")!;
  const filledPages = await pdfLines(await buildPdf("PSPP14", sample.data));
  expect(filledPages).toHaveLength(1);
  const filled = filledPages.join("\n");
  expect(filled).toContain("001/PS.REG/Kota Pasuruan/I/2026");
  expect(filled).toContain("Pemeriksaan");
  expect(filled).toContain("Pembacaan");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 15: berita acara keterangan ahli bersih tanpa bintang/titik", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP15", {}));
  expect(blankPages).toHaveLength(1);
  const blank = blankPages.join("\n");
  expect(blank).toContain("BERITA ACARA");
  expect(blank).toContain("KETERANGAN AHLI DI BAWAH SUMPAH /JANJI");
  expect(blank).toContain("bersumpah/berjanji");
  expect(blank.replace(/\s+/g, "")).toContain("sumpah/janji");
  expect(blank).toContain("(Nama jelas dan tanda tangan)");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP15")!;
  const filledPages = await pdfLines(await buildPdf("PSPP15", sample.data));
  expect(filledPages).toHaveLength(1);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Ahli Contoh, S.H.");
  expect(filled).toContain("001/PS.REG/Kota Pasuruan/I/2026");
  expect(filled).toContain("Islam");
  expect(filled).toContain("berita acara sumpah");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 16: berita acara keterangan saksi bersih tanpa bintang/titik", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP16", {}));
  expect(blankPages).toHaveLength(1);
  const blank = blankPages.join("\n");
  expect(blank).toContain("BERITA ACARA");
  expect(blank).toContain("KETERANGAN SAKSI DI BAWAH SUMPAH/JANJI");
  expect(blank).toContain("sebagai Saksi yang akan memberi keterangan");
  expect(blank).toContain("bersumpah/berjanji");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP16")!;
  const filledPages = await pdfLines(await buildPdf("PSPP16", sample.data));
  expect(filledPages).toHaveLength(1);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Saksi Contoh");
  expect(filled).toContain("001/PS.REG/Kota Pasuruan/I/2026");
  expect(filled).toContain("berita acara sumpah");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 17: berita acara mediasi dua halaman tanpa instruksi", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP17", {}));
  expect(blankPages).toHaveLength(2);
  const blank = blankPages.join("\n");
  expect(blank).toContain("BERITA ACARA MEDIASI");
  expect(blank).toContain("Pimpinan Mediasi");
  expect(blank).toContain("1. Pemohon dan/atau Kuasa Hukum");
  expect(blank).toContain("tidak/telah");
  expect(blank).toContain("Mengetahui,");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");
  expect(blank).not.toContain("Jika tidak mencapai kesepakatan");
  expect(blank).not.toContain("Jika telah mencapai kesepakatan tambahkan");

  const sample = getPaperSample("PSPP17")!;
  const filledPages = await pdfLines(await buildPdf("PSPP17", sample.data));
  expect(filledPages).toHaveLength(2);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Pemohon Contoh");
  expect(filled).toContain("Pimpinan Mediasi Satu");
  expect(filled).toContain("Pihak Pemohon dan Termohon sepakat");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 18: berita acara adjudikasi dua halaman", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP18", {}));
  expect(blankPages).toHaveLength(2);
  const blank = blankPages.join("\n");
  expect(blank).toContain("BERITA ACARA ADJUDIKASI");
  expect(blank).toContain("Ketua Majelis");
  expect(blank).toContain("saksi/ahli yang diajukan oleh Pemohon");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP18")!;
  const filledPages = await pdfLines(await buildPdf("PSPP18", sample.data));
  expect(filledPages).toHaveLength(2);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Ketua Majelis Contoh");
  expect(filled).toContain("Pemohon Contoh");
  expect(filled).toContain("Saksi Pemohon");
  expect(filled).toContain("Saksi Termohon");
  expect(filled).toContain("Saksi Pihak Terkait");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 19: putusan kesepakatan empat halaman bersih", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP19", {}));
  expect(blankPages).toHaveLength(4);
  const blank = blankPages.join("\n");
  expect(blank).toContain("PUTUSAN TERJADINYA KESEPAKATAN");
  expect(blank).toContain("DEMI KEADILAN");
  expect(blank).toContain("MEMUTUSKAN");
  expect(blank).toContain("Majelis Adjudikasi");
  expect(blank).toContain("Jika terdapat majelis pengganti");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP19")!;
  const filledPages = await pdfLines(await buildPdf("PSPP19", sample.data));
  expect(filledPages).toHaveLength(4);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Pemohon Contoh");
  expect(filled).toContain("Kuasa Hukum Contoh, S.H.");
  expect(filled).toContain("sepakat melaksanakan hasil mediasi");
  expect(filled).toContain("Majelis Pengganti");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 20: putusan gugur empat halaman bersih", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP20", {}));
  expect(blankPages).toHaveLength(4);
  const blank = blankPages.join("\n");
  expect(blank).toContain("PUTUSAN GUGUR PENYELESAIAN SENGKETA PROSES PEMILU");
  expect(blank).toContain("Bawaslu Kabupaten Penanggungan");
  expect(blank).toContain("pemohon mencabut permohonannya");
  expect(blank).toContain("Memutuskan:");
  expect(blank).toContain("Permohonan Pemohon Gugur");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP20")!;
  const filledPages = await pdfLines(await buildPdf("PSPP20", sample.data));
  expect(filledPages).toHaveLength(4);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Pemohon Contoh");
  expect(filled).toContain("001/PS.REG/K.JI-29/05/2023");
  expect(filled).toContain("Sekretaris Bawaslu");
  expect(filled).not.toContain("*");
});

test("PDF PSPP 21: putusan sengketa sepuluh halaman bersih", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP21", {}));
  expect(blankPages).toHaveLength(10);
  const blank = blankPages.join("\n");
  expect(blank).toContain("PUTUSAN");
  expect(blank).toContain("DEMI KEADILAN");
  expect(blank).toContain("TENTANG DUDUK SENGKETA");
  expect(blank).toContain("MEMUTUSKAN");
  expect(blank).toContain("Majelis Adjudikasi");
  expect(blank).toContain("Jika terdapat majelis adjudikasi pengganti");
  expect(blank).toContain("NAMA BUKTI");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP21")!;
  const filledPages = await pdfLines(await buildPdf("PSPP21", sample.data));
  expect(filledPages).toHaveLength(10);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Pemohon Contoh");
  expect(filled).toContain("Kuasa Hukum Contoh, S.H.");
  expect(filled).toContain("001/PS.REG/Kota Pasuruan/I/2026");
  expect(filled).toContain("Surat Keputusan KPU");
  expect(filled).toContain("Saksi Pemohon Satu");
  expect(filled).toContain("Majelis Pengganti");
  expect(filled).toContain("Sekretaris Bawaslu");
  expect(filled).not.toContain("*");
  expect(filled).not.toContain(".....");
});

test("PDF PSPP 22: formulir sengketa dua halaman Letter landscape bersih", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP22", {}));
  expect(blankPages).toHaveLength(2);
  const blank = blankPages.join("\n");
  expect(blank).toContain("FORMULIR PENYELESAIAN SENGKETA ANTARPESERTA PEMILU");
  expect(blank).toContain("Permasalahan yang disengketakan");
  expect(blank).toContain("Tanggapan termohon");
  expect(blank).toContain("Bukti");
  expect(blank).toContain("Hasil Penyelesaian Sengketa");
  expect(blank).toContain("Sepakat/ Tidak Sepakat");
  expect(blank).toContain("Ada/Tidak ada");
  expect(blank).toContain("Ketua Pengawas Pemilu");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");
  expect(blank).not.toContain("Jika sepakat ditambahkan kalimat");

  const sample = getPaperSample("PSPP22")!;
  const filledPages = await pdfLines(await buildPdf("PSPP22", sample.data));
  expect(filledPages).toHaveLength(2);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Pemohon Contoh");
  expect(filled).toContain("Termohon Contoh");
  expect(filled).toContain("15 Januari 2026");
  expect(filled).toContain("Kota Pasuruan");
  expect(filled).toContain("Permasalahan kedua");
  expect(filled).toContain("Kesepakatan kelima");
  expect(filled).toContain("Putusan kelima");
  expect(filled).not.toContain("*");
  expect(filled).not.toContain(".....");
});

test("PDF PSPP 23: petikan putusan empat halaman bersih", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP23", {}));
  expect(blankPages).toHaveLength(4);
  const blank = blankPages.join("\n");
  expect(blank).toContain("PETIKAN PUTUSAN");
  expect(blank).toContain("Nomor Register:");
  expect(blank).toContain("DEMI KEADILAN");
  expect(blank).toContain("MEMUTUSKAN");
  expect(blank).toContain("Permohonan Pemohon gugur");
  expect(blank).toContain("Menolak Permohonan Pemohon Untuk Selamanya");
  expect(blank).toContain("Jika terdapat majelis adjudikasi pengganti");
  expect(blank).toContain("Majelis Adjudikasi");
  expect(blank).toContain("Sekretaris");
  expect(blank).toContain("(nama jelas, NIP dan tanda tangan)");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");
  expect(blank).not.toContain("sesuaikan dengan petitum Pemohon");

  const sample = getPaperSample("PSPP23")!;
  const filledPages = await pdfLines(await buildPdf("PSPP23", sample.data));
  expect(filledPages).toHaveLength(4);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Pemohon Contoh");
  expect(filled).toContain("001/PS.REG/Kota Pasuruan/I/2026");
  expect(filled).toContain("berkedudukan di Kota");
  expect(filled).toContain("sebagai Termohon");
  expect(filled).toContain("perintah penghentian tahapan");
  expect(filled).toContain("Majelis Pengganti");
  expect(filled).toContain("Sekretaris Bawaslu");
  expect(filled).not.toContain("*");
  expect(filled).not.toContain(".....");
});

test("PDF PSPP 24: buku penerimaan permohonan satu halaman landscape bersih", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP24", {}));
  expect(blankPages).toHaveLength(1);
  const blank = blankPages.join("\n");
  expect(blank).toContain("BUKU PENERIMAAN PERMOHONAN");
  expect(blank).toContain("Hari,");
  expect(blank).toContain("Tanggal,");
  expect(blank).toContain("Nomor");
  expect(blank).toContain("Tanda");
  expect(blank).toContain("Terima");
  expect(blank).toContain("Permohonan");
  expect(blank).toContain("Pemohon");
  expect(blank).toContain("Termohon");
  expect(blank).toContain("Dokumen");
  expect(blank).toContain("disampaikan");
  expect(blank).toContain("Pihak");
  expect(blank).toContain("Terkait (jika");
  expect(blank).toContain("Keterangan");
  expect(blank).toContain("(jika ada");
  expect(blank).toContain("proses");
  expect(blank).toContain("perbaikan)");
  expect(blank).toContain("dst");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP24")!;
  const filledPages = await pdfLines(await buildPdf("PSPP24", sample.data));
  expect(filledPages).toHaveLength(1);
  const filled = filledPages.join("\n");
  expect(filled).toContain("Senin, 12");
  expect(filled).toContain("Januari");
  expect(filled).toContain("001/PS.PNM");
  expect(filled).toContain("Formulir");
  expect(filled).toContain("Salinan");
  expect(filled).toContain("Keputusan");
  expect(filled).toContain("Lengkap");
  expect(filled).toContain("Perbaikan");
  expect(filled).toContain("Berita");
  expect(filled).toContain("Acara");
  expect(filled).not.toContain("*");
  expect(filled).not.toContain(".....");
});

test("PDF PSPP 25: buku register permohonan penyelesaian sengketa satu halaman landscape bersih", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP25", {}));
  expect(blankPages).toHaveLength(1);
  const blank = blankPages.join("\n");
  expect(blank).toContain(
    "BUKU REGISTER PERMOHONAN PENYELESAIAN SENGKETA",
  );
  expect(blank).toContain("Nomor Tanda");
  expect(blank).toContain("Terima");
  expect(blank).toContain("Permohonan");
  expect(blank).toContain("Nomor");
  expect(blank).toContain("Register");
  expect(blank).toContain("Tanggal");
  expect(blank).toContain("Pemohon");
  expect(blank).toContain("Termohon");
  expect(blank).toContain("Pihak");
  expect(blank).toContain("Terkait (Jika");
  expect(blank).toContain("ada)");
  expect(blank).toContain("Keterangan");
  expect(blank).toContain("dst");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");

  const sample = getPaperSample("PSPP25")!;
  const filledPages = await pdfLines(await buildPdf("PSPP25", sample.data));
  expect(filledPages).toHaveLength(1);
  const filled = filledPages.join("\n");
  expect(filled).toContain("PS.PNM/2026");
  expect(filled).toContain("PS.REG/");
  expect(filled).toContain("Januari");
  expect(filled).toContain("Diterima");
  expect(filled).toContain("Lengkap");
  expect(filled).toContain("Kedua");
  expect(filled).toContain("KPU Kota");
  expect(filled).toContain("Perbaikan");
  expect(filled).toContain("Berkas");
  expect(filled).not.toContain("*");
  expect(filled).not.toContain(".....");
});

test("PDF PSPP 26: tanda terima salinan putusan satu halaman portrait bersih", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP26", {}));
  expect(blankPages).toHaveLength(1);
  const blank = blankPages.join("\n");
  expect(blank).toContain("TANDA TERIMA");
  expect(blank).toContain(
    "SALINAN PUTUSAN PENYELESAIAN SENGKETA PROSES PEMILU",
  );
  expect(blank).toContain("Nomor :");
  expect(blank).toContain(
    "Telah diterima Salinan Putusan Penyelesaian Sengketa Proses Pemilu",
  );
  expect(blank).toContain("Bawaslu/Bawaslu Provinsi");
  expect(blank).toContain("Bawaslu Kabupaten/Kota dengan");
  expect(blank).toContain("Nomor Register");
  expect(blank).toContain("yang diserahkan oleh:");
  expect(blank).toContain("Nama Petugas");
  expect(blank).toContain("Instansi");
  expect(blank).toContain("Bawaslu Kota Pasuruan");
  expect(blank).toContain("Pasuruan,");
  expect(blank).toContain("Pukul ,");
  expect(blank).toContain("Yang Menyerahkan,");
  expect(blank).toContain("Yang Menerima,");
  expect(blank).toContain("(tanda tangan dan nama jelas)");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");
  expect(blank).not.toContain("…");

  const sample = getPaperSample("PSPP26")!;
  const filledPages = await pdfLines(await buildPdf("PSPP26", sample.data));
  expect(filledPages).toHaveLength(1);
  const filled = filledPages.join("\n");
  expect(filled).toContain("001/PS.TT/Kota Pasuruan/I/2026");
  expect(filled).toContain("001/PS.REG/Kota Pasuruan/I/2026");
  expect(filled).toContain("Petugas Contoh");
  expect(filled).toContain("Bawaslu Kota Pasuruan");
  expect(filled).toMatch(/Pasuruan,\s*21 Desember 2026/);
  expect(filled).toContain("10.00 WIB");
  expect(filled).not.toContain("*");
  expect(filled).not.toContain(".....");
  expect(filled).not.toContain("…");
});

test("PDF PSPP 27: buku pencatatan penyelesaian sengketa satu halaman portrait bersih", async () => {
  const blankPages = await pdfLines(await buildPdf("PSPP27", {}));
  expect(blankPages).toHaveLength(1);
  const blank = blankPages.join("\n");
  expect(blank).toContain(
    "BUKU PENCATATAN PENYELESAIAN SENGKETA ANTARPESERTA PEMILU",
  );
  expect(blank).toContain("Nomor");
  expect(blank).toContain("Pencatatan");
  expect(blank).toContain("Tanggal");
  expect(blank).toContain("Penerimaan");
  expect(blank).toContain("Perihal");
  expect(blank).toContain("sengketa");
  expect(blank).toContain("Pemohon");
  expect(blank).toContain("Termohon");
  expect(blank).toContain("Hasil");
  expect(blank).toContain("Penyelesaian");
  expect(blank).toContain("Putusan");
  expect(blank).toContain("Keterangan");
  expect(blank).toContain("KETUA BADAN PENGAWAS PEMILIHAN");
  expect(blank).toContain("UMUM REPUBLIK INDONESIA,");
  expect(blank).toContain("ttd.");
  expect(blank).toContain("RAHMAT BAGJA");
  expect(blank).toContain("Sesuai dengan naskah aslinya");
  expect(blank).toContain("SEKRETARIAT JENDERAL");
  expect(blank).toContain("BADAN PENGAWAS PEMILIHAN UMUM");
  expect(blank).toContain("Kepala Biro Hukum dan Humas");
  expect(blank).toContain("Agung Bagus Gede Bhayu Indra Atmaja");
  expect(blank).not.toContain("*");
  expect(blank).not.toContain(".....");
  expect(blank).not.toContain("…");

  const sample = getPaperSample("PSPP27")!;
  const filledPages = await pdfLines(await buildPdf("PSPP27", sample.data));
  expect(filledPages).toHaveLength(1);
  const filled = filledPages.join("\n");
  expect(filled).toContain("001/");
  expect(filled).toContain("CAT/2026");
  expect(filled).toContain("Januari");
  expect(filled).toContain("kepengur");
  expect(filled).toContain("Pemohon");
  expect(filled).toContain("Termohon");
  expect(filled).toContain("Mediasi");
  expect(filled).toContain("Sepakat");
  expect(filled).toContain("Adjudikasi");
  expect(filled).toContain("Dikabulk");
  expect(filled).not.toContain("*");
  expect(filled).not.toContain(".....");
  expect(filled).not.toContain("…");
});
