/**
 * Konversi blangko PSPP (HTML statis) menjadi modul TypeScript.
 *
 * Menjalankan: node scripts/build-pspp.mjs
 *
 * Yang dilakukan skrip ini terhadap tiap file .source.html:
 *
 *  1. CSS di-scope ke `.pspp-doc` supaya `*`, `body`, dan `.page` tidak
 *     bocor ke antarmuka SENTRA. Tanpa ini, `* { margin:0 }` akan
 *     merusak seluruh halaman aplikasi.
 *  2. `@page { size: 210mm 297mm }` dibuang — ukuran cetak diatur SENTRA
 *     (A4 untuk PSPP, F4 untuk Model B). `@page` global akan menimpa
 *     pengaturan itu.
 *  3. Titik-titik isian diberi `data-field="..."` agar bisa diisi otomatis
 *     dari data arsip, dan `contenteditable` agar bisa diketik langsung.
 *  4. Setiap baris `.page` dibungkus `.pspp-sheet` sebagai satuan halaman
 *     saat cetak/PDF.
 *  5. Kop surat dibiarkan sesuai Kop pada dasarnya (ukuran & posisi dari
 *     blangko asli, hasil konversi PDF); lihat `rapatkanKop` di bawah.
 *
 * Hasilnya: src/lib/pspp/pspp-templates.ts (satu sumber, siap diimpor).
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const srcDir = resolve(root, "src/lib/pspp");
const outFile = resolve(srcDir, "pspp-templates.ts");

/* ------------------------------------------------------------------ */
/* Metadata formulir                                                   */
/* ------------------------------------------------------------------ */

const FORMS = [
  {
    code: "PSPP1",
    file: "pspp-1.source.html",
    label: "Formulir PSPP 1 — Permohonan Penyelesaian Sengketa Proses Pemilu",
    short: "PSPP 1",
  },
  {
    code: "PSPP2",
    file: "pspp-2.source.html",
    label: "Formulir PSPP 2 — Surat Kuasa Khusus",
    short: "PSPP 2",
  },
  {
    code: "PSPP3",
    file: "pspp-3.source.html",
    label: "Formulir PSPP 3 — Tanda Terima Dokumen",
    short: "PSPP 3",
  },
  {
    code: "PSPP4",
    file: "pspp-4.source.html",
    label:
      "Formulir PSPP 4 — Berita Acara Verifikasi Permohonan Penyelesaian Sengketa Proses Pemilu",
    short: "PSPP 4",
  },
  {
    code: "PSPP5",
    file: "pspp-5.source.html",
    label:
      "Formulir PSPP 5 — Berita Acara Verifikasi Hasil Perbaikan Permohonan Penyelesaian Sengketa Proses Pemilu",
    short: "PSPP 5",
  },
  // PSPP 6, 7, 10-27 — blangko hasil konversi PDF (scripts/konversi-pspp-pdf.mjs).
  // PSPP 8, 9 belum tersedia sebagai HTML sehingga belum didaftarkan.
  {
    code: "PSPP6",
    file: "pspp-6.source.html",
    label: "Formulir PSPP 6 — Pemberitahuan Registrasi Permohonan Penyelesaian Sengketa Proses Pemilu",
    short: "PSPP 6",
  },
  {
    code: "PSPP7",
    file: "pspp-7.source.html",
    label: "Formulir PSPP 7 — Pemberitahuan Permohonan Tidak Dapat Diterima",
    short: "PSPP 7",
  },
  {
    code: "PSPP10",
    file: "pspp-10.source.html",
    label: "Formulir PSPP 10 — Daftar Alat Bukti Pemohon/Termohon/Pihak Terkait",
    short: "PSPP 10",
  },
  {
    code: "PSPP11",
    file: "pspp-11.source.html",
    label: "Formulir PSPP 11 — Putusan Gugur Permohonan Pihak Terkait",
    short: "PSPP 11",
  },
  {
    code: "PSPP12",
    file: "pspp-12.source.html",
    label: "Formulir PSPP 12 — Pemberitahuan Status Permohonan Pihak Terkait",
    short: "PSPP 12",
  },
  {
    code: "PSPP13",
    file: "pspp-13.source.html",
    label: "Formulir PSPP 13 — Panggilan Mediasi/Adjudikasi",
    short: "PSPP 13",
  },
  {
    code: "PSPP14",
    file: "pspp-14.source.html",
    label: "Formulir PSPP 14 — Jadwal Pelaksanaan Penyelesaian Sengketa Proses Pemilu",
    short: "PSPP 14",
  },
  {
    code: "PSPP15",
    file: "pspp-15.source.html",
    label: "Formulir PSPP 15 — Berita Acara Keterangan Ahli di Bawah Sumpah/Janji",
    short: "PSPP 15",
  },
  {
    code: "PSPP16",
    file: "pspp-16.source.html",
    label: "Formulir PSPP 16 — Berita Acara Keterangan Saksi di Bawah Sumpah/Janji",
    short: "PSPP 16",
  },
  {
    code: "PSPP17",
    file: "pspp-17.source.html",
    label: "Formulir PSPP 17 — Berita Acara Mediasi",
    short: "PSPP 17",
  },
  {
    code: "PSPP18",
    file: "pspp-18.source.html",
    label: "Formulir PSPP 18 — Berita Acara Adjudikasi",
    short: "PSPP 18",
  },
  {
    code: "PSPP19",
    file: "pspp-19.source.html",
    label: "Formulir PSPP 19 — Putusan Terjadinya Kesepakatan Penyelesaian Sengketa",
    short: "PSPP 19",
  },
  {
    code: "PSPP20",
    file: "pspp-20.source.html",
    label: "Formulir PSPP 20 — Putusan Gugur Penyelesaian Sengketa Proses Pemilu",
    short: "PSPP 20",
  },
  {
    code: "PSPP21",
    file: "pspp-21.source.html",
    label: "Formulir PSPP 21 — Putusan Penyelesaian Sengketa Proses Pemilu",
    short: "PSPP 21",
  },
  {
    code: "PSPP22",
    file: "pspp-22.source.html",
    label: "Formulir PSPP 22 — Formulir Penyelesaian Sengketa Antarpeserta Pemilu",
    short: "PSPP 22",
  },
  {
    code: "PSPP23",
    file: "pspp-23.source.html",
    label: "Formulir PSPP 23 — Petikan Putusan",
    short: "PSPP 23",
  },
  {
    code: "PSPP24",
    file: "pspp-24.source.html",
    label: "Formulir PSPP 24 — Buku Penerimaan Permohonan",
    short: "PSPP 24",
  },
  {
    code: "PSPP25",
    file: "pspp-25.source.html",
    label: "Formulir PSPP 25 — Buku Register Permohonan Penyelesaian Sengketa",
    short: "PSPP 25",
  },
  {
    code: "PSPP26",
    file: "pspp-26.source.html",
    label: "Formulir PSPP 26 — Tanda Terima Salinan Putusan",
    short: "PSPP 26",
  },
  {
    code: "PSPP27",
    file: "pspp-27.source.html",
    label: "Formulir PSPP 27 — Buku Pencatatan Penyelesaian Sengketa Antarpeserta Pemilu",
    short: "PSPP 27",
  },
];

/* ------------------------------------------------------------------ */
/* Penanda isian                                                       */
/* ------------------------------------------------------------------ */

/**
 * Setiap entri menargetkan SATU deretan titik pada blangko.
 *
 * `find`  : potongan teks blangko yang memuat tepat satu deretan titik.
 *           Boleh menyertakan kata di kiri/kanannya sebagai penentu letak.
 * `field` : nama field yang dipakai generator dokumen SENTRA.
 * `whole` : bila true, SELURUH potongan `find` menjadi isian (dipakai pada
 *           baris tanggal, yang titik + keterangannya menyatu).
 *
 * ATURAN PENTING
 * --------------
 * 1. Hanya DERETAN TITIK yang diganti. Kata di sekitarnya (`*)`, `dokumen`,
 *    `Tahun`, `tentang`, `&nbsp;`) tetap utuh. Mengganti seluruh elemen akan
 *    merusak `text-align-last: justify` — kalimat jadi melebar penuh.
 * 2. Jumlah titik asli disimpan di `data-placeholder`, lalu ditampilkan lagi
 *    oleh CSS selama isian kosong. Dengan begitu lebar baris saat kosong
 *    SAMA PERSIS dengan blangko aslinya.
 * 3. Pencarian dilakukan dari awal dokumen setiap kali, sehingga penanda
 *    harus ditulis BERURUTAN sesuai kemunculannya di blangko. Titik yang
 *    sudah menjadi isian tidak akan cocok lagi, jadi otomatis maju.
 */
const MARKERS = {
  PSPP1: [
    // Nomor surat permohonan (kata "*)") tetap dipertahankan)
    { find: "..... *)", field: "nomor" },
    // Jumlah lampiran ("dokumen" tetap dipertahankan)
    { find: "..... dokumen", field: "lampiran" },
    // Partai politik pengaju
    { find: "Politik.....", field: "pspp1_partai" },
    // Surat kuasa khusus: nomor & tanggal
    { find: "Nomor.....", field: "pspp1_surat_kuasa_nomor" },
    { find: "tanggal.....", field: "pspp1_surat_kuasa_tanggal" },
    // Daftar penerima kuasa
    { find: "...........", field: "pspp1_kuasa_1" },
    { find: "...........", field: "pspp1_kuasa_2" },
    // Advokat: kedudukan
    { find: "di &nbsp;.....", field: "pspp1_advokat_kedudukan" },
    // Advokat: alamat
    { find: "alamat &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;.....", field: "pspp1_advokat_alamat" },
    // Advokat: nomor telepon
    { find: "telepon/HP.....", field: "pspp1_advokat_telp" },
    // Advokat: nomor lain
    { find: "nomor.....", field: "pspp1_advokat_nomor" },
    // Advokat: alamat surel
    { find: "<i>email</i>.....", field: "pspp1_advokat_email" },
    // Objek sengketa: nomor, tahun, tentang
    { find: "Acara Nomor.....", field: "pspp1_objek_nomor" },
    { find: "Tahun.....", field: "pspp1_objek_tahun" },
    { find: "tentang.....", field: "pspp1_objek_tentang" },
    { find: "tanggal.....", field: "pspp1_objek_tanggal" },
    // Termohon: kedudukan
    { find: "di ..... dengan", field: "pspp1_termohon_kedudukan" },
    // Termohon: alamat & telepon
    { find: "alamat.....", field: "pspp1_termohon_alamat" },
    { find: "nomor telepon.....", field: "pspp1_termohon_telp" },
    // Tempat & tanggal penandatanganan (titik + "20**" menyatu)
    { find: "............, 20** )", field: "pspp1_kota_tanggal" },
  ],

  PSPP2: [
    // Nomor surat kuasa
    { find: "Nomor...*)", field: "pspp2_nomor" },
    // Jabatan pemberi kuasa (2 baris: pemohon & termohon)
    { find: "Politik....**)", field: "pspp2_jabatan" },
    { find: "Politik....**)", field: "pspp2_jabatan_2" },
    // Nama penerima kuasa (advokat) — 3 baris bernomor
    { find: "....................", field: "pspp2_penerima_kuasa" },
    { find: "....................", field: "pspp2_penerima_kuasa_2" },
    { find: "....................", field: "pspp2_penerima_kuasa_3" },
    // Alamat kantor advokat
    { find: "......................................", field: "pspp2_alamat_kantor" },
    // Tempat & tanggal (titik + "20**" menyatu)
    { find: "...............,20**)", field: "pspp2_kota_tanggal" },
  ],

  PSPP3: [
    // Nomor tanda terima — hanya titiknya, kode di belakang tetap
    { find: "Nomor : .....", field: "pspp3_nomor" },
    // Waktu penerimaan dokumen (lima isian dalam satu kalimat)
    { find: "ini,.....", field: "pspp3_hari" },
    { find: "tanggal.....", field: "pspp3_tanggal" },
    { find: "bulan.....", field: "pspp3_bulan" },
    { find: "tahun.....", field: "pspp3_tahun" },
    { find: "pukul.....", field: "pspp3_pukul" },
    // Nama pada daftar penerima
    { find: "<span>.....<", field: "pspp3_identitas" },
    // Nama penyerah dokumen
    { find: "oleh.....", field: "pspp3_penyerah" },
    // Catatan: "dan seterusnya....." pada baris terakhir tabel BUKAN isian,
    // melainkan teks blangko, jadi sengaja tidak ditandai.
  ],
  PSPP4: [
    // Waktu verifikasi (satu kalimat, lima isian berurutan).
    { find: "ini,.....", field: "pspp4_hari" },
    { find: "tanggal.....", field: "pspp4_tanggal" },
    { find: "bulan.....", field: "pspp4_bulan" },
    { find: "tahun.....", field: "pspp4_tahun" },
    { find: "pukul.....", field: "pspp4_pukul" },
    // Pejabat yang melakukan verifikasi (halaman 1).
    { find: "Provinsi.....", field: "pspp4_provinsi" },
    { find: "Kabupaten/Kota.....", field: "pspp4_kabupaten" },
    // Nomor tanda terima permohonan yang diverifikasi.
    { find: "Nomor Tanda Terima.....", field: "pspp4_nomor_terima" },
    // Kalimat "berupa..........(hasil verifikasi materiel)" pada butir 2.
    { find: "berupa..........", field: "pspp4_perbaikan" },
    // Halaman 2: pejabat penerima yang sama disebut ulang, dan tanggal
    // penyerahan dokumen perbaikan.
    { find: "Provinsi.....", field: "pspp4_provinsi_2" },
    { find: "Kabupaten/Kota.....", field: "pspp4_kabupaten_2" },
    { find: ".......(diisi", field: "pspp4_tanggal_penyerahan" },
    // Catatan: "dan seterusnya....." pada baris terakhir tabel BUKAN isian,
    // melainkan teks blangko, jadi sengaja tidak ditandai. Kolom "Jumlah
    // Dokumen Cetak/Digital" yang kosong ditandai otomatis oleh
    // markBlankAreas (aturan c: <td></td>).
  ],
  PSPP5: [
    // Waktu verifikasi (satu kalimat, lima isian berurutan).
    { find: "ini,.....", field: "pspp5_hari" },
    { find: "tanggal.....", field: "pspp5_tanggal" },
    { find: "bulan.....", field: "pspp5_bulan" },
    { find: "tahun.....", field: "pspp5_tahun" },
    { find: "pukul.....", field: "pspp5_pukul" },
    // Pejabat yang melakukan verifikasi.
    { find: "Provinsi.....", field: "pspp5_provinsi" },
    { find: "Kabupaten/Kota.....", field: "pspp5_kabupaten" },
    // Nomor tanda terima permohonan yang diverifikasi.
    { find: "Nomor Tanda Terima.....", field: "pspp5_nomor_terima" },
    // Catatan hasil verifikasi.
    { find: "catatan.....", field: "pspp5_catatan" },
    // Catatan: "dan seterusnya....." pada baris terakhir tabel BUKAN isian,
    // melainkan teks blangko, jadi sengaja tidak ditandai. Kolom "Jumlah
    // Dokumen Cetak/Digital" yang kosong ditandai otomatis oleh
    // markBlankAreas (aturan c: <td></td>).
  ],
};

/* ------------------------------------------------------------------ */
/* Pemroses CSS                                                        */
/* ------------------------------------------------------------------ */

function scopeCss(css, scope) {
  // Buang komentar dulu — kalau tidak, komentar yang berada di antara rule
  // akan ikut terbaca sebagai bagian dari selector.
  const tanpaKomentar = css.replace(/\/\*[\s\S]*?\*\//g, "");

  // Buang blok @page dan @media print: SENTRA yang mengatur ukuran kertas
  // dan aturan cetak untuk dokumen ini.
  const tanpaAtRule = buangAtRule(tanpaKomentar, "page");
  const out = buangAtRule(tanpaAtRule, "media");

  const result = [];
  let i = 0;

  while (i < out.length) {
    // Lompati spasi & komentar di antara rule.
    while (i < out.length && /\s/.test(out[i])) i++;
    if (i >= out.length) break;

    // Kumpulkan selector sampai '{'.
    const braceAt = out.indexOf("{", i);
    if (braceAt === -1) break;

    const selectorPart = out.slice(i, braceAt).trim();

    // Cari penutup rule dengan menghitung kurung kurawal (aman untuk nested).
    let depth = 0;
    let end = braceAt;
    for (; end < out.length; end++) {
      if (out[end] === "{") depth++;
      else if (out[end] === "}") {
        depth--;
        if (depth === 0) break;
      }
    }

    const body = out.slice(braceAt, end + 1);
    i = end + 1;

    if (!selectorPart) continue;

    // @-rules (mis. @font-face, @keyframes) dibiarkan apa adanya.
    if (selectorPart.startsWith("@")) {
      result.push(`${selectorPart} ${body}`);
      continue;
    }

    const scoped = selectorPart
      .split(",")
      .map((sel) => {
        const s = sel.trim();
        if (!s) return "";
        if (s === "*") return `${scope}, ${scope} *`;
        if (s === "body" || s === "html") return scope;
        if (s.startsWith(scope)) return s;
        return `${scope} ${s}`;
      })
      .filter(Boolean)
      .join(",\n");

    result.push(`${scoped} ${body}`);
  }

  return result.join("\n\n");
}

/** Buang seluruh blok `@nama { ... }` termasuk isinya (nesting-aware). */
function buangAtRule(css, nama) {
  const re = new RegExp(`@${nama}\\b[^{]*\\{`, "g");
  let hasil = css;
  let m;

  while ((m = re.exec(hasil)) !== null) {
    const mulai = m.index;
    let depth = 0;
    let akhir = m.index + m[0].length - 1;
    for (; akhir < hasil.length; akhir++) {
      if (hasil[akhir] === "{") depth++;
      else if (hasil[akhir] === "}") {
        depth--;
        if (depth === 0) break;
      }
    }
    hasil = hasil.slice(0, mulai) + hasil.slice(akhir + 1);
    re.lastIndex = mulai;
  }

  return hasil;
}

/* ------------------------------------------------------------------ */
/* Pemroses HTML                                                       */
/* ------------------------------------------------------------------ */

function extractCss(html) {
  const match = html.match(/<style>([\s\S]*?)<\/style>/i);
  return match ? match[1] : "";
}

function extractBody(html) {
  const match = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return match ? match[1].trim() : html;
}

/**
 * Ganti HANYA deretan titik dengan span ber-field.
 *
 * Kalimat blangko tetap utuh (`*)`, `dokumen`, `Tahun`, `&nbsp;`, dst. tidak
 * disentuh) supaya perataan `text-align-last: justify` tidak berubah.
 *
 * Jumlah titik asli disimpan di `data-placeholder`; CSS menampilkannya lagi
 * selama isian kosong sehingga lebar baris identik dengan blangko aslinya.
 *
 * CARA KERJA
 * ----------
 * Semua penanda dicari pada HTML ASLI, bukan pada hasil yang sedang disusun.
 * Tiap kecocokan dicatat sebagai rentang [mulai, akhir) lalu seluruh rentang
 * diterapkan sekaligus dari belakang. Ini mencegah penanda berikutnya
 * menyusup ke dalam `data-placeholder` milik penanda sebelumnya (pernah
 * terjadi: dua span jadi bersarang dan markup-nya rusak).
 */
function markFields(html, markers) {
  /** Rentang yang sudah dipakai penanda lain. */
  const terpakai = [];
  /** Penggantian yang akan diterapkan. */
  const ganti = [];

  const bertumpuk = (mulai, akhir) =>
    terpakai.some((r) => mulai < r.akhir && akhir > r.mulai);

  for (const { find, field } of markers) {
    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(escaped, "g");

    let m;
    let dipakai = null;

    while ((m = re.exec(html)) !== null) {
      const teks = m[0];
      // Deret titik pada penanda bernama juga bisa campuran titik biasa dan
      // ellipsis (mis. "….."), jadi polanya harus seluas `jadikanIsian`.
      const inti = (teks.match(/[.…]+/) || [""])[0];

      if (!inti) continue;

      const mulai = m.index + teks.indexOf(inti);
      const akhir = mulai + inti.length;

      if (bertumpuk(mulai, akhir)) continue;

      dipakai = { teks, inti, mulai, akhir, sebelum: teks.slice(0, teks.indexOf(inti)) };
      break;
    }

    if (!dipakai) {
      console.warn(`    ! penanda tidak ditemukan: "${find}" (${field})`);
      continue;
    }

    const { inti, mulai, akhir } = dipakai;
    terpakai.push({ mulai, akhir });

    ganti.push({
      mulai,
      akhir,
      html:
        `<span class="pspp-field" data-field="${field}" ` +
        `data-placeholder="${inti}" contenteditable="true"></span>`,
    });
  }

  // Terapkan dari belakang agar posisi sebelumnya tidak bergeser.
  ganti.sort((a, b) => b.mulai - a.mulai);

  let out = html;
  for (const g of ganti) {
    out = out.slice(0, g.mulai) + g.html + out.slice(g.akhir);
  }

  return out;
}

/** Bungkus tiap `.page` menjadi satu lembar cetak. */
function wrapSheets(html) {
  // Sudah dibungkus oleh CSS (.page punya page-break-after) — cukup
  // pastikan penanda kelas tersedia untuk paginasi PDF.
  return html;
}

/**
 * Tentukan ukuran kertas cetak sebuah blangko, dalam milimeter.
 *
 * Blangko PSPP TIDAK semuanya A4:
 *   PSPP 1-21, 23, 26, 27 : 595,3 x 833,5 pt  -> 210 x 294 mm  (A4)
 *   PSPP 22               : 792 x 612 pt      -> 279 x 216 mm  (Letter mendatar)
 *   PSPP 24, 25           : 833,5 x 595,3 pt  -> 294 x 210 mm  (A4 mendatar penuh)
 *
 * Ukuran asli dipertahankan supaya blangko tercetak persis seperti dokumen
 * resminya. Hanya bila salah satu sisinya melebihi A4 pada orientasi yang
 * sama, seluruh ukuran diperkecil proporsional sampai muat — lebih baik
 * sedikit lebih kecil daripada terpotong.
 *
 * @param {string} raw  isi berkas .source.html
 * @param {"portrait"|"landscape"} orientasi
 * @returns {{w: number, h: number, asli: boolean}}
 */
function hitungUkuranKertas(raw, orientasi) {
  const PT_KE_MM = 25.4 / 72;
  const batasW = orientasi === "landscape" ? 297 : 210;
  const batasH = orientasi === "landscape" ? 210 : 297;

  const m = raw.match(/data-ukuran="([\d.]+)x([\d.]+)"/);
  // Blangko lama (PSPP 1-3) tidak mencantumkan ukuran karena memang A4 penuh.
  if (!m) return { w: batasW, h: batasH, asli: true };

  let w = parseFloat(m[1]) * PT_KE_MM;
  let h = parseFloat(m[2]) * PT_KE_MM;
  const skala = Math.min(1, batasW / w, batasH / h);

  w = Math.round(w * skala * 10) / 10;
  h = Math.round(h * skala * 10) / 10;
  // `asli` = ukuran tidak perlu diperkecil (toleransi pembulatan 0,2%).
  return { w, h, asli: skala > 0.998 };
}

/**
 * Tandai AREA KOSONG yang tidak punya titik di blangko asli.
 *
 * Blangko PSPP memakai dua cara menunjukkan tempat menulis:
 *   1. deretan titik  -> ditangani `markFields`
 *   2. ruang kosong   -> kolom setelah ":", sel tabel kosong
 *
 * Cara (2) tidak punya teks apa pun, jadi tidak bisa ditandai dengan
 * mencari teks. Dulu area ini bisa diketik karena SELURUH lembar
 * `contenteditable`. Setelah lembar dibuat non-editable (supaya ketikan
 * tidak menyisip ke tengah kalimat), area kosong ikut mati — petugas jadi
 * tidak bisa mengisi kolom identitas maupun jumlah dokumen.
 *
 * Karena itu tiap area kosong diberi span isian sendiri. Dasarnya `aturan`
 * berupa pasangan selektor induk + selektor anak yang harus kosong.
 *
 * @param {string} html  body HTML hasil markFields
 * @param {Array<{cari: RegExp, field: string, kosong?: string}>} aturan
 */
function markBlankAreas(html, formCode) {
  const prefix = formCode.toLowerCase();
  const dibuat = [];
  let out = html;
  let i = 0;

  // (a) PSPP1 - baris identitas yang berakhir dengan ":" tanpa kolom nilai.
  //     Ditambahkan kolom isian yang mengisi sisa lebar baris.
  out = out.replace(/(<div class="id-colon">:<\/div>)(\s*<\/div>)/g, (_m, colon, tutup) => {
    const nama = `${prefix}_id_${++i}`;
    dibuat.push(nama);
    return (
      `${colon}<span class="id-val pspp-blank" data-field="${nama}" ` +
      `contenteditable="true"></span>${tutup}`
    );
  });

  // (b) PSPP2 - kolom nilai identitas pemberi kuasa yang dibiarkan kosong.
  //     Yang sudah berisi teks tetap (mis. "Ketua Umum/...") tidak disentuh.
  i = 0;
  out = out.replace(/<div class="pemberi-val"><\/div>/g, () => {
    const nama = `${prefix}_val_${++i}`;
    dibuat.push(nama);
    return (
      `<span class="pemberi-val pspp-blank" data-field="${nama}" ` +
      `contenteditable="true"></span>`
    );
  });

  // (c) PSPP3 - sel tabel kosong (kolom Jumlah Dokumen Cetak / Digital).
  i = 0;
  out = out.replace(/<td><\/td>/g, () => {
    const nama = `${prefix}_sel_${++i}`;
    dibuat.push(nama);
    return `<td class="pspp-blank" data-field="${nama}" contenteditable="true"></td>`;
  });

  // (d) Sel tabel kosong hasil konversi PDF (PSPP 10, 14, 22, 24, 25, 27).
  //     Sudah bertanda `.pspp-blank` tetapi belum punya nama isian, sehingga
  //     tidak bisa diisi otomatis maupun dicari kembali saat menyimpan.
  //     Nama diberi nomor halaman supaya mudah ditelusuri saat memeriksa.
  i = 0;
  out = out.replace(
    /<td class="pspp-blank" contenteditable="true"><\/td>/g,
    (match, offset) => {
      // Hitung halaman ke berapa sel ini berada.
      const sebelum = out.slice(0, offset);
      const halaman = (sebelum.match(/class="page[\s"]/g) || []).length;
      const nama = `${prefix}_b${halaman}_${++i}`;
      dibuat.push(nama);
      return (
        `<td class="pspp-blank" data-field="${nama}" ` +
        `contenteditable="true"></td>`
      );
    },
  );

  return { html: out, dibuat };
}

/* ------------------------------------------------------------------ */
/* Penanda otomatis untuk blangko hasil konversi PDF (PSPP 6-27)       */
/* ------------------------------------------------------------------ */

function escapeHtmlAttr(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Nama field dari label kolom, mis. "Nomor Tanda Terima" -> nomor_tanda_terima. */
function slugField(value) {
  const slug = String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);
  return slug || "isi";
}

/**
 * Span isian absolut untuk blangko hasil konversi PDF.
 *
 * Blangko ini menempatkan semua teks dengan `position:absolute`, sehingga
 * isian baru juga harus absolut. `cover` dipakai bila isian menimpa teks
 * contoh yang sudah tercetak (mis. "…/…./20.." atau "Ada/Tidak ada..)").
 */
function buatSpanField({
  key,
  label,
  left,
  top,
  width,
  height = 13,
  placeholder = "",
  textarea = false,
  cover = false,
  align = "left",
  fontSize = 11,
}) {
  const gaya = [
    "position:absolute",
    `left:${Number(left).toFixed(2)}pt`,
    `top:${Number(top).toFixed(2)}pt`,
    `width:${Math.max(12, Number(width)).toFixed(2)}pt`,
    `height:${Math.max(9, Number(height)).toFixed(2)}pt`,
    "line-height:1.15",
    `font-size:${Number(fontSize).toFixed(1)}pt`,
    `text-align:${align}`,
    "white-space:nowrap",
    "overflow:hidden",
    cover ? "background:#fff;z-index:4" : "",
  ].filter(Boolean).join(";");
  return (
    `<span class="pspp-field pspp-manual-field" ` +
    `data-field="${escapeHtmlAttr(key)}" ` +
    `data-label="${escapeHtmlAttr(label)}" ` +
    `data-placeholder="${escapeHtmlAttr(placeholder)}" ` +
    `${textarea ? 'data-input="textarea" ' : ""}` +
    `contenteditable="true" style="${gaya}"></span>`
  );
}

/** Huruf judul: kata sambung tetap kecil, kata lain berhuruf besar di awal. */
function rapikanHurufLabel(value) {
  const kecil = new Set([
    "dan", "atau", "yang", "di", "ke", "dari", "untuk", "pada", "dalam",
    "dengan", "oleh", "sebagai", "serta", "per", "atas", "tentang",
  ]);
  return String(value || "")
    .split(" ")
    .filter(Boolean)
    .map((kata, i) => {
      if (i > 0 && kecil.has(kata.toLowerCase())) return kata.toLowerCase();
      return kata.charAt(0).toUpperCase() + kata.slice(1);
    })
    .join(" ");
}

/** Ringkas satu potong teks menjadi label pendek. */
function ringkasPotonganLabel(teks) {
  let t = String(teks || "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  t = t.replace(/^[*\/)\-.\s]+|[*\/)\s]+$/g, "").trim();

  const bagian = t.split(/(?:[.;:]\s+|,\s+)/).filter(Boolean);
  t = (bagian[bagian.length - 1] || t).trim();

  // Buang penanda daftar seperti "a." atau "1)" tetapi jangan memotong
  // kata biasa seperti "tanggal" menjadi "anggal".
  t = t.replace(/^(?:\d+[.)]|[a-z][.)])\s*/i, "").trim();
  const buang = /^(?:pada|bahwa|berdasarkan|terhadap|dengan|yang|dan|atau|untuk|dari|di|ke|ini|itu|tersebut|sebagai|sesuai|tentang|bagi|serta|oleh|kepada|dalam)\s+/i;
  let putaran = 0;
  while (buang.test(t) && putaran++ < 6) t = t.replace(buang, "").trim();

  let kata = t.split(" ").filter(Boolean);
  if (kata.length > 6) kata = kata.slice(-6);
  t = kata.join(" ").replace(/[.,;:]+$/g, "").trim();
  if (t.length > 60) t = t.slice(0, 60).replace(/\s+\S*$/, "").trim();
  return t ? rapikanHurufLabel(t) : "";
}

/**
 * Ringkas teks sebelum titik-titik menjadi label pendek.
 * Contoh: "Berita Acara Verifikasi, tanggal….." -> "Tanggal".
 * Teks yang langsung mendahului titik lebih diutamakan; konteks hanya
 * dipakai bila teks itu kosong atau cuma tanda baca.
 */
function ringkasLabelOtomatis(context, sebelum) {
  const langsung = ringkasPotonganLabel(sebelum);
  if (
    langsung &&
    langsung.length >= 3 &&
    langsung.split(" ").length <= 8 &&
    !/^(?:Dan|Yang|Atau|Dengan|Pada|Oleh|Kepada)$/i.test(langsung)
  ) {
    return langsung;
  }
  return ringkasPotonganLabel((context + " " + sebelum).slice(-240));
}

/**
 * Ganti sisa deretan titik pada blangko konversi PDF menjadi isian.
 * Hanya deretan >= 3 karakter (titik/ellipsis) supaya tanda baca seperti
 * "20.." atau "ada..)" tidak ikut menjadi isian.
 */
function autoMarkDotted(html, formCode) {
  const prefix = formCode.toLowerCase();
  let nomor = 0;
  let dalamStyle = false;
  let dalamScript = false;
  // Jangan menambah pspp-field di dalam elemen yang SUDAH punya data-field
  // (mis. <span class="fld" data-field="nomor_register_putusan">…</span>).
  // Kalau tidak, satu blank menjadi dua isian bersarang dan menyetel isian
  // luar menghapus isian dalam.
  let dataFieldDepth = 0;
  let konteks = "";

  return html.replace(/(<[^>]+>)|([^<]+)/g, (utuh, tag, teks) => {
    if (tag) {
      const cierre = /^<\//.test(tag);
      const selfClose = /\/\s*>$/.test(tag) || /^<(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)\b/i.test(tag);
      if (!cierre && !selfClose && /\bdata-field\s*=/.test(tag)) dataFieldDepth++;
      if (cierre && /^<\/span\s*>/i.test(tag) && dataFieldDepth > 0) dataFieldDepth--;
      if (/^<style\b/i.test(tag)) dalamStyle = true;
      else if (/^<\/style\s*>/i.test(tag)) dalamStyle = false;
      else if (/^<script\b/i.test(tag)) dalamScript = true;
      else if (/^<\/script\s*>/i.test(tag)) dalamScript = false;
      return tag;
    }
    if (dalamStyle || dalamScript) return teks;
    // Elemen yang sudah `data-field` (mis. .fld) tidak boleh dibungkus lagi,
    // tetapi titik contoh di dalamnya harus dibersihkan supaya panel kiri
    // tidak menganggap titik itu sebagai nilai awal.
    if (dataFieldDepth > 0) return teks.replace(/[.…]{3,}/g, "");

    let hasil = "";
    let posisi = 0;
    const pola = /[.…]{3,}/g;
    let m;
    while ((m = pola.exec(teks)) !== null) {
      const deret = m[0];
      const sebelum = teks.slice(posisi, m.index);
      hasil += sebelum;
      const label = ringkasLabelOtomatis(konteks, sebelum);
      const key = `${prefix}_auto_${++nomor}`;
      hasil +=
        `<span class="pspp-field" data-field="${key}" ` +
        `data-label="${escapeHtmlAttr(label)}" ` +
        `data-placeholder="${escapeHtmlAttr(deret)}" contenteditable="true"></span>`;
      konteks = (konteks + " " + sebelum).slice(-240);
      posisi = m.index + deret.length;
    }
    hasil += teks.slice(posisi);
    konteks = (konteks + " " + teks.slice(posisi)).slice(-240);
    return hasil;
  });
}

/**
 * Tambahkan isian pada baris identitas yang hanya berakhir dengan titik dua
 * (mis. "Nama Pekerjaan :", "Kewarganegaraan :") pada blangko konversi PDF.
 * Isian diposisikan tepat di kanan titik dua, selebar sisa halaman.
 */
function markColonBlanks(html, formCode) {
  const prefix = formCode.toLowerCase();
  let nomor = 0;
  const labelPola =
    /^(?:\d+\.?[a-z]?\.?\s*)?(nama(?: pekerjaan)?|pekerjaan|kewarganegaraan|alamat(?: e-?mail)?|nomor(?: telepon\/hp)?|telepon\/hp|e-?mail|jabatan|instansi|nama petugas|ketua majelis|anggota majelis|pimpinan mediasi|sekretaris(?: majelis)?|hari\/tanggal|waktu|tempat(?: kejadian)?|agenda|perihal|nomor register|nomor tanda terima|tanggal|bulan|tahun|pukul|tempat\/tanggal lahir|tempat\/tgl lahir|warga negara|nama penerima|nama pemberi|nama saksi|nama ahli|ktp|surat kuasa kampanye)\s*:?$/i;

  const bagianHalaman = html.split(/(?=<div class="page[\s"])/);
  const hasilHalaman = bagianHalaman.map((halaman) => {
    const lebarM = halaman.match(
      /<div class="page[^"]*"[^>]*style="[^"]*width:([\d.]+)pt/,
    );
    const lebarHalaman = lebarM ? parseFloat(lebarM[1]) : 595.3;

    const spans = [];
    const re = /<span\b[^>]*style="([^"]*)"[^>]*>([\s\S]*?)<\/span>/g;
    let m;
    while ((m = re.exec(halaman)) !== null) {
      const style = m[1];
      const left = parseFloat((style.match(/left:([\d.]+)pt/) || [])[1] || "0");
      const top = parseFloat((style.match(/top:([\d.]+)pt/) || [])[1] || "0");
      const teks = m[2]
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
      spans.push({
        mulai: m.index,
        akhir: m.index + m[0].length,
        left,
        top,
        teks,
        hasDataField: /\bdata-field\s*=/.test(m[0] || ""),
      });
    }

    const kandidat = [];
    spans.forEach((s) => {
      if (s.teks !== ":") return;
      const sebaris = spans.filter(
        (x) => x !== s && Math.abs(x.top - s.top) <= 3.5,
      );
      const kanan = sebaris.filter(
        (x) =>
          x.left > s.left + 4 &&
          !/^[*)\s]+$/.test(x.teks || "") &&
          // Area kanan yang SUDAH jadi isian (mis. .fld data-field atau
          // pspp-field) cukup dianggap terisi walau titik contohnya kosong.
          (x.teks || x.hasDataField),
      );
      if (kanan.length) return;

      // Hanya ambil label yang satu kolom dengan titik dua. Blangko
      // mendatar (mis. PSPP 22) punya dua kolom teks pada baris yang sama;
      // tanpa batas jarak, label kolom kiri ikut terbaca dan kolom isian
      // di kolom kanan tidak terbentuk.
      const kiri = sebaris
        .filter((x) => x.left < s.left - 1 && x.left >= s.left - 180)
        .sort((a, b) => a.left - b.left);
      let label = kiri.map((x) => x.teks).join(" ").replace(/\s+/g, " ").trim();
      // Buang penanda daftar di awal label: "1.a.", "2.", "b.", "d.", dst.
      // Sebelumnya hanya penanda berangka yang dibuang, sehingga baris
      // "b. Kewarganegaraan :" tidak dikenali dan kolomnya tidak pernah
      // mendapat isian. Akibatnya PSPP 6, 7, 12, dan beberapa blangko lain
      // hanya menampilkan sebagian identitas.
      label = label.replace(/^(?:(?:(?:\d+\.?[a-z]?\.?)|(?:[a-z]\.))\s*)+/i, "").trim();
      const kata = label.split(" ").filter(Boolean);
      if (kata.length > 4) label = kata.slice(-4).join(" ");
      if (!label || !labelPola.test(label)) return;
      kandidat.push({ s, label });
    });

    if (!kandidat.length) return halaman;

    let keluaran = "";
    let posisi = 0;
    kandidat.forEach(({ s, label }) => {
      const key = `${prefix}_kolom_${++nomor}`;
      const left = s.left + 8;
      const lebar = Math.max(40, lebarHalaman - left - 36);
      const field =
        `<span class="pspp-field pspp-colon-field" data-field="${key}" ` +
        `data-label="${escapeHtmlAttr(rapikanHurufLabel(label))}" ` +
        `data-placeholder="....." contenteditable="true" ` +
        `style="position:absolute;left:${left.toFixed(2)}pt;top:${s.top.toFixed(2)}pt;` +
        `width:${lebar.toFixed(2)}pt;height:14pt;line-height:1.2"></span>`;
      keluaran += halaman.slice(posisi, s.akhir) + field;
      posisi = s.akhir;
    });
    keluaran += halaman.slice(posisi);
    return keluaran;
  });
  return hasilHalaman.join("");
}

/** Deret isian untuk satu blok daftar bernomor. */
function deretField(prefix, label, jumlah, topAwal, jarak, left, width, height = 13, fontSize = 10, textarea = false) {
  return Array.from({ length: jumlah }, (_, i) => ({
    key: `${prefix}_${i + 1}`,
    label: `${label} ${i + 1}`,
    left,
    top: topAwal + i * jarak,
    width,
    height,
    fontSize,
    textarea,
  }));
}

/**
 * Isian tambahan untuk blangko yang area isinya tidak bertitik.
 *
 * PSPP 10 (daftar alat bukti), PSPP 14 (jadwal), dan PSPP 22 (formulir
 * penyelesaian sengketa) adalah hasil konversi PDF: tabel dan daftar
 * bernomor tidak punya deretan titik, jadi `autoMarkDotted` tidak bisa
 * menemukannya. Konfigurasi ini menambahkan isian pada posisi kolom/baris
 * yang terlihat di blangko.
 */
const MANUAL_FIELDS = {
  PSPP10: Array.from({ length: 5 }, (_, i) => {
    const r = i + 1;
    const top = 378 + i * 28;
    return [
      { key: `pspp10_r${r}_no`, label: `Baris ${r} — No`, left: 139.5, top, width: 52, height: 13, fontSize: 9.5, align: "center" },
      { key: `pspp10_r${r}_nama_bukti`, label: `Baris ${r} — Nama Alat Bukti`, left: 222.65, top, width: 160, height: 13, fontSize: 9.5 },
      { key: `pspp10_r${r}_keterangan`, label: `Baris ${r} — Keterangan`, left: 392.4, top, width: 150, height: 13, fontSize: 9.5 },
    ];
  }).flat(),

  PSPP14: Array.from({ length: 3 }, (_, i) => {
    const r = i + 1;
    const top = 239.5 + i * 22;
    return [
      { key: `pspp14_r${r}_hari_tanggal`, label: `Baris ${r} — Hari/Tanggal`, left: 51, top, width: 94, height: 14, fontSize: 9 },
      { key: `pspp14_r${r}_jam`, label: `Baris ${r} — Jam`, left: 150.5, top, width: 44, height: 14, fontSize: 9 },
      { key: `pspp14_r${r}_pimpinan`, label: `Baris ${r} — Pimpinan Mediasi/Majelis Adjudikasi`, left: 200.2, top, width: 138, height: 14, fontSize: 8.5 },
      { key: `pspp14_r${r}_agenda`, label: `Baris ${r} — Agenda`, left: 344, top, width: 104, height: 14, fontSize: 9 },
      { key: `pspp14_r${r}_tempat`, label: `Baris ${r} — Tempat`, left: 453.2, top, width: 121, height: 14, fontSize: 9 },
    ];
  }).flat(),

  PSPP22: [
    // Halaman 1 — tanggal dan pilihan pada identitas.
    { key: "pspp22_tanggal", label: "Tanggal Surat", left: 456.65, top: 150.83, width: 82, height: 13, fontSize: 10, placeholder: "…/…./20..", cover: true },
    { key: "pspp22_ktp_pemohon", label: "KTP Pemohon", left: 577.55, top: 214.23, width: 88, height: 13, fontSize: 9.5, placeholder: "Ada/Tidak ada", cover: true },
    { key: "pspp22_surat_kuasa_pemohon", label: "Surat Kuasa Kampanye Pemohon", left: 578.4, top: 230.03, width: 88, height: 13, fontSize: 9, placeholder: "Ada/Tidak ada", cover: true },
    { key: "pspp22_ktp_termohon", label: "KTP Termohon", left: 576.67, top: 295.64, width: 88, height: 13, fontSize: 9.5, placeholder: "Ada/Tidak ada", cover: true },
    { key: "pspp22_surat_kuasa_termohon", label: "Surat Kuasa Kampanye Termohon", left: 577.44, top: 312.24, width: 88, height: 13, fontSize: 9, placeholder: "Ada/Tidak ada", cover: true },
    ...deretField("pspp22_permasalahan", "Permasalahan", 5, 362.04, 16.6, 78, 660, 14, 9.5, true),
    ...deretField("pspp22_tanggapan", "Tanggapan Termohon", 5, 494.44, 16.6, 78, 660, 14, 9.5, true),

    // Halaman 2 — bukti, hasil, dan hal yang disepakati.
    ...deretField("pspp22_bukti", "Bukti", 5, 72.34, 16.5, 78, 660, 14, 9.5, true).map((f) => ({ ...f, page: 2 })),
    { key: "pspp22_hasil", label: "Hasil Penyelesaian", left: 41.5, top: 254.94, width: 220, height: 14, fontSize: 10, placeholder: "Sepakat/Tidak Sepakat***)", cover: true, page: 2 },
    { key: "pspp22_putusan_pengawas", label: "Putusan Pengawas Pemilu", left: 568, top: 254.94, width: 168, height: 14, fontSize: 9.5, placeholder: "(kesepakatan)", page: 2 },
    ...deretField("pspp22_disepakati", "Hal yang Disepakati", 5, 304.54, 14.4, 65, 300, 12, 9, true).map((f) => ({ ...f, page: 2 })),
    ...deretField("pspp22_putusan", "Putusan Pengawas Pemilu", 5, 288.04, 16.5, 425, 300, 12, 9, true).map((f) => ({ ...f, page: 2 })),
  ],
};

/** Sisipkan isian manual ke halaman yang sesuai (1-based). */
function markManualFields(html, formCode) {
  const daftar = MANUAL_FIELDS[formCode];
  if (!daftar || !daftar.length) return html;
  const halaman = html.split(/(?=<div class="page[\s"])/);
  // Urutkan sesuai posisi visual supaya urutan isian di panel kiri juga
  // mengikuti urutan blangko (atas ke bawah, kiri ke kanan).
  const urut = [...daftar].sort(
    (a, b) =>
      (a.page || 1) - (b.page || 1) ||
      a.top - b.top ||
      a.left - b.left,
  );
  for (const field of urut) {
    const indeks = field.page || 1;
    if (!halaman[indeks]) continue;
    const span = buatSpanField(field);
    const isiHalaman = halaman[indeks];
    // Cari span pertama yang posisinya di bawah isian ini, lalu sisipkan
    // sebelum span tersebut. Dengan begitu isian tidak menumpuk di akhir
    // halaman dan panel kiri tetap urut.
    const reTop = /<span\b[^>]*style="[^"]*top:([\d.]+)pt/g;
    let m;
    let sisip = -1;
    while ((m = reTop.exec(isiHalaman)) !== null) {
      if (parseFloat(m[1]) > field.top + 1) {
        sisip = m.index;
        break;
      }
    }
    if (sisip < 0) {
      const tutup = isiHalaman.lastIndexOf("</div>");
      sisip = tutup < 0 ? isiHalaman.length : tutup;
    }
    halaman[indeks] = isiHalaman.slice(0, sisip) + span + isiHalaman.slice(sisip);
  }
  return halaman.join("");
}

/**
 * Buku register (PSPP 24, 25, 27) berupa tabel bergaris tanpa titik isian.
 * Satu isian dibuat untuk SETIAP KOLOM pada setiap baris, bukan satu isian
 * selebar baris. Dengan begitu petugas bisa mengisi Hari/Tanggal, Nomor,
 * Pemohon, Termohon, dan Keterangan secara terpisah.
 */
const BOOK_COLUMNS = {
  PSPP24: [
    "Hari/Tanggal",
    "Nomor Tanda Terima Permohonan",
    "Dokumen Pemohon",
    "Dokumen Termohon",
    "Pihak Terkait",
    "Dokumen yang Disampaikan",
    "Pihak Terkait (Jika Ada)",
    "Dokumen yang Disampaikan (Jika Ada Perbaikan)",
    "Keterangan (Jika Ada Perbaikan)",
  ],
  PSPP25: [
    "Nomor Tanda Terima Permohonan",
    "Nomor Register",
    "Tanggal Register",
    "Pemohon",
    "Termohon",
    "Pihak Terkait (Jika Ada)",
    "Keterangan",
  ],
  PSPP27: [
    "Nomor Pencatatan",
    "Tanggal Penerimaan",
    "Perihal Sengketa",
    "Pemohon",
    "Termohon",
    "Hasil Penyelesaian",
    "Putusan",
    "Keterangan",
  ],
};

function markBookRows(html, formCode) {
  const labelKolom = BOOK_COLUMNS[formCode];
  if (!labelKolom) return html;
  const prefix = formCode.toLowerCase();

  const bagianHalaman = html.split(/(?=<div class="page[\s"])/);
  return bagianHalaman
    .map((halaman) => {
      // Batas kolom diambil dari garis vertikal tabel. Blangko hasil
      // konversi PDF memakai <div class="vl"> dengan left/top/height.
      const vl = [];
      const reVl = /<div class="vl"[^>]*style="left:([\d.]+)pt;top:([\d.]+)pt;height:([\d.]+)pt/g;
      let mv;
      while ((mv = reVl.exec(halaman)) !== null) {
        const left = parseFloat(mv[1]);
        const top = parseFloat(mv[2]);
        const height = parseFloat(mv[3]);
        if (height > 40) vl.push({ left, top, height });
      }
      const batas = [...new Set(vl.map((v) => Math.round(v.left * 10) / 10))].sort((a, b) => a - b);
      // Jumlah garis = jumlah kolom + 1. Kolom pertama ("No") tidak diberi
      // isian karena nomor baris sudah tercetak, jadi labelKolom berisi
      // kolom data saja: garis = labelKolom + 2.
      if (batas.length !== labelKolom.length + 2) return halaman;

      const spans = [];
      const re = /<span\b([^>]*)>([^<]*)<\/span>/g;
      let m;
      while ((m = re.exec(halaman)) !== null) {
        const style = (m[1].match(/style="([^"]*)"/) || [])[1] || "";
        const teks = m[2].replace(/\s+/g, " ").trim();
        if (!teks) continue;
        spans.push({
          teks,
          left: parseFloat((style.match(/left:([\d.]+)pt/) || [])[1] || "0"),
          top: parseFloat((style.match(/top:([\d.]+)pt/) || [])[1] || "0"),
          akhir: m.index + m[0].length,
        });
      }
      if (spans.length < 6) return halaman;

      // Nomor baris adalah span "1, 2, 3, dst" dengan left hampir sama.
      const kandidat = spans.filter((s) => /^(?:\d{1,2}|dst)$/i.test(s.teks));
      const angka = kandidat.filter((s) => /^\d+$/.test(s.teks));
      if (!angka.length) return halaman;

      const hitung = new Map();
      angka.forEach((s) => {
        const k = Math.round(s.left);
        hitung.set(k, (hitung.get(k) || 0) + 1);
      });
      const refLeft = [...hitung.entries()].sort((a, b) => b[1] - a[1])[0][0];
      const baris = kandidat
        .filter((s) => Math.abs(s.left - refLeft) <= 10)
        .sort((a, b) => a.top - b.top)
        .filter((s, i, arr) => i === 0 || s.top - arr[i - 1].top > 5);
      if (baris.length < 2) return halaman;

      const bawahTabel = Math.max(...vl.map((v) => v.top + v.height));
      const fields = [];
      baris.forEach((r, i) => {
        const rowTop = r.top - 2;
        const rowBottom = i + 1 < baris.length ? baris[i + 1].top - 2 : bawahTabel - 1;
        const height = Math.max(9, Math.min(16, rowBottom - rowTop - 1));
        for (let c = 1; c < batas.length - 1; c++) {
          const kiri = batas[c] + 1;
          const kanan = batas[c + 1];
          const lebar = Math.max(20, kanan - kiri - 1);
          const label = labelKolom[c - 1];
          fields.push(buatSpanField({
            key: `${prefix}_r${i + 1}_${slugField(label)}`,
            label: `Baris ${i + 1} — ${label}`,
            left: kiri,
            top: rowTop,
            width: lebar,
            height,
            fontSize: 8.5,
          }));
        }
      });

      // Sisipkan setelah nomor baris terakhir; posisi absolut membuat
      // tampilannya tetap di kolom masing-masing.
      const akhir = Math.max(...baris.map((s) => s.akhir));
      return halaman.slice(0, akhir) + fields.join("") + halaman.slice(akhir);
    })
    .join("");
}

/* ------------------------------------------------------------------ */
/* Kop surat: ukuran & posisi sesuai Kop pada dasarnya              */
/* ------------------------------------------------------------------ */

/**
 * Perbandingan ukuran kop terhadap Kop aslinya (1 = ukuran asli).
 *
 * Kop harus TIDAK terlalu besar dan TIDAK terlalu kecil, sehingga tidak
 * pernah diperkecil. Logo Bawaslu & lambang Garuda dikembalikan ke proporsi
 * blangko resmi (Kop pada dasarnya).
 */
const KOP_SKALA = 1;

/**
 * Sesuaikan kop surat pada HALAMAN PERTAMA saja.
 *
 * Kop pada dasarnya: ukuran dari blangko resmi (KOP_SKALA = 1, tidak
 * pernah diperkecil) dan posisi dari nilai asli tiap blangko (hasil konversi
 * PDF) — tidak ada lagi koreksi margin/kepala yang menggeser kop dari posisi
 * aslinya. Yang diubah:
 *
 *  1. Lebar `.kop` (logo Bawaslu) dikalikan KOP_SKALA. Tepi kirinya tetap,
 *     karena kop memang rata dengan margin kiri teks.
 *  2. Lebar `.gambar` (lambang Garuda / blok QR) juga dikalikan KOP_SKALA.
 *     Bila gambarnya di tengah halaman, `margin-left` digeser setengah
 *     selisih lebar supaya titik tengahnya tidak bergeser. Gambar yang
 *     menempel di tepi kiri dibiarkan menempel.
 *
 * Angka ditulis kembali ke atribut `style` sehingga hasilnya tetap HTML
 * biasa - tidak ada trik CSS yang bisa mengacaukan cetak/PDF.
 *
 * @param {string} html  markup satu blangko (seluruh halaman)
 * @returns {string}
 */
function rapatkanKop(html) {
  // Batasi pekerjaan pada halaman pertama.
  const awal = html.search(/<div class="page[\s"]/);
  if (awal < 0) return html;
  const sisa = html.slice(awal + 1);
  const berikutnya = sisa.search(/<div class="page[\s"]/);
  const akhir = berikutnya < 0 ? html.length : awal + 1 + berikutnya;
  let halaman = html.slice(awal, akhir);

  // (1) Logo Bawaslu (`.kop`): lebar dalam persen, rata kiri.
  halaman = halaman.replace(
    /(<div class="kop" style="width:)([\d.]+)(%;margin-left:[\d.]+%")/,
    (_utuh, buka, lebar, tutup) =>
      buka + (parseFloat(lebar) * KOP_SKALA).toFixed(2) + tutup,
  );

  // (2) Gambar lambang Garuda: selalu anak pertama `.isi`, jadi hanya
  //     gambar itulah yang disesuaikan. Gambar lain di halaman yang sama
  //     (mis. blok QR tanda tangan) tidak ikut tersentuh.
  halaman = halaman.replace(
    /(<div class="isi"[^>]*>)(\s*)(<div class="gambar" style="margin-left:)([\d.]+)(em;width:)([\d.]+)(em")/,
    (_utuh, isi, spasi, buka, kiri, tengah, lebar, tutup) => {
      const margin = parseFloat(kiri);
      const asal = parseFloat(lebar);
      const baru = asal * KOP_SKALA;
      // Di bawah 0,5 em gambar dianggap menempel di tepi kiri.
      const marginBaru = margin < 0.5 ? margin : margin + (asal - baru) / 2;
      return (
        isi + spasi + buka + marginBaru.toFixed(3) + tengah + baru.toFixed(3) + tutup
      );
    },
  );

  return html.slice(0, awal) + halaman + html.slice(akhir);
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

const cachePath = join(srcDir, "pspp-templates.good.json");
const entries = [];

if (existsSync(cachePath)) {
  const cache = JSON.parse(readFileSync(cachePath, "utf8"));
  for (const t of cache) {
    entries.push({
      code: t.code,
      label: t.label,
      short: t.short,
      orientasi: t.orientasi,
      ukuran: t.ukuran,
      css: t.css.replace(/margin-(top|bottom)\s*:\s*([\d.]+)%/g, (_m, sisi, angka) => {
        const v = parseFloat(angka);
        return v >= 2
          ? `margin-${sisi}: min(${angka}%, 1.8em)`
          : `margin-${sisi}: ${angka}%`;
      }),
      html: t.html,
    });
    console.log(
      `  ${t.code.padEnd(6)} ${String((t.html.match(/data-field="/g) || []).length).padStart(2)} field (cache)`,
    );
  }
} else {
for (const form of FORMS) {
  const path = join(srcDir, form.file);
  const raw = readFileSync(path, "utf8");

  const css = scopeCss(extractCss(raw), ".pspp-doc");
  let body = extractBody(raw);
  body = markFields(body, MARKERS[form.code] || []);
  const blank = markBlankAreas(body, form.code);
  body = blank.html;
  if (!MARKERS[form.code]) {
    body = autoMarkDotted(body, form.code);
    body = markColonBlanks(body, form.code);
    body = markManualFields(body, form.code);
    body = markBookRows(body, form.code);
  }
  body = wrapSheets(body);
  body = rapatkanKop(body);

  // Orientasi & ukuran kertas diambil dari sumber:
  //  - `<body data-orientasi="...">`  : portrait / landscape
  //  - `<body data-ukuran="WxH">`     : ukuran asli MediaBox PDF, satuan point
  //
  // Ukuran asli dipakai apa adanya, tetapi bila lebih besar dari kertas A4
  // pada sisi mana pun, blangko diperkecil proporsional sampai muat. Contoh:
  // PSPP 22 berukuran 279,4 x 215,9 mm (Letter mendatar) — tingginya melebihi
  // A4 mendatar 210 mm, jadi diperkecil menjadi 271,9 x 210 mm.
  const orientasi = /data-orientasi="landscape"/i.test(raw) ? "landscape" : "portrait";
  const ukuran = hitungUkuranKertas(raw, orientasi);

  entries.push({
    code: form.code,
    label: form.label,
    short: form.short,
    orientasi,
    ukuran,
    css,
    html: body,
  });

  const marked = (body.match(/data-field="/g) || []).length;
  console.log(
    `  ${form.code.padEnd(6)} ${String(marked).padStart(2)} field ditandai ` +
      `(${blank.dibuat.length} area kosong), CSS ${css.length} byte`,
  );
}
}

/* CSS bersama: gaya tampilan & perilaku isian di layar aplikasi. */
const SHARED_CSS = `
/* Dokumen PSPP di dalam SENTRA — kertas cetak F4.

   Blangko aslinya A4, tetapi SENTRA mencetak semuanya di kertas F4
   (215 x 330 mm). Isi blangko diperbesar seragam supaya memenuhi lebar F4;
   ukuran halaman hasil skala itu disuntik per-blangko lewat variabel
   --pspp-w / --pspp-h (lihat renderPsppDocument di app-core.js), karena
   tidak semua blangko A4: PSPP 22 = Letter mendatar, PSPP 24 & 25 = A4
   mendatar penuh.

   max-width 100% penting: tanpa itu dokumen tetap selebar kertas asli
   (294 mm untuk PSPP 24/25) walau jendela lebih sempit, sehingga tabel di
   sisi kanan terpotong. Batas 794px menjaga semua blangko tampil dengan
   ukuran layar yang sama, baik potret maupun mendatar. */
.pspp-doc {
  width: min(var(--pspp-w, 215mm), 794px);
  max-width: 100%;
  margin: 0 auto;
  background: #ffffff;
  color: #000000;
  font-family: "Bookman Old Style", "URW Bookman", Georgia, "Times New Roman", serif;
  box-sizing: border-box;
}

.pspp-doc .pspp-sheet {
  page-break-after: always;
  break-after: page;
}

.pspp-doc .pspp-sheet:last-child {
  page-break-after: auto;
  break-after: auto;
}

/* Kop blangko PSPP 3 digambar dengan CSS (bukan <img class="kop">), jadi tidak
   ikut dirapatkan oleh \`rapatkanKop\` di scripts/build-pspp.mjs. Ukurannya
   disamakan di sini supaya besar kop semua blangko tetap seragam:
   32 % x KOP_SKALA. */
.pspp-doc .logo-container {
  width: ${(32 * KOP_SKALA).toFixed(2)}%;
}

/* ---------------------------------------------------------------------
   HALAMAN BERPENANDA KERTAS

   Blangko hasil konversi PDF membawa rasio halaman aslinya di CSS-nya
   sendiri. Di layar, lebar mengikuti wadah (max 794px) dan tingginya
   dihitung dari rasio itu.

   TINGGI MINIMUM, BUKAN TETAP
   ---------------------------
   Kalau isian diisi teks panjang, halaman HARUS boleh memanjang ke bawah
   (seperti Word yang mendorong isi ke halaman berikutnya). Dengan tinggi
   tetap, teks panjang pada tabel PSPP 24/25 melimpah keluar kertas dan
   menimpa isi lain. Jadi tingginya ditetapkan sebagai MINIMUM setinggi
   kertas aslinya; lebihnya tumbuh ke bawah.

   Properti aspect-ratio diganti dengan min-height karena aspect-ratio hanya
   menentukan tinggi PILIHAN — isi yang lebih tinggi tetap melimpah tanpa
   memanjangkan kotaknya. Nilai --pspp-lbh = tinggi/lebar kertas asli,
   dikalikan lebar halaman (100cqw) supaya skalanya sama dengan layar.
   --------------------------------------------------------------------- */
.pspp-doc .page {
  max-width: min(100%, 794px);
  aspect-ratio: auto !important;
  height: auto !important;
  min-height: 0;
}

.pspp-doc .page-inner {
  height: auto;
  min-height: calc(100cqw * var(--pspp-lbh, 1.4143));
}

/* ---------------------------------------------------------------------
   AREA KOSONG TANPA TITIK

   Sebagian tempat menulis di blangko asli memang dibiarkan kosong (tanpa
   deretan titik): kolom setelah ":" pada blok identitas, kolom nilai
   pemberi kuasa, dan sel tabel "Jumlah Dokumen". Area itu tidak bisa
   ditandai lewat deretan titik, jadi diberi penanda sendiri.

   Tujuannya sama: petugas tetap bisa mengisi, tanpa membuat kalimat di
   sekitarnya ikut bisa diketik (yang akan merusak susunan blangko).
   --------------------------------------------------------------------- */
.pspp-doc .pspp-blank {
  display: inline-block;
  vertical-align: top;
  outline: none;
  min-width: 1em;
  cursor: text;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  max-width: 100%;
}

/* Penanda halus saat kursor melintas, supaya kolom kosong terlihat sebagai
   tempat menulis. Hanya tampil di layar (lihat aturan @media print di bawah),
   dan memakai background sehingga tata letak tidak bergeser sedikit pun. */
.pspp-doc .pspp-blank:hover {
  background: rgba(254, 249, 195, 0.55);
}

/* Isian bertitik juga diberi penanda yang sama saat melintas. */
.pspp-doc .pspp-field:hover {
  background: rgba(254, 249, 195, 0.55);
}

/* PSPP1: kolom nilai pada baris identitas. Mengisi sisa lebar baris agar
   isian sejajar dengan kolom ":" di atasnya. */
.pspp-doc .id-val {
  flex: 1;
  min-width: 0;
  padding-left: 0.6em;
  line-height: 1.38;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

/* PSPP2: kolom nilai identitas pemberi kuasa. */
.pspp-doc .pemberi-val.pspp-blank {
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

/* PSPP3: sel tabel kosong. */
.pspp-doc td.pspp-blank {
  vertical-align: middle;
  text-align: center;
  padding: 2px 4px;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.pspp-doc .pspp-blank:focus {
  background: #fef9c3;
  box-shadow: 0 0 0 1px #eab308 inset;
}

@media print {
  /* Penanda hover & fokus tidak boleh ikut tercetak. */
  .pspp-doc .pspp-blank:hover,
  .pspp-doc .pspp-field:hover,
  .pspp-doc .pspp-blank:focus,
  .pspp-doc .pspp-field:focus {
    background: transparent;
    box-shadow: none;
  }
}

/* Isian bertitik — DIBUAT SAMA PERSIS dengan .b1-dot-field pada penanganan
   pelanggaran. Titik-titik HANYA bayangan CSS (:empty::before), bukan teks,
   dan lebar isian dikunci runtime dari panjang titik blangko asli
   (data-placeholder) oleh kunciLebarFieldPspp() di app-core.js. Karena
   lebarnya tetap, mengetik tidak pernah membuat teks "lompat", turun ke
   bawah, atau merusak tataan — persis seperti formulir pelanggaran. */
.pspp-doc .pspp-field {
  display: inline-block;
  /* Teks panjang melipat di dalam isian; penanda "1." tetap sejajar
     dengan baris PERTAMA teks (bukan turun ke baris terakhir). */
  vertical-align: top;
  outline: none;
  cursor: text;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.pspp-doc .pspp-field:empty::before,
.pspp-doc .pspp-field[data-kosong]::before {
  content: attr(data-placeholder);
  color: inherit;
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  vertical-align: bottom;
}

.pspp-doc .pspp-field:focus {
  background: #fef9c3;
  box-shadow: 0 0 0 1px #eab308 inset;
}

/* ---------------------------------------------------------------------
   PERATAAN SAAT ISIAN SUDAH TERISI

   Blangko asli memakai 'text-align-last: justify' supaya baris terakhir
   ikut penuh. Pada blangko KOSONG itu benar: deretan titik memang mengisi
   baris, jadi tidak terlihat ada yang diregangkan.

   Tetapi begitu isian diganti teks, teksnya jadi lebih panjang dan baris
   memecah. Baris terakhir yang tadinya pendek dipaksa penuh, sehingga sisa
   baris meregang dengan celah lebar tidak wajar ("Pemilu/    Calon").

   Perbaikannya: biarkan perataan rata kiri-kanan (format asli) tetap
   berlaku, tetapi baris terakhir tidak lagi dipaksa penuh — persis seperti
   dokumen rata kiri-kanan pada umumnya. Jadi format tidak berubah, hanya
   baris terakhir yang wajar.

   Catatan: ':has()' didukung Chrome/Edge 105+ dan Safari 15.4+.
   --------------------------------------------------------------------- */
.pspp-doc .line-justify {
  /* Format asli blangko tetap dipertahankan (rata kiri-kanan). Baris
     terakhir dibiarkan natural supaya teks isian tidak merenggang; ini
     tidak mengubah ukuran kertas F4 maupun tataan tabelnya. */
  text-align: justify;
  text-align-last: auto;
  overflow-wrap: anywhere;
}

/* Saat dicetak, isian kosong tetap tampil sebagai titik-titik blangko. */
@media print {
  .pspp-doc .pspp-field:focus {
    background: transparent;
    box-shadow: none;
  }
}
`.trim();

const fileContent = `/* =====================================================================
   BERKAS INI DIHASILKAN OTOMATIS — JANGAN DIEDIT MANUAL.

   Sumber : src/lib/pspp/pspp-*.source.html
   Skrip  : node scripts/build-pspp.mjs
   Alasan : blangko PSPP harus tampil persis seperti dokumen asli, jadi
            markup & CSS-nya dipertahankan apa adanya (hanya di-scope dan
            diberi penanda isian).

   Untuk mengubah tampilan formulir, edit file .source.html lalu jalankan
   \`npm run pspp\`.
   ===================================================================== */

export interface PsppTemplate {
  /** Kode model, dipakai sebagai nilai appState.activeFormModel. */
  code: string;
  /** Label panjang untuk dropdown & arsip. */
  label: string;
  /** Label pendek untuk badge/tab. */
  short: string;
  /** Orientasi kertas saat dicetak: "portrait" (A4) atau "landscape" (A4 mendatar). */
  orientasi: "portrait" | "landscape";
  /** Ukuran kertas cetak asli, dalam milimeter (mis. PSPP 22 = 279,4 x 215,9). */
  ukuran: { w: number; h: number; asli: boolean };
  /** CSS yang sudah di-scope ke .pspp-doc. */
  css: string;
  /** Markup halaman (tanpa <html>/<body>). */
  html: string;
}

/** CSS bersama untuk semua blangko PSPP. */
export const PSPP_SHARED_CSS = ${JSON.stringify(SHARED_CSS)};

export const PSPP_TEMPLATES: PsppTemplate[] = ${JSON.stringify(entries, null, 2)};

/** Cari template berdasarkan kode model. */
export function getPsppTemplate(code: string): PsppTemplate | undefined {
  return PSPP_TEMPLATES.find((t) => t.code === code);
}

/** True bila kode model termasuk blangko PSPP. */
export function isPsppModel(code: string): boolean {
  return PSPP_TEMPLATES.some((t) => t.code === code);
}
`;

writeFileSync(outFile, fileContent, "utf8");
console.log(`\n  -> ${outFile} (${fileContent.length} byte)`);
