/**
 * Uji perilaku "dst turun sendiri" pada lembar kerja SENTRA.
 *
 * Blangko resmi menutup daftar berurut dengan baris "… dst". Begitu baris itu
 * diisi petugas, "dst" harus pindah sendiri ke baris berikutnya (3. -> 4. ->
 * 5. …) tanpa merusak format blangko. Skrip ini menguji perilaku tersebut di
 * Chrome sungguhan dengan MENGKETIK lewat keyboard, seperti petugas.
 *
 * Yang diperiksa
 * --------------
 *  1. PSPP 11 (baris "2. … dst"): "dst" turun ke "3. dst", lalu "4. dst";
 *     kelas & margin baris baru identik; isi dihapus -> baris ditarik &
 *     "dst" pulih.
 *  2. Formulir pelanggaran B.1 (baris "c. dst"): turun ke "d. dst";
 *     huruf besar "D. dst" -> "E. dst".
 *  3. SEMUA blangko PSPP yang punya baris "dst" (PSPP1, 11, 17, 19, 21):
 *     nomor naik, "dst" lepas, kelas & gaya sama, baris bertambah satu.
 *     Pembungkus daftar (mis. `.kuasa-list`) tidak boleh ikut tersalin.
 *  4. Kasus tepi: klik di tengah kata "dst", di ujung baris, di penanda
 *     nomor, dan penghapusan isi sampai kosong.
 *  5. Formulir F4 lain (B.3, B.3.1, B.4) tidak terpengaruh.
 *
 * MENJALANKAN
 * -----------
 *   node scripts/test-dst.mjs
 *
 * Tidak perlu menyalakan server: halaman dirakit dari markup aplikasi +
 * `public/sentra/app-core.js` apa adanya. Butuh `puppeteer-core` (opsional,
 * hanya untuk pengujian) dan Chrome/Edge terpasang. Bila tidak tersedia,
 * skrip berhenti dengan pesan jelas dan tidak menggagalkan build.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];

let puppeteer;
try {
  puppeteer = (await import("puppeteer-core")).default;
} catch {
  console.log("puppeteer-core belum terpasang — uji browser dilewati.");
  console.log("Pasang dulu bila ingin menjalankan: npm i -D puppeteer-core");
  process.exit(0);
}

const chrome = CHROME_CANDIDATES.find((p) => p && existsSync(p));
if (!chrome) {
  console.log("Chrome/Edge tidak ditemukan — uji browser dilewati.");
  process.exit(0);
}

/* ------------------------------------------------------------------ */
/* Rakit halaman uji                                                   */
/* ------------------------------------------------------------------ */

/** Bundel PSPP_TEMPLATES + PSPP_SHARED_CSS dari sumber TypeScript-nya. */
async function ambilDataPspp() {
  const esbuild = await import("esbuild");
  const hasil = await esbuild.build({
    entryPoints: [resolve("src/lib/pspp/pspp-templates.ts")],
    bundle: true,
    format: "cjs",
    platform: "node",
    write: false,
    target: ["node18"],
  });
  const modul = { exports: {} };
  new Function("module", "exports", "require", hasil.outputFiles[0].text)(
    modul,
    modul.exports,
    (nama) => import(nama)
  );
  return {
    PSPP_TEMPLATES: modul.exports.PSPP_TEMPLATES,
    PSPP_SHARED_CSS: modul.exports.PSPP_SHARED_CSS,
  };
}

const markupSrc = readFileSync(resolve("src/components/sentra-markup.ts"), "utf8");
const appCore = readFileSync(resolve("public/sentra/app-core.js"), "utf8");
const markup = markupSrc.match(/export const sentraMarkup = String\.raw`([\s\S]*)`;\s*export default/)[1];
const dataPspp = await ambilDataPspp();

const HALAMAN = `<!doctype html><html><head><meta charset="utf-8">
<style>body{margin:0;font-family:Arial} #loginScreen{display:none}</style>
</head><body>${markup}
<script>window.__SENTRA_PSPP__ = ${JSON.stringify(dataPspp)};</script>
<script>${appCore}</script>
</body></html>`;

const KODE_PSPP = dataPspp.PSPP_TEMPLATES.map((t) => t.code);
const KODE_F4 = ["B1", "B3", "B3_1", "B4"];

/* ------------------------------------------------------------------ */
/* Pembantu uji                                                        */
/* ------------------------------------------------------------------ */

const lulus = [];
const gagal = [];
const cek = (nama, syarat, detail) => (syarat ? lulus : gagal).push({ nama, detail });
/** Rapikan spasi/&nbsp;/penanda kursor supaya teks mudah dibandingkan. */
const rapi = (s) => (s == null ? s : String(s).replace(/[\s\u00A0\u200B]+/g, " ").trim());

/**
 * Kode yang dijalankan DI DALAM halaman: muat satu lembar, tandai setiap baris
 * "… dst" terdalam dengan `data-uji`, dan kembalikan ringkasannya.
 */
function tandaiBarisDst(kode) {
  loadSheetIntoDirectWorkspace(kode);
  const container = document.getElementById("directDocumentWorkspaceContainer");
  container.querySelectorAll("[data-uji]").forEach((el) => el.removeAttribute("data-uji"));

  const pola = /^(\d{1,3}|[A-Za-z])\.\s*[\s\S]*?dst[\s*]*$/i;
  const teksDari = (x) => (x.textContent || "").replace(/[\u200B\u00A0]/g, " ").trim();
  const hasil = [];

  container.querySelectorAll("div, p, li, tr").forEach((el) => {
    const t = teksDari(el);
    if (!t || t.length > 300 || !pola.test(t)) return;
    // Hanya baris terdalam: jangan ambil pembungkus yang memuat baris lain.
    if (Array.from(el.children).some((a) => pola.test(teksDari(a)))) return;
    el.setAttribute("data-uji", "dst" + hasil.length);
    hasil.push({
      id: "dst" + hasil.length,
      teks: t,
      kelas: el.className,
      gaya: el.getAttribute("style") || "",
      jumlah: el.parentNode.children.length,
    });
  });
  return hasil;
}

/** Kode yang dijalankan DI DALAM halaman: klik isian baris lalu laporkan. */
function kotakBaris(id, rasio) {
  const el = document.querySelector(`[data-uji="${id}"]`);
  if (!el) return null;
  el.scrollIntoView({ block: "center" });
  const r = el.getBoundingClientRect();
  const jumlah = el.parentNode.children.length;
  if (rasio === "ujung") return { x: r.right - 2, y: r.top + r.height / 2, jumlah };

  const sasaran = el.querySelector('.pspp-field, .pspp-blank, .b1-dot-field, [contenteditable="true"]') || el;
  const rs = sasaran.getBoundingClientRect();
  return { x: rs.left + 2, y: rs.top + rs.height / 2, jumlah };
}

/** Kode yang dijalankan DI DALAM halaman: baca hasil sesudah mengetik. */
function bacaHasil(id, kelasAsli, gayaAsli) {
  const el = document.querySelector(`[data-uji="${id}"]`);
  if (!el) return { hilang: true };
  const anak = Array.from(el.parentNode.children);
  const i = anak.indexOf(el);
  const baru = anak[i + 1];
  return {
    baris: (el.textContent || "").replace(/[\u200B\u00A0]/g, " ").trim(),
    baru: baru ? (baru.textContent || "").replace(/[\u200B\u00A0]/g, " ").trim() : null,
    kelasSama: baru ? baru.className === kelasAsli : false,
    gayaSama: baru ? (baru.getAttribute("style") || "") === gayaAsli : false,
    jumlah: anak.length,
  };
}

/** Nomor penanda berikutnya: 3 -> 4, c -> d, C -> D. */
const nomorBerikut = (tanda) =>
  /^\d+$/.test(tanda) ? String(parseInt(tanda, 10) + 1) : String.fromCharCode(tanda.charCodeAt(0) + 1);

/* ------------------------------------------------------------------ */
/* Jalankan                                                            */
/* ------------------------------------------------------------------ */

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu"],
});

const page = await browser.newPage();
page.setDefaultTimeout(20000);
await page.setViewport({ width: 1400, height: 1200 });

const galatHalaman = [];
page.on("pageerror", (e) => galatHalaman.push(e.message));

await page.setContent(HALAMAN, { waitUntil: "domcontentloaded" });
await page.evaluate(() => {
  document.getElementById("mainAppLayout").classList.remove("hidden");
  document.getElementById("view-laporan").classList.remove("hidden");
});

/** Klik satu titik pada baris `id`, ketik `teks`, lalu kembalikan hasilnya. */
async function ketikPadaBaris(baris, teks, rasio) {
  const kotak = await page.evaluate(kotakBaris, baris.id, rasio ?? null);
  if (!kotak) {
    gagal.push({ nama: `${baris.id}: baris tidak bisa diklik`, detail: baris.teks });
    return null;
  }
  await page.mouse.click(kotak.x, kotak.y);
  await page.keyboard.type(teks, { delay: 15 });
  await new Promise((r) => setTimeout(r, 150));
  const hasil = await page.evaluate(bacaHasil, baris.id, baris.kelas, baris.gaya);
  // Jumlah baris SEBELUM mengetik — diambil di dalam halaman supaya akurat
  // meski baris-baris sebelumnya sudah menambah baris baru.
  return { ...hasil, jumlahAwal: kotak.jumlah };
}

/** Periksa satu baris "… dst" yang baru saja diisi. */
function periksaBaris(label, baris, hasil, jumlahAwal) {
  const tanda = /^(\d{1,3}|[A-Za-z])\./.exec(rapi(baris.teks))[1];
  const berikut = nomorBerikut(tanda);

  cek(
    `${label}: ketikan utuh & "dst" lepas`,
    new RegExp("^" + tanda + "\\.").test(rapi(hasil.baris)) &&
      /Berkas/.test(hasil.baris) &&
      !/dst/i.test(hasil.baris),
    rapi(hasil.baris)
  );
  cek(
    `${label}: muncul "${berikut}. dst"`,
    new RegExp("^" + berikut + "\\.\\s*[.\\s]*dst[\\s*]*$", "i").test(rapi(hasil.baru)),
    rapi(hasil.baru)
  );
  cek(
    `${label}: kelas & gaya baris baru sama`,
    hasil.kelasSama && hasil.gayaSama,
    `kelas=${hasil.kelasSama} gaya=${hasil.gayaSama}`
  );
  cek(`${label}: baris bertambah tepat satu`, hasil.jumlah === jumlahAwal + 1, `${jumlahAwal} -> ${hasil.jumlah}`);
}

try {
  /* ---- 1. Semua blangko PSPP yang punya baris "dst" ------------------ */
  for (const kode of KODE_PSPP) {
    const daftar = await page.evaluate(tandaiBarisDst, kode);
    if (!daftar.length) {
      cek(`${kode}: tidak ada baris "dst" berpola`, true, "");
      continue;
    }
    for (const baris of daftar) {
      const hasil = await ketikPadaBaris(baris, "Berkas");
      if (!hasil) continue;
      periksaBaris(`${kode} "${rapi(baris.teks).slice(0, 30)}"`, baris, hasil, hasil.jumlahAwal);
    }
  }

  /* ---- 2. Formulir F4 (B.1 punya baris "c. dst") -------------------- */
  for (const kode of KODE_F4) {
    const daftar = await page.evaluate(tandaiBarisDst, kode);
    if (!daftar.length) {
      cek(`${kode}: tidak ada baris "dst" (aman)`, true, "");
      continue;
    }
    for (const baris of daftar) {
      const hasil = await ketikPadaBaris(baris, "Berkas");
      if (!hasil) continue;
      periksaBaris(`${kode} "${rapi(baris.teks).slice(0, 30)}"`, baris, hasil, hasil.jumlahAwal);
    }
  }

  /* ---- 3. Huruf besar: "D. dst" -> "E. dst" ------------------------- */
  const hurufBesar = await page.evaluate(() => {
    loadSheetIntoDirectWorkspace("B1");
    const container = document.getElementById("directDocumentWorkspaceContainer");
    const baris = Array.from(container.querySelectorAll("div, p, li, tr")).find((el) =>
      /^c\.\s*dst\s*$/i.test((el.textContent || "").replace(/\u200B/g, "").trim())
    );
    if (!baris) return { ada: false };

    // Naikkan dulu ke "D. dst" lalu ketik untuk menguji kenaikan huruf besar.
    const nomor = baris.querySelector(".b1-letter") || baris.firstElementChild;
    nomor.textContent = "D.";
    const dstDiv =
      Array.from(baris.children).find((el) => el !== nomor && /dst/i.test(el.textContent || "")) ||
      baris.lastElementChild;
    dstDiv.textContent = "dst";

    const sasaran = dstDiv || baris;
    const rentang = document.createRange();
    rentang.selectNodeContents(sasaran);
    rentang.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(rentang);
    document.execCommand("insertText", false, "Dokumen");
    container.dispatchEvent(new Event("input", { bubbles: true }));

    const anak = Array.from(baris.parentNode.children);
    const i = anak.indexOf(baris);
    return {
      ada: true,
      baris: (baris.textContent || "").replace(/\u200B/g, "").trim(),
      berikut: anak[i + 1] ? (anak[i + 1].textContent || "").replace(/\u200B/g, "").trim() : null,
    };
  });
  cek('Huruf besar "D. dst" -> "E. dst"', rapi(hurufBesar.berikut) === "E. dst", rapi(hurufBesar.berikut));

  /* ---- 4. Kasus tepi ------------------------------------------------- */
  // 4a. Klik di TENGAH kata "dst".
  let daftar = await page.evaluate(tandaiBarisDst, "PSPP11");
  const titik = await page.evaluate(
    (id) => {
      const el = document.querySelector(`[data-uji="${id}"]`);
      el.scrollIntoView({ block: "center" });
      const jalan = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      let n;
      while ((n = jalan.nextNode())) {
        const m = /dst/i.exec(n.nodeValue || "");
        if (!m) continue;
        const r = document.createRange();
        r.setStart(n, m.index);
        r.setEnd(n, m.index + 3);
        const rr = r.getBoundingClientRect();
        return { x: rr.left + rr.width / 2, y: rr.top + rr.height / 2 };
      }
      return null;
    },
    daftar[0].id
  );
  await page.mouse.click(titik.x, titik.y);
  await page.keyboard.type("Berkas", { delay: 20 });
  await new Promise((r) => setTimeout(r, 200));
  let baca = await page.evaluate(bacaHasil, daftar[0].id, daftar[0].kelas, daftar[0].gaya);
  cek(
    'Klik tengah kata "dst": ketikan utuh & turun',
    /Berkas/.test(baca.baris) && !/dst/i.test(baca.baris) && /^\d+\.\s*[.\s]*dst/i.test(rapi(baca.baru)),
    `${rapi(baca.baris)} | ${rapi(baca.baru)}`
  );

  // 4b. Klik di UJUNG baris (sesudah "dst").
  daftar = await page.evaluate(tandaiBarisDst, "PSPP11");
  baca = await ketikPadaBaris(daftar[0], "Berkas", "ujung");
  cek(
    "Klik ujung baris: ketikan utuh & turun",
    /Berkas/.test(baca.baris) && !/dst/i.test(baca.baris) && /^\d+\.\s*[.\s]*dst/i.test(rapi(baca.baru)),
    `${rapi(baca.baris)} | ${rapi(baca.baru)}`
  );

  // 4c. Klik di penanda nomor (baris tanpa isian bertitik, mis. "3. &nbsp;dst").
  daftar = await page.evaluate(tandaiBarisDst, "PSPP1");
  const kotakKiri = await page.evaluate((id) => {
    const el = document.querySelector(`[data-uji="${id}"]`);
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * 0.002, y: r.top + r.height / 2 };
  }, daftar[0].id);
  await page.mouse.click(kotakKiri.x, kotakKiri.y);
  await page.keyboard.type("Berkas", { delay: 20 });
  await new Promise((r) => setTimeout(r, 200));
  baca = await page.evaluate(bacaHasil, daftar[0].id, daftar[0].kelas, daftar[0].gaya);
  cek(
    "Klik penanda nomor: nomor tetap & ketikan utuh",
    /^3\./.test(rapi(baca.baris)) && /Berkas/.test(baca.baris) && !/dst/i.test(baca.baris),
    rapi(baca.baris)
  );
  cek('Klik penanda nomor: "dst" turun', /^4\.\s*[.\s]*dst/i.test(rapi(baca.baru)), rapi(baca.baru));

  // 4d. Hapus isi sampai kosong -> baris baru ditarik, "dst" pulih.
  const jumlahAwal = daftar[0].jumlah;
  const kotakKanan = await page.evaluate((id) => {
    const el = document.querySelector(`[data-uji="${id}"]`);
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    return { x: r.right - 3, y: r.top + r.height / 2 };
  }, daftar[0].id);
  await page.mouse.click(kotakKanan.x, kotakKanan.y);
  // Hapus tepat sebanyak huruf yang diketik ("Berkas" = 6).
  for (let i = 0; i < 6; i++) await page.keyboard.press("Backspace");
  await new Promise((r) => setTimeout(r, 300));

  const bersih = await page.evaluate((id, awal) => {
    const el = document.querySelector(`[data-uji="${id}"]`);
    if (!el) return { hilang: true, awal };
    return {
      baris: (el.textContent || "").replace(/[\u200B\u00A0]/g, " ").trim(),
      jumlah: el.parentNode.children.length,
      awal,
    };
  }, daftar[0].id, jumlahAwal);

  cek(
    'Hapus isi: baris kembali "3. dst"',
    !bersih.hilang && /^3\.\s*[.\s]*dst/i.test(rapi(bersih.baris)),
    rapi(bersih.baris)
  );
  cek(
    "Hapus isi: baris otomatis ditarik",
    !bersih.hilang && bersih.jumlah === bersih.awal,
    `${bersih.awal} -> ${bersih.jumlah}`
  );

  /* ---- 5. Turun berulang (3. -> 4. -> 5.) --------------------------- */
  daftar = await page.evaluate(tandaiBarisDst, "PSPP11");
  await ketikPadaBaris(daftar[0], "Berkas");
  const kedua = await page.evaluate(() => {
    const el = document.querySelector('[data-uji="dst0"]');
    const anak = Array.from(el.parentNode.children);
    const i = anak.indexOf(el);
    const baru = anak[i + 1];
    if (baru) baru.setAttribute("data-uji", "kedua");
    return baru ? (baru.textContent || "").replace(/[\u200B\u00A0]/g, " ").trim() : null;
  });
  cek('"dst" turun pertama: "3. dst"', rapi(kedua) === "3. dst", rapi(kedua));

  const kotakKedua = await page.evaluate(() => {
    const el = document.querySelector('[data-uji="kedua"]');
    el.scrollIntoView({ block: "center" });
    const sasaran = el.querySelector(".pspp-field, .pspp-blank") || el;
    const r = sasaran.getBoundingClientRect();
    return { x: r.left + 2, y: r.top + r.height / 2 };
  });
  await page.mouse.click(kotakKedua.x, kotakKedua.y);
  await page.keyboard.type("Berkas", { delay: 15 });
  await new Promise((r) => setTimeout(r, 200));

  const ketiga = await page.evaluate(() => {
    const el = document.querySelector('[data-uji="kedua"]');
    const anak = Array.from(el.parentNode.children);
    const i = anak.indexOf(el);
    const baru = anak[i + 1];
    return {
      baris: (el.textContent || "").replace(/[\u200B\u00A0]/g, " ").trim(),
      berikut: baru ? (baru.textContent || "").replace(/[\u200B\u00A0]/g, " ").trim() : null,
    };
  });
  cek('"dst" turun kedua: baris 3 terisi', /^3\.\s*Berkas$/.test(rapi(ketiga.baris)), rapi(ketiga.baris));
  cek('"dst" turun kedua: "4. dst"', /^4\.\s*[.\s]*dst/i.test(rapi(ketiga.berikut)), rapi(ketiga.berikut));
} finally {
  await browser.close();
}

/* ------------------------------------------------------------------ */
/* Laporan                                                             */
/* ------------------------------------------------------------------ */

console.log('\n=== HASIL UJI "dst turun sendiri" ===\n');
lulus.forEach((t) => console.log("  LULUS  " + t.nama + (t.detail ? `  [${t.detail}]` : "")));
gagal.forEach((t) => console.log("  GAGAL  " + t.nama + (t.detail ? `  [${t.detail}]` : "")));
if (galatHalaman.length) console.log("\nGALAT HALAMAN: " + galatHalaman.join(" | "));
console.log(`\n${lulus.length} lulus, ${gagal.length} gagal\n`);

if (gagal.length || galatHalaman.length) process.exitCode = 1;
