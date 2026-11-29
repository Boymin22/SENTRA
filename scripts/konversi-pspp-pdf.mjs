/**
 * Konversi blangko PSPP 6, 7, 10-27 (hasil ekspor PDF -> HTML) menjadi
 * HTML SEMANTIK yang mengalir seperti dokumen Word.
 *
 * Menjalankan: node scripts/konversi-pspp-pdf.mjs [nomor...]
 *
 * MASALAH SUMBER
 * --------------
 * File sumber dibuat oleh alat konversi PDF: SETIAP KATA menjadi
 * `<span style="left:..pt;top:..pt">`. Tidak ada paragraf, tidak ada tabel,
 * dan jarak antar kata mengikuti posisi aslinya. Akibatnya:
 *   - spasi tampak berantakan (celah lebar di tengah kalimat),
 *   - tidak ada satu pun tempat yang bisa diketik,
 *   - teks yang lebih panjang akan saling menimpa karena posisinya dipaku.
 *
 * YANG DILAKUKAN SKRIP INI
 * ------------------------
 *  1. Mengukur posisi tiap kata di browser (lewat puppeteer), lalu
 *     mengelompokkannya menjadi BARIS berdasarkan koordinat `top`.
 *  2. Menggabungkan kata dalam satu baris memakai spasi wajar, bukan celah
 *     hasil posisi. Inilah yang membuat teks jadi rapi.
 *  3. Menggabungkan baris menjadi PARAGRAF hanya bila baris sebelumnya
 *     benar-benar penuh sampai margin kanan. Dengan begitu blok alamat dan
 *     blok tanda tangan tetap terpisah seperti aslinya, sementara kalimat
 *     panjang bisa mengalir ulang (wrap) seperti di Word.
 *  4. Mendeteksi TABEL dari garis mendatar + garis tegak yang berbagi
 *     kerangka. Batas kolom diambil dari garis tegak (`.vl`) karena itulah
 *     yang menentukan lebar kolom sebenarnya di blangko asli.
 *  5. Mengganti deretan titik menjadi `span.pspp-field`; sel tabel kosong
 *     dan baris bergaris kosong menjadi isian supaya bisa diketik.
 *  6. Mengganti kop surat dengan logo resmi yang SAMA seperti PSPP 1-3.
 *  7. Menyimpan hasilnya sebagai src/lib/pspp/pspp-<n>.source.html.
 *
 * Hasil itu kemudian diproses scripts/build-pspp.mjs seperti blangko lain
 * (CSS di-scope ke .pspp-doc, ukuran A4, dsb).
 */

import puppeteer from "puppeteer-core";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const SUMBER = String.raw`D:\TUGAS KULIAH\SEMESTER 7\PKL\Berkas Bawaslu\html ps`;
const TUJUAN = resolve(root, "src/lib/pspp");

/** Nomor blangko yang dikonversi (20 berkas: 6, 7, 10-27). */
const SEMUA = [6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27];

const diminta = process.argv.slice(2).map(Number).filter((n) => !Number.isNaN(n));
const DAFTAR = diminta.length ? diminta : SEMUA;

/* ------------------------------------------------------------------ */
/* Logo resmi (disalin dari PSPP 3 supaya kop surat semua blangko sama) */
/* ------------------------------------------------------------------ */

const sumberPspp3 = readFileSync(join(TUJUAN, "pspp-3.source.html"), "utf8");
const LOGO = sumberPspp3.match(/src="(data:image\/png;base64,[^"]+)"/)[1];

/* ------------------------------------------------------------------ */
/* Pembantu                                                            */
/* ------------------------------------------------------------------ */

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const bulat = (n, d = 2) => Number(n.toFixed(d));

/**
 * Baris label identitas yang di blangko asli diikuti ruang kosong untuk
 * ditulis tangan, mis. "a. Nama", "b. Pekerjaan", "c. Kewarganegaraan".
 *
 * Baris seperti ini tidak punya titik sama sekali, jadi tidak tertangkap
 * `jadikanIsian`. Kalau dibiarkan, kolomnya mati (tidak bisa diketik).
 *
 * Syaratnya ketat supaya baris isi paragraf tidak ikut dianggap label:
 * diawali penanda daftar (angka/huruf + titik), isinya pendek, dan tidak
 * diakhiri titik (kalimat biasa selalu diakhiri titik).
 */
function barisLabelKosong(teks) {
  const polos = teks.replace(/<[^>]*>/g, "").trim();
  if (!polos || polos.length > 32) return false;
  if (/[.,;:]$/.test(polos)) return false;
  return /^(?:\d+\.\s*)?[a-e]\.\s+\S/.test(polos);
}

/**
 * Sambung kembali kata yang terpotong oleh pemenggalan baris PDF.
 *
 * Alat konversi PDF kadang memotong satu kata menjadi dua baris, sehingga
 * hasilnya terbaca "disampaika n". Pola yang dipakai: satu huruf berdiri
 * sendiri tepat setelah sebuah kata. Huruf tunggal seperti itu tidak pernah
 * menjadi kata utuh pada blangko ini (penanda daftar selalu berbentuk "a."
 * atau "1."), jadi aman disambungkan.
 */
function sambungKata(teks) {
  return teks.replace(/([A-Za-z]{2,}) ([a-z])(?![A-Za-z])/g, "$1$2");
}

/**
 * Pecah satu baris menjadi beberapa KOLOM bila di dalamnya ada celah lebar.
 *
 * Blangko Bawaslu memakai beberapa kolom sejajar pada satu baris tanpa garis
 * tabel, mis. tanda tangan "Pemohon    Termohon" (PSPP 17) atau titik dua yang
 * ditumpuk rata pada blok identitas (PSPP 12). Kalau kata-kata itu digabung
 * dengan satu spasi, kolomnya hilang dan tampilan tidak lagi menyerupai aslinya.
 *
 * @returns {Array<Array>} daftar kelompok span; panjang 1 berarti baris biasa
 */
function pecahKolom(b) {
  const batas = b.fs * 2.5;
  const seg = [];
  let kini = [];
  for (let i = 0; i < b.isi.length; i++) {
    const s = b.isi[i];
    const sebelum = b.isi[i - 1];
    const celah = sebelum ? s.x - (sebelum.x + sebelum.w) : 0;

    // Tanda baca tunggal seperti ":" pada blok identitas selalu berdiri di
    // kolomnya sendiri walau jaraknya tidak terlalu lebar (PSPP 12: titik dua
    // ditumpuk rata pada satu x). Jadi pemisahnya bukan hanya jarak, tetapi
    // juga bentuk potongan yang berupa tanda baca saja.
    const tandaBaca = /^[:;]$/.test(s.teks.trim());
    if (sebelum && (celah > batas || tandaBaca)) {
      seg.push(kini);
      kini = [];
    }
    kini.push(s);
  }
  if (kini.length) seg.push(kini);
  return seg;
}

/**
 * Ubah deretan titik di dalam teks menjadi isian yang bisa diketik.
 *
 * Blangko asli menunjukkan tempat menulis dengan titik-titik ("ini.....tanggal").
 * Kalau hanya dibiarkan sebagai teks, petugas tidak bisa mengisi apa pun.
 *
 * Titiknya TIDAK dibuang: disimpan di `data-placeholder` lalu ditampilkan
 * kembali oleh CSS selama isian kosong, sehingga lebar baris saat kosong
 * sama persis dengan blangko aslinya.
 *
 * @param {string} html    potongan HTML
 * @param {string} prefix  awalan nama field (mis. "pspp15")
 * @param {{n:number}} hitungan  penghitung agar nama field unik
 */
function jadikanIsian(html, prefix, hitungan) {
  // Hanya bagian TEKS yang diproses. Atribut (termasuk data-placeholder yang
  // berisi titik) tidak boleh ikut berubah — kalau ikut, markup isian yang
  // sudah ada jadi rusak.
  //
  // CATATAN: sumber memakai DUA bentuk deretan titik —
  //   "..."  (titik biasa, U+002E)
  //   "…"    (karakter ellipsis, U+2026)
  // Keduanya sering BERCAMPUR dalam satu deret (mis. "….." = ellipsis + dua
  // titik) karena begitulah cara PDF mengekspor teksnya. Dulu polanya hanya
  // mengenali deret yang seluruhnya titik biasa atau seluruhnya ellipsis,
  // sehingga deret campuran terpotong dan isiannya jadi jauh lebih pendek
  // daripada blangko asli. Pola di bawah menangkap deret campuran sekaligus.
  return html
    .split(/(<[^>]*>)/)
    .map((bagian) => {
      if (bagian.startsWith("<")) return bagian;
      return bagian.replace(/[.…]+/g, (titik) => {
        // Satu karakter "…" setara TIGA titik, jadi ia sendiri sudah merupakan
        // tempat mengisi (mis. "bulan…," pada PSPP 6). Deret yang secara
        // tampilan belum mencapai tiga titik (mis. ".." pada "Ada/Tidak ada..)")
        // adalah bagian kalimat, bukan isian.
        const jumlah = [...titik].reduce((a, c) => a + (c === "…" ? 3 : 1), 0);
        if (jumlah < 3) return titik;
        const nama = `${prefix}_f${++hitungan.n}`;
        return (
          `<span class="pspp-field" data-field="${nama}" ` +
          `data-placeholder="${titik}" contenteditable="true"></span>`
        );
      });
    })
    .join("");
}

/**
 * Gabungkan potongan garis mendatar yang sebaris menjadi SATU garis.
 *
 * Blangko hasil ekspor PDF memecah satu garis bawah (mis. garis di bawah
 * "(nama lengkap)") menjadi belasan potongan kecil karena tiap kata punya
 * kotaknya sendiri. Kalau tiap potongan dibuat elemen sendiri, potongan itu
 * bertumpuk ke bawah dan tampak seperti garis miring bergerigi. Setelah
 * digabung, yang tersisa satu garis lurus seperti aslinya.
 *
 * @param {Array<{x,y,w}>} garis
 * @param {number} fs  ukuran huruf acuan untuk toleransi
 */
function gabungGaris(garis, fs) {
  const urut = [...garis].sort((a, b) => a.y - b.y || a.x - b.x);
  const hasil = [];

  for (const g of urut) {
    // Cari garis pada baris (y) yang sama yang ujungnya bersambung.
    const kawan = hasil.find(
      (h) => Math.abs(h.y - g.y) <= fs * 0.5 && g.x <= h.x + h.w + fs * 1.2,
    );
    if (kawan) {
      const kanan = Math.max(kawan.x + kawan.w, g.x + g.w);
      kawan.x = Math.min(kawan.x, g.x);
      kawan.w = kanan - kawan.x;
      continue;
    }
    hasil.push({ ...g });
  }

  return hasil;
}

/** Median dari sekumpulan angka. */
function median(angka) {
  if (!angka.length) return 0;
  const s = [...angka].sort((a, b) => a - b);
  const t = Math.floor(s.length / 2);
  return s.length % 2 ? s[t] : (s[t - 1] + s[t]) / 2;
}

/* ------------------------------------------------------------------ */
/* Pengukuran di browser                                               */
/* ------------------------------------------------------------------ */

/** Ambil geometri seluruh isi halaman (dalam pt, relatif ke tiap .page). */
async function ukurHalaman(page, berkas) {
  await page.goto(pathToFileURL(berkas).href, { waitUntil: "load", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 250));

  return page.evaluate(() => {
    const PT = 0.75; // 1 px = 0.75 pt
    return Array.from(document.querySelectorAll(".page")).map((pg) => {
      const pr = pg.getBoundingClientRect();
      const kotak = (el) => {
        const r = el.getBoundingClientRect();
        return {
          x: (r.left - pr.left) * PT,
          y: (r.top - pr.top) * PT,
          w: r.width * PT,
          h: r.height * PT,
        };
      };
      const spans = Array.from(pg.querySelectorAll(":scope > span")).map((el) => ({
        ...kotak(el),
        teks: el.textContent,
        fs: parseFloat(getComputedStyle(el).fontSize) * PT,
        miring: el.classList.contains("i"),
        field: el.dataset.field || "",
      }));
      return {
        lebar: pr.width * PT,
        tinggi: pr.height * PT,
        spans,
        garis: Array.from(pg.querySelectorAll(":scope > div.hl")).map(kotak),
        tegak: Array.from(pg.querySelectorAll(":scope > div.vl")).map(kotak),
        gambar: Array.from(pg.querySelectorAll(":scope > img")).map((el) => {
          const k = kotak(el);
          // Gambar diperkecil dulu (2x ukuran tampil) supaya berkas template
          // tidak membengkak. Logo Garuda dan blok QR legalisasi tetap
          // dipertahankan apa adanya karena itu bagian resmi blangko.
          let src = el.getAttribute("src") || "";
          try {
            const lebar = Math.min(420, Math.max(80, Math.round(k.w * 2)));
            const rasio = (el.naturalHeight || 1) / (el.naturalWidth || 1);
            const c = document.createElement("canvas");
            c.width = lebar;
            c.height = Math.max(1, Math.round(lebar * rasio));
            c.getContext("2d").drawImage(el, 0, 0, c.width, c.height);
            src = c.toDataURL("image/png");
          } catch {
            /* pakai src asli bila kanvas gagal */
          }
          return { ...k, src };
        }),
        // Kotak berwarna (biasanya latar judul tabel). Warna harus ikut
        // terbawa, kalau tidak judul tabel kehilangan latar biru mudanya dan
        // tampilan tidak lagi sama dengan blangko asli.
        isian: Array.from(pg.querySelectorAll(":scope > div.fl")).map((el) => ({
          ...kotak(el),
          warna: getComputedStyle(el).backgroundColor,
        })),
      };
    });
  });
}

/* ------------------------------------------------------------------ */
/* Pengelompokan baris                                                 */
/* ------------------------------------------------------------------ */

/**
 * Kelompokkan kata menjadi baris berdasarkan koordinat `top`.
 *
 * Toleransi memakai tinggi huruf, bukan angka tetap, karena tiap blangko
 * memakai ukuran huruf yang sedikit berbeda (10-12 pt).
 */
function jadiBaris(spans) {
  const urut = [...spans].sort((a, b) => a.y - b.y || a.x - b.x);
  const baris = [];

  for (const s of urut) {
    const akhir = baris[baris.length - 1];
    const tol = Math.max(1.4, s.fs * 0.3);
    if (akhir && Math.abs(s.y - akhir.y) <= tol) akhir.isi.push(s);
    else baris.push({ y: s.y, fs: s.fs, isi: [s] });
  }

  for (const b of baris) {
    b.isi.sort((a, c) => a.x - c.x);
    b.kiri = Math.min(...b.isi.map((s) => s.x));
    b.kanan = Math.max(...b.isi.map((s) => s.x + s.w));
    b.fs = Math.max(...b.isi.map((s) => s.fs));
  }

  return baris;
}

/**
 * Gabungkan kata dalam satu baris menjadi teks, dengan spasi wajar.
 *
 * Jarak antar kata TIDAK disalin dari posisi aslinya (itulah yang membuat
 * tampilan berantakan). Kata digabung dengan satu spasi bila ada celah
 * sedikit saja; celah sangat lebar dibiarkan sebagai pemisah agar tidak
 * menyatukan dua kolom yang berbeda.
 */
function teksBaris(b) {
  let out = "";
  for (let i = 0; i < b.isi.length; i++) {
    const s = b.isi[i];
    const sebelum = b.isi[i - 1];
    const celah = sebelum ? s.x - (sebelum.x + sebelum.w) : 0;

    // Celah > 0,16 huruf = spasi antar kata. Celah nyaris nol berarti kedua
    // span adalah POTONGAN SATU KATA (mis. "disampaika" + "n") akibat cara
    // PDF memecah teks — keduanya harus disambung tanpa spasi.
    //
    // Ambangnya kecil (0,1 huruf) karena pemecahan kata bisa menyisakan
    // celah tipis, sedangkan spasi sungguhan selalu >= 0,16 huruf.
    if (sebelum && celah > b.fs * 0.11) out += " ";

    if (s.field) {
      out +=
        `<span class="pspp-field" data-field="${s.field}" ` +
        `data-placeholder="${esc(s.teks.trim() || ".....")}" contenteditable="true"></span>`;
    } else if (s.miring) {
      out += `<i>${esc(s.teks)}</i>`;
    } else {
      out += esc(s.teks);
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Deteksi tabel                                                       */
/* ------------------------------------------------------------------ */

/**
 * Cari kerangka tabel: sekelompok garis mendatar yang sejajar, disertai
 * garis tegak di dalamnya. Garis tegak itulah batas kolom sebenarnya.
 *
 * @returns {Array<{atas,bawah,ys,x,w,kolomX:number[]}>}
 */
function deteksiTabel(h) {
  const hasil = [];

  // Kelompokkan garis mendatar menurut (x, lebar) yang sama.
  const kel = [];
  for (const g of [...h.garis].sort((a, b) => a.y - b.y)) {
    const cocok = kel.find((k) => Math.abs(k.x - g.x) < 3.5 && Math.abs(k.w - g.w) < 3.5);
    if (cocok) cocok.ys.push(g.y);
    else kel.push({ x: g.x, w: g.w, ys: [g.y] });
  }

  for (const k of kel) {
    if (k.ys.length < 3) continue;

    // Satu halaman bisa memuat DUA tabel berukuran sama (PSPP 21 halaman 4:
    // tabel bukti Pemohon lalu tabel bukti Pihak Terkait). Karena x dan
    // lebarnya sama, garis-garisnya dulu menyatu jadi satu kerangka raksasa
    // yang menelan paragraf di antaranya.
    //
    // Pemisahnya BUKAN sekadar jarak: satu tabel boleh punya baris judul yang
    // tinggi (PSPP 24: celah 64 pt di antara garisnya). Tanda yang pasti
    // adalah GARIS TEGAK: selama masih ada garis tegak yang menyeberangi
    // celah, kerangkanya tetap satu tabel. Kalau tidak ada, itu tabel lain.
    const ysSemua = [...k.ys].sort((a, b) => a - b);
    const jarak = [];
    for (let i = 1; i < ysSemua.length; i++) jarak.push(ysSemua[i] - ysSemua[i - 1]);
    const jarakKhas = median(jarak) || 0;
    const kelompok = [[ysSemua[0]]];
    for (let i = 1; i < ysSemua.length; i++) {
      const d = ysSemua[i] - ysSemua[i - 1];
      const lebarCelah = jarakKhas > 0 && d > jarakKhas * 2.2 + 4;
      const adaTegakMelintas =
        lebarCelah &&
        h.tegak.some(
          (v) =>
            v.x >= k.x - 6 &&
            v.x <= k.x + k.w + 6 &&
            v.y <= ysSemua[i - 1] + 6 &&
            v.y + v.h >= ysSemua[i] - 6,
        );
      if (lebarCelah && !adaTegakMelintas) kelompok.push([ysSemua[i]]);
      else kelompok[kelompok.length - 1].push(ysSemua[i]);
    }

    for (const ys of kelompok) {
      if (ys.length < 3) continue;
      const atas = ys[0];
      const bawah = ys[ys.length - 1];

      // Garis tegak yang berada di dalam kerangka ini.
      const tegak = h.tegak
        .filter((v) => v.x >= k.x - 6 && v.x <= k.x + k.w + 6 && v.y >= atas - 6 && v.y <= bawah + 6)
        .map((v) => v.x)
        .sort((a, b) => a - b);

      // Buang garis tegak yang berdekatan (sisa ketebalan garis).
      const kolomX = [];
      for (const x of tegak) {
        if (!kolomX.length || Math.abs(x - kolomX[kolomX.length - 1]) > 4) kolomX.push(x);
      }

      hasil.push({ atas, bawah, ys, x: k.x, w: k.w, kolomX });
    }
  }

  return hasil.sort((a, b) => a.atas - b.atas);
}

/**
 * Susun satu kerangka tabel menjadi <table>.
 *
 * Batas kolom diambil dari garis tegak; bila tidak ada, diperkirakan dari
 * posisi kiri sel yang berulang.
 *
 * @param {Array<{x,y,w,h,warna}>} isian  kotak berwarna di halaman (latar sel)
 */
function susunTabel(ker, baris, fs, tepiKiri, isian = []) {
  const dalam = baris.filter((b) => b.y >= ker.atas - fs * 0.9 && b.y <= ker.bawah + fs * 0.4);
  if (!dalam.length) return null;

  // Ukuran huruf tiap bagian tabel bisa berbeda dari teks halaman (PSPP 14:
  // judul kolom 11 pt, isi tabel 12 pt, teks lain 12 pt). Ukuran aslinya HARUS
  // dipertahankan, kalau tidak judul "HARI/TANGGAL" tidak muat di kolomnya lalu
  // terpotong jadi dua baris. Karena itu ukuran dicatat PER BARIS.
  const fsBaris = (kumpulan) => (kumpulan.length ? median(kumpulan.map((b) => b.fs)) || fs : fs);

  // Kolom: pakai garis tegak bila ada (paling akurat), kalau tidak pakai
  // posisi kiri sel yang muncul berulang.
  let batas = [...ker.kolomX];
  if (batas.length < 2) {
    const kiri = [];
    for (const b of dalam) for (const s of b.isi) kiri.push(s.x);
    kiri.sort((a, b) => a - b);
    batas = [];
    for (const x of kiri) {
      if (!batas.length || x - batas[batas.length - 1] > fs * 1.5) batas.push(x);
    }
  }
  if (batas.length < 2) return null;

  // Garis tegak terakhir adalah batas KANAN tabel, bukan awal kolom baru.
  // Tanpa pembuangan ini, muncul satu kolom kosong sempit di ujung kanan.
  const tepiKanan = ker.x + ker.w;
  if (batas.length > 2 && Math.abs(batas[batas.length - 1] - tepiKanan) < fs * 0.9) {
    batas = batas.slice(0, -1);
  }

  /** Indeks kolom untuk sebuah posisi x. */
  const kolomDari = (x) => {
    let idx = 0;
    for (let i = 0; i < batas.length; i++) if (x >= batas[i] - fs * 0.9) idx = i;
    return idx;
  };

  // Bagi baris menjadi pita menurut garis mendatar.
  const pita = [];
  for (let i = 0; i < ker.ys.length - 1; i++) {
    const atas = ker.ys[i];
    const bawah = ker.ys[i + 1];
    pita.push(dalam.filter((b) => b.y >= atas - fs * 0.75 && b.y < bawah - fs * 0.25));
  }
  // Baris di atas garis pertama = judul kolom.
  const atasGaris = dalam.filter((b) => b.y < ker.atas - fs * 0.25);
  const kepala = atasGaris.length ? atasGaris : pita.shift() || [];

  /**
   * Susun sekumpulan baris menjadi grid [baris][kolom].
   *
   * Satu sel bisa memuat BEBERAPA baris teks (PSPP 22: kolom kanan berisi
   * "Tanggal", "Tempat Kejadian", "Identitas Pemohon", dst.). Kalau semua
   * baris digabung dengan spasi, isi sel berubah jadi satu paragraf panjang
   * dan tata letaknya tidak lagi sama dengan aslinya. Karena itu perpindahan
   * baris di dalam satu sel ditulis sebagai <br>.
   *
   * Tiap sel mengembalikan juga x awal baris itu (`x`) supaya penggabungan
   * bisa mempertahankan penjorokan anak daftar ("(1)" .. "(5)").
   */
  const jadiGrid = (kumpulan) => {
    const grid = [];

    for (const b of kumpulan) {
      const isi = new Array(batas.length).fill("");
      const xAwal = new Array(batas.length).fill(null);
      /** y terakhir per kolom, untuk mendeteksi baris baru di sel yang sama. */
      const yKolom = new Array(batas.length).fill(null);
      /** x ujung kanan span terakhir per kolom, untuk mendeteksi kata terpotong. */
      const kananKolom = new Array(batas.length).fill(null);
      for (const s of b.isi) {
        const k = kolomDari(s.x);
        const t = s.field
          ? `<span class="pspp-field" data-field="${s.field}" ` +
            `data-placeholder="${esc(s.teks.trim() || ".....")}" contenteditable="true"></span>`
          : s.miring
            ? `<i>${esc(s.teks)}</i>`
            : esc(s.teks);
        const barisBaru = yKolom[k] !== null && Math.abs(s.y - yKolom[k]) > fs * 0.5;

        // Sama seperti `teksBaris`: celah nyaris nol berarti kedua span adalah
        // POTONGAN SATU KATA hasil pemecahan PDF, jadi disambung tanpa spasi.
        // Tanpa pemeriksaan ini, sel tabel selalu memakai spasi sehingga
        // muncul kata pecah seperti "Sen gketa" pada PSPP 22.
        const celah = kananKolom[k] === null ? 0 : s.x - kananKolom[k];
        const sambung = !barisBaru && celah <= b.fs * 0.11;

        if (xAwal[k] === null) xAwal[k] = s.x;
        const pisah = !isi[k] ? "" : barisBaru ? "<br>" : sambung ? "" : " ";
        isi[k] = `${isi[k]}${pisah}${t}`;
        yKolom[k] = s.y;
        kananKolom[k] = s.x + s.w;
      }
      grid.push(isi.map((html, k) => ({ html, x: xAwal[k] })));
    }
    return grid;
  };

  /**
   * Gabungkan beberapa baris grid menjadi isi SATU sel, dengan penjorokan.
   *
   * Blangko asli menjorokkan anak daftar: "1. Permasalahan ..." di tepi kiri
   * kolom, sedangkan "(1)" .. "(5)" bergeser ke kanan. Kalau semua baris
   * diratakan ke tepi, struktur daftar itu hilang dan tampilannya tidak lagi
   * menyerupai aslinya. Penjorok dihitung dari posisi asli di PDF.
   */
  const gabungSel = (barisGrid, k, kiriKolom) => {
    const potong = barisGrid.map((r) => r[k]).filter((c) => c && c.html);
    if (!potong.length) return "";
    return potong
      .map((c) => {
        const menjorok = kiriKolom[k] === null ? 0 : (c.x - kiriKolom[k]) / fs;
        if (menjorok < 0.5) return c.html;
        return `<span class="jorok" style="width:${menjorok.toFixed(2)}em"></span>${c.html}`;
      })
      .join("<br>");
  };

  /** Posisi kiri paling awal per kolom, acuan penjorokan. */
  const kiriKolom = (kumpulan) => {
    const kiri = new Array(batas.length).fill(null);
    for (const b of kumpulan) {
      for (const s of b.isi) {
        const k = kolomDari(s.x);
        if (kiri[k] === null || s.x < kiri[k]) kiri[k] = s.x;
      }
    }
    return kiri;
  };

  /**
   * Tentukan perataan tiap kolom judul dari posisi aslinya.
   *
   * Judul kolom yang benar-benar di tengah sel harus tetap di tengah (blangko
   * Bawaslu banyak yang begitu), tetapi sel judul yang isinya rata kiri tidak
   * boleh ikut ditengahkan. Tanpa pemeriksaan ini, PSPP 22 halaman 1 menjadi
   * seluruh kolom kirinya rata tengah — jauh dari aslinya.
   *
   * Ukurannya BUKAN selisih sisa kiri/kanan seluruh blok: sel berisi beberapa
   * baris (PSPP 22: "Perihal:" .. "tempat") selebar selnya sendiri, sehingga
   * selalu tampak berimbang. Yang menentukan adalah AWAL baris pertama: teks
   * rata kiri mulai tepat di tepi kolom, teks rata tengah mulai jauh di dalam.
   */
  const rataKolom = (kumpulan) => {
    const awal = new Array(batas.length).fill(null);
    for (const b of kumpulan) {
      for (const s of b.isi) {
        const k = kolomDari(s.x);
        if (awal[k] === null || s.x < awal[k]) awal[k] = s.x;
      }
    }
    return batas.map((x, k) => {
      if (awal[k] === null) return "left";
      // Toleransi selebar satu huruf: cukup untuk menyerap padding sel.
      return awal[k] - x > fs ? "center" : "left";
    });
  };

  const gridKepala = jadiGrid(kepala);
  const gridIsi = pita.map((p) => {
    const g = p.length ? jadiGrid(p) : [];
    const kiri = kiriKolom(p);
    const satu = new Array(batas.length).fill("");
    for (let k = 0; k < batas.length; k++) satu[k] = gabungSel(g, k, kiri);
    return satu;
  });

  // Judul kolom yang ditulis beberapa baris digabung.
  const kepalaGabung = new Array(batas.length).fill("");
  {
    const kiri = kiriKolom(kepala);
    for (let k = 0; k < batas.length; k++) kepalaGabung[k] = gabungSel(gridKepala, k, kiri);
  }
  // Sambung kata yang terpotong antar baris (mis. "disampaika" + "n").
  for (let i = 0; i < kepalaGabung.length; i++) kepalaGabung[i] = sambungKata(kepalaGabung[i]);

  // Perataan judul kolom mengikuti posisi aslinya (lihat `rataKolom`).
  const rataKepala = rataKolom(kepala);

  // Warna latar judul kolom diambil dari kotak berwarna yang menutupi baris
  // judul. Blangko resmi memakai latar biru muda (#b6dde8) pada baris itu;
  // tanpa warna, tampilannya tidak lagi sama dengan aslinya.
  const warnaKepala = (() => {
    const kandidat = isian.filter(
      (f) => f.y >= ker.atas - fs * 2 && f.y <= ker.atas + fs * 2 && f.h > fs * 0.5,
    );
    if (!kandidat.length) return "";
    const hitung = new Map();
    for (const f of kandidat) hitung.set(f.warna, (hitung.get(f.warna) || 0) + 1);
    const urut = [...hitung].sort((a, b) => b[1] - a[1]);
    const warna = urut[0][0];
    // Abaikan warna transparan / putih: bukan latar yang perlu dicetak.
    if (!warna || /rgba\(0, 0, 0, 0\)/.test(warna) || /rgb\(255, 255, 255\)/.test(warna)) return "";
    return warna;
  })();
  const gayaTh = warnaKepala ? ` style="background:${warnaKepala}"` : "";

  // Ukuran huruf judul kolom. Dipasang sebagai persentase terhadap huruf
  // halaman supaya tetap ikut mengecil saat dokumen ditampilkan di layar.
  const fsKepala = fsBaris(kepala);
  const gayaFsTh =
    Math.abs(fsKepala - fs) > 0.2
      ? `font-size:${((fsKepala / fs) * 100).toFixed(2)}%`
      : "";
  const gayaThGabung = warnaKepala
    ? ` style="background:${warnaKepala}${gayaFsTh ? ";" + gayaFsTh : ""}"`
    : gayaFsTh
      ? ` style="${gayaFsTh.trim()}"`
      : "";

  const th = kepalaGabung
    .map((t, i) => {
      const rata = rataKepala[i];
      const gaya = [gayaThGabung ? gayaThGabung.replace(/^ style="|"$/g, "") : ""];
      if (rata === "left") gaya.push("text-align:left");
      const isi = gaya.filter(Boolean).join(";");
      return `<th${isi ? ` style="${isi}"` : ""}>${t}</th>`;
    })
    .join("");

  // Baris data: sel kosong jadi isian.
  const tr = gridIsi
    .map((g, i) => {
      const td = g
        .map((t) => (t.trim() ? `<td>${t}</td>` : `<td class="pspp-blank" contenteditable="true"></td>`))
        .join("");
      const fsPita = fsBaris(pita[i] || []);
      const gaya =
        Math.abs(fsPita - fs) > 0.2 ? ` style="font-size:${((fsPita / fs) * 100).toFixed(2)}%"` : "";
      return `<tr${gaya}>${td}</tr>`;
    })
    .join("\n            ");

  // Lebar kolom dari garis tegak (fallback: lebar kerangka dibagi rata).
  const lebar = [];
  for (let i = 0; i < batas.length; i++) {
    const kanan = i + 1 < batas.length ? batas[i + 1] : ker.x + ker.w;
    lebar.push(Math.max(1.2, (kanan - batas[i]) / fs));
  }

  // Lebar kolom HARUS ditulis sebagai <colgroup>, bukan grid-template-columns:
  // properti grid tidak berlaku untuk <table>. Tanpa colgroup, table-layout
  // "fixed" membagi lebar rata sehingga judul kolom panjang terpotong jadi
  // potongan-potongan ("disampaika n") dan tampilan tidak lagi mirip aslinya.
  const total = lebar.reduce((a, b) => a + b, 0);
  const colgroup =
    `<colgroup>` +
    lebar.map((l) => `<col style="width:${((l / total) * 100).toFixed(2)}%">`).join("") +
    `</colgroup>`;

  return {
    atas: ker.atas,
    bawah: ker.bawah,
    x: ker.x,
    w: ker.w,
    html:
      `<table class="tabel" style="margin-left:${Math.max(0, (ker.x - tepiKiri) / fs).toFixed(3)}em;` +
      `width:${(ker.w / fs).toFixed(3)}em">\n` +
      `          ${colgroup}\n` +
      `          <thead><tr>${th}</tr></thead>\n` +
      `          <tbody>\n            ${tr}\n          </tbody>\n` +
      `        </table>`,
  };
}

/* ------------------------------------------------------------------ */
/* Penyusunan halaman                                                  */
/* ------------------------------------------------------------------ */

function susunHalaman(h, nomor, idx) {
  const W = h.lebar;
  let baris = jadiBaris(h.spans);

  // Halaman yang benar-benar kosong (tanpa teks, garis, maupun gambar) adalah
  // sisa konversi PDF — bukan bagian blangko. Contoh: PSPP 20 halaman 4,
  // PSPP 21 halaman 10, PSPP 27 halaman 2. Halaman seperti ini dibuang supaya
  // hasil cetak tidak menyisakan lembar kosong.
  if (!baris.length && !h.garis.length && !h.gambar.length) return "";

  const kiriTeks = baris.length ? Math.min(...baris.map((b) => b.kiri)) : 0;
  const kananTeks = baris.length ? Math.max(...baris.map((b) => b.kanan)) : W;
  const fsDasar = median(baris.map((b) => b.fs)) || 12;

  // Margin halaman HARUS dihitung dari SELURUH isi, bukan hanya teks.
  // Di PSPP 14 tabelnya lebih lebar daripada teks di atasnya; kalau margin
  // memakai batas teks, tabel dipaksa menyempit oleh max-width:100% padahal
  // hurufnya tetap besar �?" judul "HARI/TANGGAL" jadi terpotong dua baris.
  const semuaKiri = [...baris.map((b) => b.kiri), ...h.garis.map((g) => g.x), ...h.gambar.map((g) => g.x)];
  const semuaKanan = [
    ...baris.map((b) => b.kanan),
    ...h.garis.map((g) => g.x + g.w),
    ...h.gambar.map((g) => g.x + g.w),
  ];
  const tepiKiri = semuaKiri.length ? Math.min(...semuaKiri) : 0;
  const tepiKanan = semuaKanan.length ? Math.max(...semuaKanan) : W;

  const jarak = [];
  for (let i = 1; i < baris.length; i++) {
    const d = baris[i].y - baris[i - 1].y;
    if (d > 2 && d < 40) jarak.push(d);
  }
  const jarakDasar = median(jarak) || fsDasar * 1.2;
  const lineHeight = Math.min(1.9, Math.max(1.05, jarakDasar / fsDasar));
  const lebarTeks = kananTeks - kiriTeks;

  /* --- Tabel ------------------------------------------------------ */
  const tabel = [];
  for (const ker of deteksiTabel(h)) {
    const t = susunTabel(ker, baris, fsDasar, tepiKiri, h.isian || []);
    if (t) tabel.push(t);
  }
  baris = baris.filter((b) => !tabel.some((t) => b.y >= t.atas - fsDasar * 0.9 && b.y <= t.bawah + fsDasar * 0.4));

  // Garis bawah di luar tabel: gabungkan dulu potongan sebaris supaya garis
  // bawah "(nama lengkap)" / "NIP" tampil sebagai satu garis lurus, bukan
  // belasan potongan bertingkat seperti tangga.
  const garisSisa = gabungGaris(
    h.garis.filter((g) => !tabel.some((t) => g.y >= t.atas - fsDasar && g.y <= t.bawah + fsDasar)),
    fsDasar,
  );

  /* --- Kelompokkan baris menjadi paragraf ------------------------- */
  const blok = [];
  let para = null;
  let prev = null;

  for (const b of baris) {
    const penuh = b.kanan > kananTeks - fsDasar * 1.8;
    const lebar = b.kanan - b.kiri;

    // Sambung ke paragraf sebelumnya HANYA bila baris sebelumnya benar-benar
    // penuh sampai margin kanan dan cukup panjang. Tanpa syarat ini, blok
    // alamat ("Kepada / Yht / Di") dan blok tanda tangan ikut menyatu.
    const lanjut =
      para &&
      prev &&
      prev.penuh &&
      prev.lebar > lebarTeks * 0.55 &&
      Math.abs(b.y - prev.y - jarakDasar) < Math.max(2.2, fsDasar * 0.45) &&
      Math.abs(b.kiri - para.kiri) < fsDasar * 2.5;

    if (lanjut) {
      para.baris.push({ b, teks: teksBaris(b) });
    } else {
      para = { y: b.y, baris: [{ b, teks: teksBaris(b) }], kiri: b.kiri, kanan: b.kanan, fs: b.fs };
      blok.push(para);
    }

    para.kanan = Math.max(para.kanan, b.kanan);
    para.kiri = Math.min(para.kiri, b.kiri);
    para.penuh = penuh;
    para.lebar = lebar;
    prev = { ...b, penuh, lebar };
  }

  /* --- Susun potongan menurut urutan y ---------------------------- */
  const item = [];
  const hitunganLabel = { n: 0 };

  for (const p of blok) {
    const pertama = p.baris[0].b;
    const terakhir = p.baris[p.baris.length - 1].b;
    const satu = p.baris.length === 1;
    const tengah = (p.kiri + p.kanan) / 2;
    const indent = (pertama.kiri - p.kiri) / fsDasar;

    let kelas;
    if (satu && Math.abs(tengah - W / 2) < W * 0.03 && p.kiri > kiriTeks + fsDasar * 2) {
      kelas = "tengah";
    } else if (p.kiri > kiriTeks + lebarTeks * 0.35) {
      kelas = "rata";
    } else {
      kelas = "baris";
    }

    const gaya = [];
    const ml = ((p.kiri - tepiKiri) / fsDasar).toFixed(3);
    if (+ml > 0.15) gaya.push(`margin-left:${ml}em`);
    if (+indent.toFixed(3) > 0.15) gaya.push(`text-indent:${indent.toFixed(3)}em`);

    const html = p.baris.map((r) => r.teks).join(" ");
    const attr = gaya.length ? ` style="${gaya.join(";")}"` : "";

    // Baris label identitas ("a. Nama") di blangko asli diikuti ruang kosong
    // untuk ditulis tangan. Ruang itu harus dibuat sebagai isian, kalau tidak
    // kolomnya mati. Isiannya diberi kelas "sisa" supaya mengisi seluruh
    // lebar baris dan tetap bisa menerima teks panjang.
    if (satu && barisLabelKosong(html)) {
      const nama = `pspp${nomor}_h${idx + 1}_label${hitunganLabel.n++}`;
      item.push({
        y: pertama.y,
        bawah: terakhir.y + jarakDasar,
        html:
          `<div class="baris label"${attr}>${html}` +
          `<span class="pspp-field sisa" data-field="${nama}" ` +
          `data-placeholder="...................." contenteditable="true"></span></div>`,
      });
      continue;
    }

    // Baris berkolom (tanpa garis tabel) disusun sebagai beberapa sel sejajar.
    // Posisi tiap kolom dihitung dari koordinat aslinya supaya tetap sama
    // dengan blangko cetak.
    const seg = satu ? pecahKolom(pertama) : [];
    if (seg.length > 1) {
      // Lebar tiap kolom = jarak ke kolom berikutnya; kolom terakhir mengisi
      // sisa lebar baris. Dengan begitu tidak ada teks yang bertumpuk dan
      // kolom tetap sejajar seperti blangko aslinya.
      const ujung = Math.max(p.kanan, kananTeks);
      const sel = seg
        .map((bagian, i) => {
          const kiri = bagian[0].x;
          const kanan = i + 1 < seg.length ? seg[i + 1][0].x : ujung;
          const teks = teksBaris({ isi: bagian, fs: pertama.fs });
          const lebar = Math.max(1, (kanan - kiri) / fsDasar);
          return (
            `<div class="kolom" style="width:${lebar.toFixed(3)}em">${teks}</div>`
          );
        })
        .join("");
      item.push({
        y: pertama.y,
        bawah: terakhir.y + jarakDasar,
        html: `<div class="baris berkolom"${attr}>${sel}</div>`,
      });
      continue;
    }

    item.push({
      y: pertama.y,
      bawah: terakhir.y + jarakDasar,
      html: `<div class="${kelas}"${attr}>${html}</div>`,
    });
  }

  for (const t of tabel) item.push({ y: t.atas, bawah: t.bawah, html: t.html });

  for (const g of garisSisa) {
    const ml = ((g.x - tepiKiri) / fsDasar).toFixed(3);
    item.push({
      y: g.y,
      bawah: g.y,
      html:
        `<div class="garis-isi" style="margin-left:${+ml > 0.15 ? ml : 0}em;` +
        `width:${(g.w / fsDasar).toFixed(3)}em"></div>`,
    });
  }

  item.sort((a, b) => a.y - b.y);

  /* --- Kop surat -------------------------------------------------- */
  // Gambar pertama halaman 1 hanya diganti kop Bawaslu bila memang berbentuk
  // kop (pita mendatar lebar). Blangko Putusan (PSPP 11, 19, 20, 21, 23)
  // memakai lambang Garuda yang berdiri tegak: lambang resmi itu TIDAK boleh
  // ditukar, kalau ditukar dokumennya tidak lagi sah.
  const gambarPertama = h.gambar[0];
  const gambarKop =
    gambarPertama && gambarPertama.w / Math.max(1, gambarPertama.h) > 2.5 ? gambarPertama : null;
  const adaKop = idx === 0 && !!gambarKop;
  const kop = adaKop
    ? `<div class="kop" style="width:${((gambarKop.w / W) * 100).toFixed(2)}%;` +
      `margin-left:${(((gambarKop.x - tepiKiri) / W) * 100).toFixed(2)}%">` +
      `<img src="${LOGO}" alt="Bawaslu Kota Pasuruan"></div>`
    : "";

  // Gambar lain (lambang Garuda, blok QR legalisasi, dsb.) tetap ditampilkan
  // pada posisinya masing-masing supaya blangko sama dengan aslinya.
  for (const g of h.gambar) {
    if (g === gambarKop) continue;
    item.push({
      y: g.y,
      bawah: g.y + g.h,
      html:
        `<div class="gambar" style="margin-left:${((g.x - tepiKiri) / fsDasar).toFixed(3)}em;` +
        `width:${(g.w / fsDasar).toFixed(3)}em"><img src="${g.src}" alt=""></div>`,
    });
  }

  item.sort((a, b) => a.y - b.y);
  /* --- Jarak antar potongan --------------------------------------- */
  const potongan = [];
  let bawah = null;
  for (const it of item) {
    const gaya = [];
    if (bawah !== null) {
      const d = (it.y - bawah) / fsDasar;
      if (d > 0.12) gaya.push(`margin-top:${bulat(d, 3)}em`);
    }
    let html = it.html;
    if (gaya.length) {
      html = html.replace(/^<div class="([^"]*)"( style="([^"]*)")?/, (_m, k, _x, st) => {
        const gabung = st ? `${st};${gaya.join(";")}` : gaya.join(";");
        return `<div class="${k}" style="${gabung}"`;
      });
    }
    potongan.push(html);
    bawah = it.bawah;
  }

  // Ubah sisa deretan titik (yang belum jadi isian dari data-field) menjadi
  // isian yang bisa diketik. Dikerjakan PALING AKHIR supaya markup isian yang
  // sudah ada tidak ikut diproses.
  const hitungan = { n: 0 };
  for (let i = 0; i < potongan.length; i++) {
    potongan[i] = jadikanIsian(potongan[i], `pspp${nomor}_h${idx + 1}`, hitungan);
  }

  /* --- Kop surat (dipindah ke atas, sebelum jarak dihitung) -------- */

  // Jarak atas halaman dihitung dari potongan TERATAS, termasuk gambar.
  // Pada blangko Putusan, lambang Garuda ada di atas teks; kalau hanya teks
  // yang dihitung, lambangnya terdorong ke bawah dan isi halaman meluber.
  const atasTeks = baris.length ? baris[0].y : (h.garis[0]?.y ?? 0);
  const atasIsi = h.gambar.length ? Math.min(atasTeks, ...h.gambar.map((g) => g.y)) : atasTeks;
  const padAtas = adaKop ? gambarKop.y : Math.max(0, atasIsi);

  let jarakKop = 0;
  if (adaKop) jarakKop = Math.max(0, (atasTeks - (gambarKop.y + gambarKop.h)) / fsDasar);

  // Ukuran huruf HARUS mengikuti lebar halaman, bukan angka tetap. Blangko
  // asli 595,3 pt dengan huruf 12 pt berarti 1 huruf = 1/49,6 lebar halaman.
  // Bila dipakai angka tetap, halaman landscape (833,5 pt) jadi meluber
  // karena hurufnya terlalu besar untuk lebar yang sama.
  const rasioFont = fsDasar / W;

  return [
    `<div class="page" data-halaman="${idx + 1}">`,
    `  <div class="page-inner" style="font-size:calc(100cqw * ${rasioFont.toFixed(5)});` +
      `padding-top:${((padAtas / W) * 100).toFixed(3)}%;` +
      `padding-left:${((tepiKiri / W) * 100).toFixed(3)}%;` +
      `padding-right:${(((W - tepiKanan) / W) * 100).toFixed(3)}%;` +
      `line-height:${bulat(lineHeight, 3)}">`,
    kop ? `    ${kop}` : "",
    `    <div class="isi"${jarakKop > 0.1 ? ` style="margin-top:${bulat(jarakKop, 3)}em"` : ""}>`,
    potongan.map((x) => "      " + x).join("\n"),
    `    </div>`,
    `  </div>`,
    `</div>`,
  ]
    .filter((x) => x !== "")
    .join("\n");
}

/* ------------------------------------------------------------------ */
/* CSS hasil konversi                                                  */
/* ------------------------------------------------------------------ */

const CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { margin: 0; padding: 0; }
  body {
    background: #e9e9e9;
    font-family: "Bookman Old Style", "URW Bookman L", "URW Bookman", "TeX Gyre Bonum", Georgia, "Times New Roman", serif;
    color: #000;
  }
  .page {
    width: 100%;
    max-width: 794px;
    aspect-ratio: __RASIO__;
    container-type: inline-size;
    background: #fff;
    margin: 0 auto 24px auto;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    position: relative;
    page-break-after: always;
  }
  .page:last-child { margin-bottom: 0; page-break-after: auto; }
  .page-inner {
    width: 100%;
    height: 100%;
    font-size: clamp(8.2px, 1.88cqw, 14.9px);
    line-height: 1.2;
  }
  .kop { margin-bottom: 0; }
  .kop img { width: 100%; height: auto; display: block; }

  /* Paragraf mengalir seperti dokumen Word: rata kiri-kanan, baris terakhir
     rata kiri. Teks yang lebih panjang akan turun ke baris berikutnya tanpa
     menimpa apa pun. */
  .baris { text-align: justify; text-align-last: left; }
  .baris.rata { text-align: left; text-align-last: left; }
  .baris.tengah { text-align: center; text-align-last: center; }

  /* Tabel: garis penuh (mendatar & tegak) seperti blangko asli. Lebar kolom
     diambil dari garis tegak dan ditulis sebagai <colgroup> (bukan
     grid-template-columns, yang tidak berlaku untuk <table>). Baris boleh
     memanjang ke bawah bila isinya panjang. */
  .tabel {
    border-collapse: collapse;
    table-layout: fixed;
    font-size: inherit;
    max-width: 100%;
  }
  .tabel th, .tabel td {
    border: 0.75pt solid #000;
    padding: 0.12em 0.3em;
    vertical-align: top;
    text-align: left;
    font-weight: normal;
    overflow-wrap: break-word;


  }
  .tabel thead th { text-align: center; }
  .tabel td.pspp-blank { min-height: 1.15em; }

  /* Penjorok baris di dalam sel (anak daftar "(1)".."(5)"). Lebarnya dihitung
     dari posisi asli di PDF lalu ditulis inline. */
  .tabel .jorok { display: inline-block; }

  /* Baris label identitas ("a. Nama") — label di kiri, isian mengisi sisa. */
  .baris.label { display: flex; align-items: baseline; text-align: left; text-align-last: left; }
  .baris.label > .pspp-field.sisa { flex: 1 1 auto; min-width: 0; margin-left: 0.5em; }

  /* Baris berkolom tanpa garis tabel (mis. tanda tangan "Pemohon  Termohon").
     Tiap kolom diberi lebar sesuai jarak ke kolom berikutnya, sehingga teks
     panjang turun ke baris baru DI DALAM kolomnya (seperti Word) dan tidak
     menimpa kolom lain. */
  .baris.berkolom { display: flex; align-items: flex-start; text-align: left; text-align-last: left; }
  .baris.berkolom > .kolom { flex: 0 0 auto; min-width: 0; }

  .garis-isi { border-top: 0.75pt solid #000; height: 0; }

  /* Gambar isi halaman (lambang Garuda pada blangko Putusan, blok QR
     legalisasi pada buku register). Ditampilkan pada posisi & lebar aslinya. */
  .gambar img { width: 100%; height: auto; display: block; }
`.trim();

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

let gagal = 0;

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1000, height: 1400, deviceScaleFactor: 1 });

  for (const n of DAFTAR) {
    const berkas = join(SUMBER, `PSPP ${n}.html`);
    if (!existsSync(berkas)) {
      console.log(`  ! PSPP ${n}: berkas tidak ada`);
      gagal++;
      continue;
    }

    const halaman = await ukurHalaman(page, berkas);
    const isi = halaman.map((h, i) => susunHalaman(h, n, i)).join("\n\n");

    const orientasi = halaman[0].lebar > halaman[0].tinggi ? "landscape" : "portrait";
    const rasio = `${bulat(halaman[0].lebar, 1)} / ${bulat(halaman[0].tinggi, 1)}`;
    // Ukuran kertas asli (point) dicatat di <body> supaya build-pspp tahu
    // ukuran cetak yang benar. Blangko PSPP tidak semuanya A4: PSPP 22 =
    // Letter mendatar (792x612 pt), PSPP 24/25 = A4 mendatar penuh
    // (833,5x595,3 pt). Dipaksa A4 potret, sisi kanannya terpotong.
    const ukuran = `${bulat(halaman[0].lebar, 2)}x${bulat(halaman[0].tinggi, 2)}`;

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PSPP ${n}</title>
<style>
${CSS.replace("__RASIO__", rasio)}
</style>
</head>
<body data-form="pspp_${n}" data-orientasi="${orientasi}" data-ukuran="${ukuran}">

${isi}

</body>
</html>
`;

    writeFileSync(join(TUJUAN, `pspp-${n}.source.html`), html, "utf8");

    const jumlahField = (html.match(/class="pspp-field"/g) || []).length;
    const jumlahBlank = (html.match(/pspp-blank/g) || []).length;
    const jumlahTabel = (html.match(/class="tabel"/g) || []).length;
    console.log(
      `  PSPP ${String(n).padStart(2)}  ${String(halaman.length).padStart(2)} halaman  ` +
        `${String(jumlahTabel).padStart(2)} tabel  ${String(jumlahField).padStart(3)} isian  ` +
        `${String(jumlahBlank).padStart(3)} area kosong  ${orientasi}`,
    );
  }
} finally {
  await browser.close();
}

console.log(gagal === 0 ? "\nSelesai." : `\n${gagal} berkas gagal.`);
process.exit(gagal === 0 ? 0 : 1);
