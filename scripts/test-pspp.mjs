/**
 * Uji menyeluruh blangko PSPP di browser sungguhan (Chrome headless).
 *
 * Yang diperiksa:
 *  1. Semua blangko tampil di daftar formulir sengketa.
 *  2. Tata letak: lebar isi sesuai blangko asli (A4 / A4 mendatar / Letter),
 *     tidak ada kalimat melebar, tidak ada isi yang keluar dari halaman.
 *  3. Auto-isi dari wadah (nomor / pelapor / tanggal).
 *  4. Ketik manual bertahan; titik-titik kembali saat isian dikosongkan.
 *  5. SETIAP area isian (bertitik maupun kosong) benar-benar bisa diketik.
 *  6. Teks panjang mengalir seperti Word: baris/paragraf memanjang, tidak
 *     menimpa isi lain dan tidak terpotong.
 *  7. Simpan ke arsip lalu pratinjau ulang: isian tidak hilang.
 *  8. Ekspor PDF: kertas F4 (215x330 / 330x215 mm), jumlah halaman benar.
 *  9. CSS blangko tidak merusak antarmuka SENTRA.
 * 10. Tidak ada error JavaScript.
 *
 * MENJALANKAN
 * -----------
 *   npm run dev                     (di terminal lain)
 *   npm i -D puppeteer-core         (sekali saja; hanya untuk pengujian)
 *   node scripts/test-pspp.mjs
 *
 * Tanpa puppeteer-core, skrip ini berhenti dengan pesan jelas dan tidak
 * menggagalkan build.
 */

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { resolve } from "node:path";

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

const BASE = process.env.SENTRA_URL || "http://localhost:3000";
const SHOT_DIR = "docs/desain";
// CDP menuntut path unduhan ABSOLUT — path relatif membuat unduhan diam-diam
// tidak terjadi.
const DL_DIR = resolve("tmp-pdf");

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
/* Pembantu                                                            */
/* ------------------------------------------------------------------ */

let gagal = 0;
const cek = (kondisi, pesan) => {
  console.log(`  ${kondisi ? "OK   " : "GAGAL"} ${pesan}`);
  if (!kondisi) gagal++;
};

if (!existsSync(SHOT_DIR)) mkdirSync(SHOT_DIR, { recursive: true });
if (existsSync(DL_DIR)) rmSync(DL_DIR, { recursive: true, force: true });
mkdirSync(DL_DIR, { recursive: true });

/** Baca ukuran halaman & jumlah halaman dari PDF tanpa dependensi. */
function infoPdf(buf) {
  const s = buf.toString("latin1");
  const halaman = (s.match(/\/Type\s*\/Page[^s]/g) || []).length;
  const mb = s.match(/\/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/);
  const wPt = mb ? Math.round(parseFloat(mb[3]) - parseFloat(mb[1])) : 0;
  const hPt = mb ? Math.round(parseFloat(mb[4]) - parseFloat(mb[2])) : 0;
  return {
    halaman,
    wMm: Math.round((wPt / 72) * 25.4),
    hMm: Math.round((hPt / 72) * 25.4),
  };
}

const jeda = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ */
/* Jalankan                                                            */
/* ------------------------------------------------------------------ */

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 2 });

  const client = await page.createCDPSession();
  await client.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: DL_DIR });

  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !/favicon|net::ERR|Failed to load resource|401/i.test(m.text())) {
      errors.push(m.text());
    }
  });

  await page.goto(BASE, { waitUntil: "networkidle2", timeout: 60000 });
  await page.waitForFunction(() => typeof window.openLaporanCategory === "function", {
    timeout: 60000,
  });
  await jeda(800);

  /* -------------------------------------------------------------- 0 */
  // Aplikasi harus SELALU dimulai dari halaman login. Uji ini dijalankan
  // setelah halaman dimuat ulang berkali-kali oleh kelompok uji lain, jadi
  // bila ada sesi yang tersisa pun halaman login tetap wajib tampil.
  console.log("\n=== 0. Aplikasi selalu dimulai dari halaman login ===");
  const kondisiAwal = await page.evaluate(() => {
    const layar = document.getElementById("loginScreen");
    const utama = document.getElementById("mainAppLayout");
    return {
      loginTampil: !!layar && !layar.classList.contains("hidden"),
      utamaTersembunyi: !!utama && utama.classList.contains("hidden"),
      siap: window.__sentraReady === true,
      isiUsername: document.getElementById("loginUsername")?.value || "",
      isiPassword: document.getElementById("loginPassword")?.value || "",
    };
  });
  cek(kondisiAwal.loginTampil, "halaman login tampil saat aplikasi dibuka");
  cek(kondisiAwal.utamaTersembunyi, "dashboard tidak terbuka sebelum login");
  cek(kondisiAwal.siap === false, "aplikasi belum dianggap siap sebelum login");
  cek(kondisiAwal.isiUsername === "", "kolom username kosong saat dibuka");
  cek(kondisiAwal.isiPassword === "", "kolom password kosong saat dibuka");

  await page.evaluate(async () => {
    document.getElementById("loginUsername").value = "admin_sentra";
    document.getElementById("loginPassword").value = "bawaslu2026";
    await window.handleLogin({ preventDefault() {} });
  });
  await page.waitForFunction(() => window.__sentraReady === true, { timeout: 60000 });

  /* -------------------------------------------------------------- 1 */
  console.log("\n=== 1. Blangko terdaftar di menu sengketa ===");
  const daftarModel = await page.evaluate(() => {
    window.openLaporanCategory("sengketa");
    return Array.from(document.getElementById("modelBSelectDropdown").options).map((o) => o.value);
  });

  const template = await page.evaluate(() =>
    (window.__SENTRA_PSPP__?.PSPP_TEMPLATES || []).map((t) => ({
      code: t.code,
      orientasi: t.orientasi || "portrait",
      ukuran: t.ukuran || { w: 210, h: 297 },
      // Halaman: sebagian sumber memakai class="page page-2", jadi jangan
      // hanya mencari class="page" yang persis.
      halaman: (t.html.match(/class="page[\s"]/g) || []).length,
      // Area isian dihitung dari penanda `data-field` — itulah yang benar-benar
      // bisa diketik dan disimpan, bukan sekadar kemunculan nama kelas.
      area: (t.html.match(/data-field="/g) || []).length,
    })),
  );
  cek(template.length === 25, `25 blangko termuat di halaman (dapat ${template.length})`);

  const belumAda = template.filter((t) => !daftarModel.includes(t.code));
  cek(
    belumAda.length === 0,
    belumAda.length === 0
      ? "semua blangko ada di dropdown sengketa"
      : `belum ada di dropdown: ${belumAda.map((t) => t.code).join(", ")}`,
  );

  /* ------------------------------------------------------------- 1b */
  console.log("\n=== 1b. Blangko tidak boleh tersangkut cache lama ===");
  // Isi /api/pspp adalah markup blangko itu sendiri. Bila browser memakai
  // salinan lama, kolom yang seharusnya bisa diisi tidak ada sama sekali dan
  // petugas melihat blangko mati — persis keluhan "tidak bisa diketik".
  const api = await page.evaluate(async () => {
    const r = await fetch("/api/pspp", { cache: "no-store" });
    const teks = await r.text();
    const j = JSON.parse(teks);
    return {
      status: r.status,
      cache: r.headers.get("cache-control"),
      etag: r.headers.get("etag"),
      version: j.version || "",
      adaBlank: teks.includes("pspp-blank"),
      adaField: teks.includes("pspp-field"),
      jumlah: (j.templates || []).length,
      tanpaIsian: (j.templates || [])
        .filter((t) => !/pspp-field|pspp-blank/.test(t.html))
        .map((t) => t.code),
    };
  });
  cek(api.status === 200, `/api/pspp menjawab 200 (dapat ${api.status})`);
  cek((api.cache || "").includes("no-cache"), `Cache-Control 'no-cache' (dapat "${api.cache}")`);
  cek(!!api.etag, `ETag tersedia (${api.etag})`);
  cek(!!api.version, `versi isi tersedia (${api.version})`);
  cek(api.adaField, "respons memuat penanda isian .pspp-field");
  cek(api.adaBlank, "respons memuat penanda kolom kosong .pspp-blank");
  cek(
    api.tanpaIsian.length === 0,
    api.tanpaIsian.length === 0
      ? "setiap blangko punya minimal satu area isian"
      : `blangko tanpa area isian: ${api.tanpaIsian.join(", ")}`,
  );

  // 304 harus benar-benar bekerja (cache tetap murah, tapi selalu divalidasi).
  const status304 = await page.evaluate(async (etag) => {
    const r = await fetch("/api/pspp", { headers: { "If-None-Match": etag } });
    return r.status;
  }, api.etag);
  cek(status304 === 304, `validasi ulang menghasilkan 304 (dapat ${status304})`);

  /* -------------------------------------------------------------- 2 */
  console.log("\n=== 2. Tata letak semua blangko ===");
  const masalahTata = [];
  for (const t of template) {
    const info = await page.evaluate((kode) => {
      window.openLaporanCategory("sengketa");
      window.openSpecificForm(kode);
      const doc = document.querySelector("#directDocumentWorkspaceContainer .pspp-doc");
      if (!doc) return { ada: false };

      const pages = Array.from(doc.querySelectorAll(".page"));
      const fields = doc.querySelectorAll("[data-field]");

      // Kalimat melebar = gejala seluruh baris diganti satu isian.
      const melebar = Array.from(doc.querySelectorAll(".line-justify, .baris")).filter(
        (el) => (parseFloat(getComputedStyle(el).wordSpacing) || 0) > 20,
      ).length;

      // Isi yang keluar dari halaman = tanda ukuran kertas salah.
      const melimpah = pages.filter((p) => {
        const r = p.getBoundingClientRect();
        const inner = p.querySelector(".page-inner");
        if (!inner) return false;
        const ir = inner.getBoundingClientRect();
        return ir.right > r.right + 2 || ir.bottom > r.bottom + 2;
      }).length;

      // Rasio halaman harus sesuai orientasi.
      const r0 = pages[0].getBoundingClientRect();
      return {
        ada: true,
        halaman: pages.length,
        field: fields.length,
        blank: doc.querySelectorAll(".pspp-blank").length,
        melebar,
        melimpah,
        lebarMm: Math.round((doc.getBoundingClientRect().width / 96) * 25.4),
        // Lebar layar sengaja DIBATASI (min(kertas, 794px)) supaya semua
        // blangko tampil seukuran sama dan tidak melebar di jendela sempit.
        // Karena itu lebar layar bukan ukuran kertas; ukuran kertas dibaca
        // dari atribut data-lebar-mm.
        lebarKertasMm: Math.round(
          parseFloat(doc.getAttribute("data-lebar-mm") || "0"),
        ),
        // Kertas cetak & faktor pembesaran: seluruh blangko dicetak di F4,
        // isi asli diperbesar seragam agar memenuhi lebar kertas.
        kertasW: parseFloat(doc.getAttribute("data-kertas-lebar-mm") || "0"),
        kertasH: parseFloat(doc.getAttribute("data-kertas-tinggi-mm") || "0"),
        zoom: parseFloat(doc.getAttribute("data-zoom") || "0"),
        rasio: r0.height > 0 ? r0.width / r0.height : 0,
        bisaDiketik: Array.from(fields).every(
          (f) => f.getAttribute("contenteditable") === "true",
        ),
      };
    }, t.code);

    if (!info.ada) {
      masalahTata.push(`${t.code}: tidak ter-render`);
      continue;
    }
    if (info.halaman !== t.halaman) {
      masalahTata.push(`${t.code}: ${info.halaman} halaman, seharusnya ${t.halaman}`);
    }
    if (info.field !== t.area) {
      masalahTata.push(`${t.code}: ${info.field} isian ter-render, seharusnya ${t.area}`);
    }
    if (!info.bisaDiketik) masalahTata.push(`${t.code}: ada isian tanpa contenteditable`);
    if (info.melebar > 0) masalahTata.push(`${t.code}: ${info.melebar} baris melebar`);
    if (info.melimpah > 0) masalahTata.push(`${t.code}: ${info.melimpah} halaman melimpah`);
    // Ukuran & rasio halaman harus sama dengan kertas asli blangko.
    const rasioHarap = t.ukuran.w / t.ukuran.h;
    if (Math.abs(info.rasio - rasioHarap) > 0.03) {
      masalahTata.push(
        `${t.code}: rasio halaman ${info.rasio.toFixed(3)}, seharusnya ${rasioHarap.toFixed(3)}`,
      );
    }
    // Ukuran kertas diambil dari data-lebar-mm (bukan lebar layar, yang
    // sengaja dibatasi agar semua blangko tampil seukuran).
    if (Math.abs(info.lebarKertasMm - t.ukuran.w) > 2) {
      masalahTata.push(
        `${t.code}: lebar kertas ${info.lebarKertasMm}mm, seharusnya ${t.ukuran.w}mm`,
      );
    }

    // Kertas cetak harus F4 (215x330 potret / 330x215 mendatar) dan isi
    // diperbesar seragam secukupnya — tidak lebih, supaya tidak terpotong.
    const f4 = t.orientasi === "landscape" ? { w: 330, h: 215 } : { w: 215, h: 330 };
    if (Math.abs(info.kertasW - f4.w) > 1 || Math.abs(info.kertasH - f4.h) > 1) {
      masalahTata.push(
        `${t.code}: kertas ${info.kertasW}x${info.kertasH}mm, seharusnya F4 ${f4.w}x${f4.h}mm`,
      );
    }
    const zoomHarap = Math.min(f4.w / t.ukuran.w, f4.h / t.ukuran.h);
    if (Math.abs(info.zoom - zoomHarap) > 0.005) {
      masalahTata.push(
        `${t.code}: skala ${info.zoom}, seharusnya ${zoomHarap.toFixed(4)}`,
      );
    }
    // Setelah diskalakan, isi harus muat di kertas — bukan hanya lebarnya.
    if (t.ukuran.w * zoomHarap > f4.w + 0.5 || t.ukuran.h * zoomHarap > f4.h + 0.5) {
      masalahTata.push(
        `${t.code}: isi ${(t.ukuran.w * zoomHarap).toFixed(1)}x` +
          `${(t.ukuran.h * zoomHarap).toFixed(1)}mm tidak muat di F4`,
      );
    }
    console.log(
      `  ..   ${t.code.padEnd(7)} ${t.orientasi.padEnd(9)} ` +
        `${info.halaman} hlm, ${String(info.field).padStart(3)} isian, ` +
        `kertas ${info.lebarKertasMm}mm -> F4 ${info.kertasW}x${info.kertasH}mm ` +
        `(skala ${info.zoom.toFixed(4)})`,
    );
  }
  cek(
    masalahTata.length === 0,
    masalahTata.length === 0
      ? "semua blangko: halaman, isian, lebar & rasio benar"
      : `masalah: ${masalahTata.slice(0, 6).join(" | ")}`,
  );

  /* ------------------------------------------------------------- 2b */
  console.log("\n=== 2b. Setiap area isian benar-benar bisa diketik ===");
  // Atribut contenteditable saja tidak cukup: dulu area kosong tanpa titik
  // (kolom identitas & sel tabel) punya atribut itu tetapi tidak bisa
  // diketik karena tidak ada elemen yang bisa diklik. Jadi tiap area diuji
  // dengan klik + ketik sungguhan — untuk SEMUA blangko.
  let totalArea = 0;
  const gagalKetik = [];
  for (const t of template) {
    await page.evaluate((kode) => {
      window.openLaporanCategory("sengketa");
      window.openSpecificForm(kode);
    }, t.code);
    await jeda(350);

    const daftar = await page.evaluate(() => {
      const doc = document.querySelector("#directDocumentWorkspaceContainer .pspp-doc");
      return Array.from(doc.querySelectorAll(".pspp-field, .pspp-blank")).map(
        (el) => el.dataset.field,
      );
    });
    totalArea += daftar.length;

    let gagalBlangko = 0;
    for (const f of daftar) {
      const sel = `#directDocumentWorkspaceContainer [data-field="${f}"]`;
      // Kosongkan dulu: sebagian isian sudah terisi otomatis dari data arsip,
      // sehingga klik akan menaruh kursor di tengah nilai dan "W" tersisip di
      // tengah — itu perilaku benar, tetapi bukan yang sedang diuji di sini.
      await page.evaluate((s) => {
        const el = document.querySelector(s);
        el.innerText = "";
        el.blur();
      }, sel);

      const pos = await page.evaluate((s) => {
        const el = document.querySelector(s);
        el.scrollIntoView({ block: "center" });
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
      }, sel);

      await page.mouse.click(pos.x, pos.y);
      await jeda(20);
      await page.keyboard.type("W", { delay: 4 });
      await jeda(20);
      const isi = await page.evaluate((s) => document.querySelector(s).innerText.trim(), sel);
      if (isi !== "W") gagalBlangko += 1;

      await page.evaluate((s) => {
        const el = document.querySelector(s);
        el.innerText = "";
        el.blur();
      }, sel);
    }

    if (gagalBlangko > 0) gagalKetik.push(`${t.code}: ${gagalBlangko}/${daftar.length}`);
  }
  cek(
    gagalKetik.length === 0,
    gagalKetik.length === 0
      ? `${totalArea} area isian di 25 blangko bisa diketik semua`
      : `gagal mengetik: ${gagalKetik.join(" | ")}`,
  );

  /* ------------------------------------------------------------- 2c */
  console.log("\n=== 2c. Teks panjang mengalir seperti Word ===");
  // Keluhan utama: isian panjang merusak susunan blangko. Yang harus terjadi
  // adalah teks membungkus ke baris berikutnya di dalam kolomnya (seperti di
  // Word), wadahnya memanjang ke bawah, dan tidak ada isi yang tertimpa atau
  // keluar dari halaman.
  const panjang = await page.evaluate(async () => {
    const uji = async (kode, pilih) => {
      window.openLaporanCategory("sengketa");
      window.openSpecificForm(kode);
      await new Promise((r) => setTimeout(r, 450));

      const doc = document.querySelector("#directDocumentWorkspaceContainer .pspp-doc");
      const halaman = doc.querySelector(".page");
      const isian = pilih(doc);
      if (!isian) return { kode, ada: false };

      const rHalamanSebelum = halaman.getBoundingClientRect();
      const sebelum = isian.getBoundingClientRect();

      isian.innerText =
        "Perkara Nomor 12/PS.REG/XI/2026 yang diajukan oleh Pemohon terhadap Termohon " +
        "mengenai penetapan hasil pemilihan anggota Dewan Perwakilan Rakyat Daerah " +
        "Kabupaten Contoh Nomor 45 Tahun 2026 yang didaftarkan pada tanggal 3 November 2026";
      isian.dispatchEvent(new Event("input", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 200));

      const sesudah = isian.getBoundingClientRect();
      const rHalaman = halaman.getBoundingClientRect();

      // Tidak boleh ada isi yang tertimpa isi lain di halaman yang sama.
      const lain = Array.from(
        halaman.querySelectorAll(".baris, .tabel, tr, .tengah, .rata"),
      ).filter((e) => !e.contains(isian) && !isian.contains(e));
      const bertumpuk = lain.filter((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.height > 2 &&
          r.top < sesudah.bottom - 2 &&
          r.bottom > sesudah.top + 2 &&
          r.left < sesudah.right - 2 &&
          r.right > sesudah.left + 2
        );
      }).length;

      // Tidak boleh ada isi yang keluar dari kotak halaman.
      const keluar = Array.from(halaman.querySelectorAll("div, td, span")).filter((e) => {
        const r = e.getBoundingClientRect();
        return r.height > 0 && (r.bottom > rHalaman.bottom + 2 || r.right > rHalaman.right + 2);
      }).length;

      // Isi di bawahnya harus bergeser turun, bukan tertimpa: tinggi halaman
      // bertambah ATAU isian tumbuh tanpa melewati batas halaman.
      return {
        kode,
        ada: true,
        field: isian.dataset.field || "",
        tinggiSebelum: Math.round(sebelum.height),
        tinggiSesudah: Math.round(sesudah.height),
        tinggiHalamanBertambah:
          Math.round(rHalaman.height) > Math.round(rHalamanSebelum.height) + 1,
        bertumpuk,
        keluar,
      };
    };

    // Dua jenis area: isian bertitik di dalam paragraf (PSPP11) dan sel tabel
    // kosong (PSPP24, blangko mendatar).
    return [
      await uji("PSPP11", (d) => d.querySelector('[data-field="pspp11_h1_f1"]')),
      await uji("PSPP24", (d) => d.querySelector('[data-field="pspp24_b1_1"]')),
    ];
  });

  for (const p of panjang) {
    cek(p.ada, `${p.kode}: isian ${p.field || ""} ditemukan`);
    if (!p.ada) continue;
    cek(
      p.tinggiSesudah > p.tinggiSebelum,
      `${p.kode}: teks panjang membungkus ke bawah (${p.tinggiSebelum}px -> ${p.tinggiSesudah}px)`,
    );
    cek(p.bertumpuk === 0, `${p.kode}: tidak ada isi tertimpa (${p.bertumpuk})`);
    cek(p.keluar === 0, `${p.kode}: tidak ada isi keluar halaman (${p.keluar})`);
  }

  /* -------------------------------------------------------------- 3 */
  console.log("\n=== 3. Auto-isi dari wadah ===");
  const auto = await page.evaluate(() => {
    window.openLaporanCategory("sengketa");
    window.openSpecificForm("PSPP1");
    const set = (id, v) => {
      const el = document.getElementById(id);
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("wadah_nomor", "777/PS.REG/TES/XI/2026");
    set("wadah_pelapor", "H. Abdul Rochim");
    set("wadah_tanggal", "12 November 2026");

    const doc = document.querySelector("#directDocumentWorkspaceContainer .pspp-doc");
    const baca = (f) => doc.querySelector(`[data-field="${f}"]`)?.innerText.trim() || "";
    return {
      nomor: baca("nomor"),
      tanggal: baca("pspp1_kota_tanggal"),
      terisi: Array.from(doc.querySelectorAll("[data-field]")).filter(
        (e) => e.innerText.trim() !== "",
      ).length,
    };
  });
  cek(auto.nomor === "777/PS.REG/TES/XI/2026", `nomor terisi otomatis: "${auto.nomor}"`);
  cek(auto.tanggal.includes("12 November 2026"), `tanggal terisi: "${auto.tanggal}"`);
  cek(auto.terisi >= 2, `${auto.terisi} isian terisi otomatis`);

  /* ------------------------------------------------------------ 3b */
  console.log("\n=== 3b. Nama pelapor & penerima terkonek ===");
  // Satu nama cukup diketik sekali: mengetik di bar wadah mengisi SEMUA
  // kolom nama di lembar, dan mengetik di salah satu kolom lembar mengisi
  // kolom lain + bar wadah (lihat GRUP_NAMA di app-core.js).
  const namaTerkonek = await page.evaluate(async () => {
    const set = (id, v) => {
      const el = document.getElementById(id);
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    const isi = (field) =>
      (document.querySelector(
        `#directDocumentWorkspaceContainer [data-field="${field}"]`,
      )?.innerText || "")
        .replace(/\u200B/g, "")
        .trim();
    const ketikDiLembar = (field, v) => {
      const el = document.querySelector(
        `#directDocumentWorkspaceContainer [data-field="${field}"]`,
      );
      el.textContent = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };

    const hasil = {};

    // (a) Bar wadah -> lembar, untuk beberapa blangko sekaligus.
    for (const [kategori, kode, field] of [
      ["pelanggaran", "B1", "pelapor_nama"],
      ["sengketa", "PSPP1", "pspp1_id_1"],
      ["sengketa", "PSPP3", "pspp3_identitas"],
      ["sengketa", "PSPP19", "pspp19_h1_label0"],
      ["sengketa", "PSPP21", "pspp21_h1_label0"],
    ]) {
      window.openLaporanCategory(kategori);
      window.openSpecificForm(kode);
      set("wadah_pelapor", "NAMA SATU KALI");
      hasil[`${kode}_dari_bar`] = isi(field);
      hasil[`${kode}_ttd`] = isi(
        kode === "B1" ? "pelapor_ttd" : kode === "PSPP3" ? "pspp3_penyerah" : field,
      );
    }

    // (b) Lembar -> bar wadah + kolom tanda tangan.
    window.openLaporanCategory("pelanggaran");
    window.openSpecificForm("B1");
    set("wadah_pelapor", "");
    ketikDiLembar("pelapor_nama", "KETIK DI LEMBAR");
    hasil.lembar_ke_bar = document.getElementById("wadah_pelapor").value;
    hasil.lembar_ke_ttd = isi("pelapor_ttd");

    // (c) Penerima laporan: lembar -> bar select.
    ketikDiLembar("penerima", "PEGAWAI DIKETIK MANUAL");
    hasil.penerima_bar = document.getElementById("wadah_penerima").value;
    hasil.penerima_lembar = isi("penerima");

    // (d) Dikosongkan: semua kolom ikut kosong (titik-titik kembali).
    ketikDiLembar("pelapor_nama", "");
    hasil.kosong_bar = document.getElementById("wadah_pelapor").value;
    hasil.kosong_ttd = isi("pelapor_ttd");

    return hasil;
  });

  for (const kode of ["B1", "PSPP1", "PSPP3", "PSPP19", "PSPP21"]) {
    cek(
      namaTerkonek[`${kode}_dari_bar`] === "NAMA SATU KALI",
      `${kode}: nama dari bar wadah masuk ke lembar ("${namaTerkonek[`${kode}_dari_bar`]}")`,
    );
    cek(
      namaTerkonek[`${kode}_ttd`] === "NAMA SATU KALI",
      `${kode}: kolom kedua (tanda tangan) ikut terisi`,
    );
  }
  cek(
    namaTerkonek.lembar_ke_bar === "KETIK DI LEMBAR",
    `B1: mengetik di lembar mengisi bar wadah ("${namaTerkonek.lembar_ke_bar}")`,
  );
  cek(
    namaTerkonek.lembar_ke_ttd === "KETIK DI LEMBAR",
    `B1: kolom tanda tangan ikut terisi ("${namaTerkonek.lembar_ke_ttd}")`,
  );
  cek(
    namaTerkonek.penerima_bar === "PEGAWAI DIKETIK MANUAL" &&
      namaTerkonek.penerima_lembar === "PEGAWAI DIKETIK MANUAL",
    `B1: nama penerima tersambung dua arah ("${namaTerkonek.penerima_bar}")`,
  );
  cek(
    namaTerkonek.kosong_bar === "" && namaTerkonek.kosong_ttd === "",
    "B1: mengosongkan nama ikut mengosongkan semua kolomnya",
  );

  // Isian yang disebut ULANG di halaman lain blangko yang sama (PSPP 4:
  // "Bawaslu Provinsi … / Kabupaten/Kota …" di halaman 1 dan 2) harus
  // berbunyi sama. Tanpa ini petugas mengetik dua kali dan satu salah ketik
  // membuat berita acara saling bertentangan.
  const kembarP4 = await page.evaluate(() => {
    window.openLaporanCategory("sengketa");
    window.openSpecificForm("PSPP4");
    const isi = (field) =>
      (document.querySelector(
        `#directDocumentWorkspaceContainer [data-field="${field}"]`,
      )?.innerText || "")
        .replace(/\u200B/g, "")
        .trim();
    const ketik = (field, v) => {
      const el = document.querySelector(
        `#directDocumentWorkspaceContainer [data-field="${field}"]`,
      );
      el.textContent = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };

    ketik("pspp4_provinsi", "JAWA TIMUR");
    ketik("pspp4_kabupaten", "KOTA PASURUAN");
    const hasil = {
      provinsi_1: isi("pspp4_provinsi"),
      provinsi_2: isi("pspp4_provinsi_2"),
      kabupaten_1: isi("pspp4_kabupaten"),
      kabupaten_2: isi("pspp4_kabupaten_2"),
    };

    // Arah balik: ketik di halaman 2, halaman 1 ikut terisi.
    ketik("pspp4_provinsi_2", "JAWA TENGAH");
    hasil.balik_1 = isi("pspp4_provinsi");
    hasil.balik_2 = isi("pspp4_provinsi_2");
    return hasil;
  });

  cek(
    kembarP4.provinsi_2 === "JAWA TIMUR",
    `PSPP4: provinsi halaman 2 ikut terisi ("${kembarP4.provinsi_2}")`,
  );
  cek(
    kembarP4.kabupaten_2 === "KOTA PASURUAN",
    `PSPP4: kabupaten/kota halaman 2 ikut terisi ("${kembarP4.kabupaten_2}")`,
  );
  cek(
    kembarP4.balik_1 === "JAWA TENGAH" && kembarP4.balik_2 === "JAWA TENGAH",
    `PSPP4: isian kembar tersambung dua arah ("${kembarP4.balik_1}" / "${kembarP4.balik_2}")`,
  );

  /* ------------------------------------------------------------ 3c */
  console.log("\n=== 3c. Tambah baris tabel otomatis ===");
  // Tabel daftar pada blangko (daftar alat bukti, buku register, agenda)
  // harus bisa ditambah barisnya sendiri: begitu baris TERAKHIR diisi,
  // satu baris baru muncul di bawahnya dengan format yang sama persis.
  // Tabel tata letak (PSPP22) tidak boleh ikut bertambah.
  const tabelUji = [
    { kode: "PSPP3", field: "pspp3_sel_30", nomor: "12" },
    // PSPP 4 & 5: kolom "Keterangan" berisi teks tetap "Lengkap/Tidak
    // Lengkap*)" di semua baris — baris baru harus menyalinnya, sedangkan
    // penutup "dan seterusnya....." pada kolom Jenis Dokumen dikosongkan.
    {
      kode: "PSPP4",
      field: "pspp4_sel_19",
      nomor: "11",
      kolomTetap: { index: 4, teks: "Lengkap/Tidak Lengkap*)" },
      kolomKosong: { index: 1 },
    },
    {
      kode: "PSPP5",
      field: "pspp5_sel_19",
      nomor: "11",
      kolomTetap: { index: 4, teks: "Lengkap/Tidak Lengkap*)" },
      kolomKosong: { index: 1 },
    },
    { kode: "PSPP10", field: "pspp10_b1_14", nomor: "" },
    { kode: "PSPP14", field: "pspp14_b1_11", nomor: "dst" },
    { kode: "PSPP21", field: "pspp21_h3_f7", nomor: "P-4" },
    { kode: "PSPP24", field: "pspp24_b1_37", nomor: "dst" },
    { kode: "PSPP25", field: "pspp25_b1_29", nomor: "dst" },
    { kode: "PSPP27", field: "pspp27_b1_17", nomor: "4" },
  ];

  for (const u of tabelUji) {
    await page.evaluate((k) => {
      window.openLaporanCategory("sengketa");
      window.openSpecificForm(k);
    }, u.kode);
    await jeda(450);

    const awal = await page.evaluate((f) => {
      const el = document.querySelector(
        `#directDocumentWorkspaceContainer [data-field="${f}"]`,
      );
      const table = el.closest("table");
      const tbody = table.tBodies[0];
      const baris = tbody.rows[tbody.rows.length - 1];
      return {
        baris: tbody.rows.length,
        kolom: baris.cells.length,
        terakhir: baris.cells[0].innerText.trim(),
        // Bentuk UTUH baris penutup, untuk memastikan pemulihannya persis.
        teks: Array.from(baris.cells).map((td) =>
          td.innerText.replace(/\u200B/g, "").trim(),
        ),
      };
    }, u.field);

    const pos = await page.evaluate((f) => {
      const el = document.querySelector(
        `#directDocumentWorkspaceContainer [data-field="${f}"]`,
      );
      el.scrollIntoView({ block: "center" });
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    }, u.field);

    await page.mouse.click(pos.x, pos.y);
    await jeda(60);
    await page.keyboard.type("Uji Baris", { delay: 8 });
    await jeda(250);

    const sesudah = await page.evaluate((f) => {
      const el = document.querySelector(
        `#directDocumentWorkspaceContainer [data-field="${f}"]`,
      );
      const table = el.closest("table");
      const tbody = table.tBodies[0];
      const baris = tbody.rows[tbody.rows.length - 1];
      const isianBaru = baris.querySelectorAll(
        ".pspp-field, .pspp-blank, .b1-dot-field",
      );
      return {
        baris: tbody.rows.length,
        kolom: baris.cells.length,
        nomor: baris.cells[0].innerText.trim(),
        terisiInduk: el.innerText.trim(),
        fieldGanda: Array.from(isianBaru).filter(
          (k) => k.hasAttribute("data-field") || k.closest("[data-field]"),
        ).length,
        isianBaru: isianBaru.length,
        lebarSama:
          Math.abs(
            baris.getBoundingClientRect().width -
              tbody.rows[tbody.rows.length - 2].getBoundingClientRect().width,
          ) < 1,
        keluarHalaman: (() => {
          const halaman = table.closest(".page");
          if (!halaman) return 0;
          const rh = halaman.getBoundingClientRect();
          return Array.from(halaman.querySelectorAll("tr")).filter((tr) => {
            const r = tr.getBoundingClientRect();
            return r.height > 0 && r.bottom > rh.bottom + 2;
          }).length;
        })(),
      };
    }, u.field);

    cek(
      sesudah.baris === awal.baris + 1,
      `${u.kode}: baris tabel bertambah sendiri (${awal.baris} -> ${sesudah.baris})`,
    );
    cek(
      sesudah.kolom === awal.kolom,
      `${u.kode}: jumlah kolom baris baru sama (${sesudah.kolom})`,
    );
    cek(
      sesudah.nomor === u.nomor,
      `${u.kode}: penanda baris baru "${sesudah.nomor}" (diharapkan "${u.nomor}")`,
    );
    cek(
      sesudah.fieldGanda === 0,
      `${u.kode}: baris baru tidak memakai data-field arsip (${sesudah.fieldGanda})`,
    );
    cek(
      sesudah.isianBaru > 0 && sesudah.lebarSama,
      `${u.kode}: baris baru tetap bisa diisi & selebar baris di atasnya`,
    );

    if (u.kolomTetap) {
      const isiKolom = await page.evaluate((k) => {
        const tbody = document.querySelector(
          `#directDocumentWorkspaceContainer [data-field="${k.field}"]`,
        ).closest("table").tBodies[0];
        const baris = tbody.rows[tbody.rows.length - 1];
        const td = baris.cells[k.kolomTetap.index];
        return td ? td.innerText.replace(/\u200B/g, "").trim() : "(sel tidak ada)";
      }, u);
      cek(
        isiKolom === u.kolomTetap.teks,
        `${u.kode}: kolom teks tetap disalin ke baris baru ("${isiKolom}")`,
      );
    }
    if (u.kolomKosong) {
      const isiKosong = await page.evaluate((k) => {
        const tbody = document.querySelector(
          `#directDocumentWorkspaceContainer [data-field="${k.field}"]`,
        ).closest("table").tBodies[0];
        const baris = tbody.rows[tbody.rows.length - 1];
        const td = baris.cells[k.kolomKosong.index];
        return td ? td.innerText.replace(/\u200B/g, "").trim() : "(sel tidak ada)";
      }, u);
      cek(
        isiKosong === "",
        `${u.kode}: penutup "dan seterusnya" tidak ikut ke baris baru ("${isiKosong}")`,
      );
    }
    cek(sesudah.keluarHalaman === 0, `${u.kode}: baris baru tidak keluar halaman`);
    cek(
      sesudah.terisiInduk === "Uji Baris",
      `${u.kode}: ketikan tetap di baris induk ("${sesudah.terisiInduk}")`,
    );

    // Dikosongkan lagi: baris tambahan ditarik & penutup "dst" pulih.
    await page.evaluate((f) => {
      const el = document.querySelector(
        `#directDocumentWorkspaceContainer [data-field="${f}"]`,
      );
      el.innerText = "";
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, u.field);
    await jeda(200);

    const pulih = await page.evaluate((f) => {
      const el = document.querySelector(
        `#directDocumentWorkspaceContainer [data-field="${f}"]`,
      );
      const tbody = el.closest("table").tBodies[0];
      const baris = tbody.rows[tbody.rows.length - 1];
      return {
        baris: tbody.rows.length,
        terakhir: baris.cells[0].innerText.trim(),
        teks: Array.from(baris.cells).map((td) =>
          td.innerText.replace(/\u200B/g, "").trim(),
        ),
      };
    }, u.field);

    cek(
      pulih.baris === awal.baris,
      `${u.kode}: baris tambahan ditarik lagi saat isian dikosongkan (${pulih.baris})`,
    );
    cek(
      pulih.terakhir === awal.terakhir,
      `${u.kode}: penanda baris terakhir pulih ("${pulih.terakhir}")`,
    );
    cek(
      JSON.stringify(pulih.teks) === JSON.stringify(awal.teks),
      `${u.kode}: seluruh isi baris penutup pulih seperti semula`,
    );
  }

  // Kursor yang diklik tepat DI DALAM kata penutup "dst" (kolom nomor
  // PSPP 14 / sel bukti PSPP 21) tidak boleh menelan ketikan: sisanya
  // dipindah ke isian baris itu, "dst" pulih, dan baris baru tetap muncul.
  for (const u of [
    { kode: "PSPP21", dstSel: 1, nomor: "P-4" },
    { kode: "PSPP14", dstSel: 0, nomor: "dst" },
  ]) {
    await page.evaluate((k) => {
      window.openLaporanCategory("sengketa");
      window.openSpecificForm(k);
    }, u.kode);
    await jeda(450);

    const posisi = await page.evaluate((sel) => {
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
      const tbody = table.tBodies[0];
      const baris = tbody.rows[tbody.rows.length - 1];
      const td = baris.cells[sel];
      td.scrollIntoView({ block: "center" });
      const simpul = Array.from(td.childNodes).find(
        (n) => n.nodeType === 3 && /dst/i.test(n.nodeValue),
      );
      const r = document.createRange();
      r.setStart(simpul, 1); // tepat di tengah kata "dst" (d|st)
      r.collapse(true);
      const kotak = r.getBoundingClientRect();
      return {
        x: Math.round(kotak.x + 1),
        y: Math.round(kotak.y + kotak.height / 2),
        baris: tbody.rows.length,
      };
    }, u.dstSel);

    await page.mouse.click(posisi.x, posisi.y);
    await jeda(80);
    await page.keyboard.type("Bukti Klik", { delay: 8 });
    await jeda(250);

    const klikDst = await page.evaluate((sel) => {
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
      const tbody = table.tBodies[0];
      const induk = tbody.rows[tbody.rows.length - 2];
      const baru = tbody.rows[tbody.rows.length - 1];
      return {
        baris: tbody.rows.length,
        teksInduk: Array.from(induk.cells).map((td) => td.innerText.trim()),
        nomorBaru: baru.cells[0].innerText.trim(),
        dstBaru: baru.cells[sel].innerText.trim(),
      };
    }, u.dstSel);

    cek(
      klikDst.baris === posisi.baris + 1,
      `${u.kode}: klik di tengah "dst" tetap menambah baris (${posisi.baris} -> ${klikDst.baris})`,
    );
    cek(
      klikDst.teksInduk.some((t) => t.includes("Bukti Klik")),
      `${u.kode}: ketikan dari dalam "dst" masuk ke isian ("${klikDst.teksInduk.join("|")}")`,
    );
    cek(
      !klikDst.teksInduk.some((t) => /dst/i.test(t)),
      `${u.kode}: "dst" dilepas dari baris yang diisi ("${klikDst.teksInduk.join("|")}")`,
    );
    cek(
      klikDst.nomorBaru === u.nomor && /dst/i.test(klikDst.dstBaru),
      `${u.kode}: baris baru berpenutup "dst" ("${klikDst.nomorBaru}" / "${klikDst.dstBaru}")`,
    );
  }

  // Menempel (paste) teks tepat di tengah kata "dst" tidak lewat keydown,
  // jadi penanganannya berbeda: sisanya tetap harus pindah ke isian.
  await page.evaluate(() => {
    window.openLaporanCategory("sengketa");
    window.openSpecificForm("PSPP21");
  });
  await jeda(450);
  const tempelDst = await page.evaluate(() => {
    const c = document.getElementById("directDocumentWorkspaceContainer");
    const table = Array.from(c.querySelectorAll("table"))[0];
    const tbody = table.tBodies[0];
    const baris = tbody.rows[tbody.rows.length - 1];
    const td = baris.cells[1];
    const simpul = Array.from(td.childNodes).find(
      (n) => n.nodeType === 3 && /dst/i.test(n.nodeValue),
    );
    // Tempel tanpa keydown: teks langsung masuk ke tengah kata "dst".
    simpul.nodeValue = "d" + "Tempel Bukti" + "st";
    const r = document.createRange();
    r.setStart(simpul, simpul.nodeValue.length);
    r.collapse(true);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
    td.dispatchEvent(new Event("input", { bubbles: true }));

    const semua = Array.from(tbody.rows).map((row) =>
      Array.from(row.cells).map((x) => x.innerText.replace(/\u200B/g, "").trim()),
    );
    return { baris: tbody.rows.length, semua };
  });
  cek(
    tempelDst.baris === 4 &&
      tempelDst.semua[2][1] === "Tempel Bukti" &&
      tempelDst.semua[3][1] === "dst",
    `PSPP21: tempel di tengah "dst" masuk ke isian & baris baru muncul (${JSON.stringify(
      tempelDst.semua.slice(2),
    )})`,
  );

  // Baris tambahan bisa berantai: isi baris baru, baris berikutnya muncul;
  // kosongkan lagi dari bawah ke atas, semuanya ditarik kembali.
  for (const u of [
    { kode: "PSPP21", isianSel: 1, dstSel: 1, nomorIsi: "P-4", nomorAkhir: "P-5" },
    { kode: "PSPP14", isianSel: 1, dstSel: 0, nomorIsi: "4", nomorAkhir: "dst" },
  ]) {
    await page.evaluate((k) => {
      window.openLaporanCategory("sengketa");
      window.openSpecificForm(k);
    }, u.kode);
    await jeda(450);

    const awalBerantai = await page.evaluate(() => {
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
      const tbody = table.tBodies[0];
      return {
        baris: tbody.rows.length,
        terakhir: Array.from(tbody.rows[tbody.rows.length - 1].cells).map((td) =>
          td.innerText.replace(/\u200B/g, "").trim(),
        ),
      };
    });

    for (let i = 1; i <= 2; i++) {
      const pos = await page.evaluate((s) => {
        const c = document.getElementById("directDocumentWorkspaceContainer");
        const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
        const tbody = table.tBodies[0];
        const td = tbody.rows[tbody.rows.length - 1].cells[s];
        const isian = td.querySelector(".pspp-field, .pspp-blank") || td;
        isian.scrollIntoView({ block: "center" });
        const r = isian.getBoundingClientRect();
        return { x: Math.round(r.x + 4), y: Math.round(r.y + r.height / 2) };
      }, u.isianSel);
      await page.mouse.click(pos.x, pos.y);
      await jeda(60);
      await page.keyboard.type("Isi" + i, { delay: 8 });
      await jeda(180);
    }

    const berantai = await page.evaluate(() => {
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
      const tbody = table.tBodies[0];
      const bersih = (r) =>
        Array.from(r.cells).map((td) => td.innerText.replace(/\u200B/g, "").trim());
      return {
        baris: tbody.rows.length,
        induk: bersih(tbody.rows[tbody.rows.length - 2]),
        terakhir: bersih(tbody.rows[tbody.rows.length - 1]),
      };
    });

    cek(
      berantai.baris === awalBerantai.baris + 2,
      `${u.kode}: baris tambahan berantai (${awalBerantai.baris} -> ${berantai.baris})`,
    );
    cek(
      berantai.induk[0] === u.nomorIsi && berantai.induk.some((t) => t.includes("Isi2")),
      `${u.kode}: baris berantai kedua bernomor & terisi ("${berantai.induk.join("|")}")`,
    );
    cek(
      berantai.terakhir[0] === u.nomorAkhir && berantai.terakhir[u.dstSel] === "dst",
      `${u.kode}: baris terakhir berantai "${berantai.terakhir.join("|")}"`,
    );

    for (let i = 0; i < 2; i++) {
      await page.evaluate(() => {
        const c = document.getElementById("directDocumentWorkspaceContainer");
        const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
        const tbody = table.tBodies[0];
        for (let r = tbody.rows.length - 1; r >= 0; r--) {
          const isian = Array.from(
            tbody.rows[r].querySelectorAll(".pspp-field, .pspp-blank"),
          ).filter((k) => k.innerText.replace(/\u200B/g, "").trim() !== "");
          if (!isian.length) continue;
          const k = isian[isian.length - 1];
          k.innerText = "";
          k.dispatchEvent(new Event("input", { bubbles: true }));
          return;
        }
      });
      await jeda(200);
    }

    const pulihBerantai = await page.evaluate(() => {
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
      const tbody = table.tBodies[0];
      return {
        baris: tbody.rows.length,
        terakhir: Array.from(tbody.rows[tbody.rows.length - 1].cells).map((td) =>
          td.innerText.replace(/\u200B/g, "").trim(),
        ),
      };
    });

    cek(
      pulihBerantai.baris === awalBerantai.baris,
      `${u.kode}: baris berantai ditarik semua (${pulihBerantai.baris})`,
    );
    cek(
      JSON.stringify(pulihBerantai.terakhir) === JSON.stringify(awalBerantai.terakhir),
      `${u.kode}: penutup "dst" pulih setelah berantai ("${pulihBerantai.terakhir.join("|")}")`,
    );
  }

  // Tabel daftar pada formulir F4 (B.3 / B.3.1: "Bentuk Dokumen / Jumlah")
  // memakai <span data-field> biasa, bukan kelas pspp. Tabel ini juga harus
  // bisa ditambah barisnya, termasuk bila petugas mengklik sel nomornya.
  for (const kode of ["B3", "B3_1"]) {
    await page.evaluate((k) => {
      window.openLaporanCategory("pelanggaran");
      window.openSpecificForm(k);
    }, kode);
    await jeda(500);

    const awalB3 = await page.evaluate(() => {
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
      const tbody = table.tBodies[0];
      return {
        baris: tbody.rows.length,
        terakhir: Array.from(tbody.rows[tbody.rows.length - 1].cells).map((td) =>
          td.innerText.replace(/\u200B/g, "").trim(),
        ),
      };
    });

    // Klik sel NOMOR (bukan isian) baris terakhir: kursor harus dipindah ke
    // isian baris itu, bukan menulis teks liar di sel nomor.
    const posB3 = await page.evaluate(() => {
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
      const tbody = table.tBodies[0];
      const td = tbody.rows[tbody.rows.length - 1].cells[0];
      td.scrollIntoView({ block: "center" });
      const r = td.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    });
    await page.mouse.click(posB3.x, posB3.y);
    await jeda(80);
    await page.keyboard.type("Bukti F4", { delay: 8 });
    await jeda(250);

    const sesudahB3 = await page.evaluate(() => {
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
      const tbody = table.tBodies[0];
      return {
        baris: tbody.rows.length,
        nomorInduk: tbody.rows[tbody.rows.length - 2].cells[0].innerText.trim(),
        isiInduk: tbody.rows[tbody.rows.length - 2].cells[1].innerText
          .replace(/\u200B/g, "")
          .trim(),
        nomorBaru: tbody.rows[tbody.rows.length - 1].cells[0].innerText.trim(),
        fieldBaru: tbody.rows[tbody.rows.length - 1].querySelectorAll("[data-field]")
          .length,
      };
    });

    cek(
      sesudahB3.baris === awalB3.baris + 1,
      `${kode}: tabel "Bentuk Dokumen" bertambah baris (${awalB3.baris} -> ${sesudahB3.baris})`,
    );
    cek(
      sesudahB3.nomorInduk === "3." && sesudahB3.isiInduk === "Bukti F4",
      `${kode}: klik sel nomor menulis ke isian baris ("${sesudahB3.nomorInduk}" / "${sesudahB3.isiInduk}")`,
    );
    cek(
      sesudahB3.nomorBaru === "4." && sesudahB3.fieldBaru === 0,
      `${kode}: baris baru bernomor "${sesudahB3.nomorBaru}" tanpa data-field (${sesudahB3.fieldBaru})`,
    );

    await page.evaluate(() => {
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
      const tbody = table.tBodies[0];
      const isian = tbody.rows[tbody.rows.length - 2].querySelector("[data-field]");
      isian.innerText = "";
      isian.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await jeda(250);

    const pulihB3 = await page.evaluate(() => {
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const table = Array.from(c.querySelectorAll("table")).find((t) => t.tHead);
      const tbody = table.tBodies[0];
      return {
        baris: tbody.rows.length,
        terakhir: Array.from(tbody.rows[tbody.rows.length - 1].cells).map((td) =>
          td.innerText.replace(/\u200B/g, "").trim(),
        ),
      };
    });
    cek(
      pulihB3.baris === awalB3.baris &&
        JSON.stringify(pulihB3.terakhir) === JSON.stringify(awalB3.terakhir),
      `${kode}: baris tambahan ditarik lagi saat isian dikosongkan (${pulihB3.baris})`,
    );
  }

  // Baris tambahan harus ikut tersimpan ke arsip dan pulih apa adanya saat
  // berkas dibuka lagi (simpan memakai snapshot lembar, bukan data-field).
  await page.evaluate(() => {
    window.openLaporanCategory("sengketa");
    window.openSpecificForm("PSPP21");
  });
  await jeda(450);
  for (let i = 1; i <= 2; i++) {
    const pos = await page.evaluate(() => {
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const table = Array.from(c.querySelectorAll("table"))[0];
      const tbody = table.tBodies[0];
      const isian = tbody.rows[tbody.rows.length - 1].cells[1].querySelector(".pspp-field");
      isian.scrollIntoView({ block: "center" });
      const r = isian.getBoundingClientRect();
      return { x: Math.round(r.x + 4), y: Math.round(r.y + r.height / 2) };
    });
    await page.mouse.click(pos.x, pos.y);
    await jeda(60);
    await page.keyboard.type("Arsip" + i, { delay: 8 });
    await jeda(180);
  }

  const arsipTabel = await page.evaluate(async () => {
    const c = document.getElementById("directDocumentWorkspaceContainer");
    const bersih = (doc) => {
      const table = Array.from(doc.querySelectorAll("table"))[0];
      return Array.from(table.tBodies[0].rows).map((r) =>
        Array.from(r.cells).map((td) => td.innerText.replace(/\u200B/g, "").trim()),
      );
    };
    const sebelum = bersih(c);

    const rec = await window.saveDirectWorkspaceSheetToArchive({ silent: true });
    if (!rec?.id) return { ada: false, sebelum, sesudah: [] };

    window.openArchivePreview(rec.id);
    await new Promise((r) => setTimeout(r, 900));
    const sheet = document.getElementById("archivePreviewSheet");
    const sesudah = sheet ? bersih(sheet) : [];

    window.closeArchivePreview();
    try {
      await window.deleteArchiveRecord(rec.id);
    } catch {
      /* abaikan */
    }
    return { ada: true, sebelum, sesudah };
  });
  cek(
    arsipTabel.ada && arsipTabel.sebelum.length === 5,
    `PSPP21: baris tambahan tersimpan di lembar sebelum diarsipkan (${arsipTabel.sebelum.length} baris)`,
  );
  cek(
    JSON.stringify(arsipTabel.sebelum) === JSON.stringify(arsipTabel.sesudah),
    `PSPP21: baris tambahan pulih saat berkas arsip dibuka lagi (${arsipTabel.sesudah.length} baris)`,
  );

  // Tabel tata letak PSPP22 (kolom Perihal/Kepada & blok tanda tangan) tidak
  // boleh bertambah baris: isinya kalimat, bukan daftar.
  await page.evaluate(() => {
    window.openLaporanCategory("sengketa");
    window.openSpecificForm("PSPP22");
  });
  await jeda(450);
  const tataLetak = await page.evaluate(async () => {
    const c = document.getElementById("directDocumentWorkspaceContainer");
    const hitung = () =>
      Array.from(c.querySelectorAll("table")).map((t) =>
        t.tBodies[0] ? t.tBodies[0].rows.length : 0,
      );
    const sebelum = hitung();
    const el = c.querySelector('[data-field="pspp22_b2_2"]');
    el.innerText = "Uji Tata Letak";
    el.dispatchEvent(new Event("input", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 150));
    return { sebelum, sesudah: hitung() };
  });
  cek(
    JSON.stringify(tataLetak.sebelum) === JSON.stringify(tataLetak.sesudah),
    `PSPP22: tabel tata letak tidak bertambah baris (${tataLetak.sesudah.join("/")})`,
  );

  // Kembalikan lembar ke PSPP1 dengan nilai uji langkah 3, karena langkah
  // berikutnya memakai isian PSPP1.
  await page.evaluate(() => {
    const set = (id, v) => {
      const el = document.getElementById(id);
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    window.openLaporanCategory("sengketa");
    window.openSpecificForm("PSPP1");
    set("wadah_nomor", "777/PS.REG/TES/XI/2026");
    set("wadah_pelapor", "H. Abdul Rochim");
    set("wadah_tanggal", "12 November 2026");
  });

  /* -------------------------------------------------------------- 4 */
  console.log("\n=== 4. Ketik manual & titik kembali ===");
  const ketik = await page.evaluate(() => {
    const el = document.querySelector(
      '#directDocumentWorkspaceContainer [data-field="pspp1_partai"]',
    );
    el.focus();
    el.innerText = "Partai Uji Coba";
    el.dispatchEvent(new Event("input", { bubbles: true }));
    const terisi = el.innerText.trim();

    el.innerText = "";
    el.blur();

    return {
      terisi,
      kosong: el.innerText.trim(),
      titikKembali: getComputedStyle(el, "::before").content,
    };
  });
  cek(ketik.terisi === "Partai Uji Coba", `ketikan masuk: "${ketik.terisi}"`);
  cek(ketik.kosong === "", "isian benar-benar kosong setelah dihapus");
  cek(ketik.titikKembali.includes("....."), `titik-titik kembali: ${ketik.titikKembali}`);

  /* -------------------------------------------------------------- 5 */
  console.log("\n=== 5. Simpan ke arsip & pratinjau ulang ===");
  const arsip = await page.evaluate(async () => {
    window.openLaporanCategory("sengketa");
    window.openSpecificForm("PSPP1");
    const set = (id, v) => {
      const el = document.getElementById(id);
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("wadah_nomor", "888/ARSIP/TES/XI/2026");
    set("wadah_pelapor", "Siti Rahayu");
    set("wadah_tanggal", "20 November 2026");

    const rec = await window.saveDirectWorkspaceSheetToArchive({ silent: true });
    if (!rec?.id) return { adaDoc: false, nomor: "", terisi: 0 };

    window.openArchivePreview(rec.id);
    await new Promise((r) => setTimeout(r, 900));

    const doc = document.getElementById("archivePreviewSheet")?.querySelector(".pspp-doc");
    return {
      adaDoc: !!doc,
      nomor: doc?.querySelector('[data-field="nomor"]')?.innerText.trim() || "",
      terisi: doc
        ? Array.from(doc.querySelectorAll("[data-field]")).filter((e) => e.innerText.trim() !== "")
            .length
        : 0,
    };
  });
  cek(arsip.adaDoc, "blangko tampil di pratinjau arsip");
  cek(arsip.nomor.includes("888"), `isian arsip bertahan: "${arsip.nomor}"`);
  cek(arsip.terisi >= 2, `${arsip.terisi} isian tersimpan`);

  await page.screenshot({ path: `${SHOT_DIR}/pspp-terisi-pratinjau.png` });

  /* -------------------------------------------------------------- 6 */
  console.log("\n=== 6. Ekspor PDF (kertas F4 potret & mendatar) ===");
  // Jalur petugas: simpan ke arsip, lalu "Unduh PDF" dari baris arsip.
  const unduhPdf = async (kode) => {
    const dipicu = await page.evaluate(async (kode) => {
      if (typeof window.closeArchivePreview === "function") window.closeArchivePreview();

      window.openLaporanCategory("sengketa");
      window.openSpecificForm(kode);
      const set = (id, v) => {
        const el = document.getElementById(id);
        el.value = v;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      };
      set("wadah_nomor", `001/PDF/TES/XI/2026`);
      set("wadah_pelapor", `Uji Ekspor PDF ${kode}`);
      set("wadah_tanggal", "25 November 2026");

      const rec = await window.saveDirectWorkspaceSheetToArchive({ silent: true });
      if (!rec?.id) return false;

      // refreshArchivesFromD1() di dalam penyimpanan berjalan asinkron; tunggu
      // record benar-benar ada di appState sebelum mengunduh.
      for (let i = 0; i < 40; i++) {
        if (window.appState.archives.some((r) => r.id === rec.id)) break;
        await new Promise((r) => setTimeout(r, 250));
      }

      if (typeof window.downloadArchiveRecordAsPDF !== "function") return false;
      window.downloadArchiveRecordAsPDF(rec.id);
      return true;
    }, kode);
    if (!dipicu) return null;

    let berkas = null;
    for (let i = 0; i < 60 && !berkas; i++) {
      await jeda(1000);
      berkas = readdirSync(DL_DIR).find((f) => f.toLowerCase().endsWith(".pdf")) || null;
    }
    if (!berkas) return null;

    // Tunggu berkas selesai ditulis: Chrome membuat berkas lebih dulu lalu
    // mengisinya. Membaca terlalu cepat menghasilkan PDF 0 byte / 0 halaman,
    // yang dulu sempat membuat uji ini gagal secara acak.
    const jalur = resolve(DL_DIR, berkas);
    let ukuranSebelum = -1;
    for (let i = 0; i < 40; i++) {
      const ukuran = statSync(jalur).size;
      if (ukuran > 0 && ukuran === ukuranSebelum) break;
      ukuranSebelum = ukuran;
      await jeda(250);
    }

    const buf = readFileSync(jalur);
    rmSync(jalur, { force: true });
    return infoPdf(buf);
  };

  for (const kode of ["PSPP1", "PSPP24", "PSPP22"]) {
    const t = template.find((x) => x.code === kode);
    // Seluruh blangko PSPP dicetak di kertas F4. Blangko mendatar memakai
    // F4 mendatar (sisi panjang di atas).
    const kertas =
      t.orientasi === "landscape" ? { w: 330, h: 215 } : { w: 215, h: 330 };
    const info = await unduhPdf(kode);
    cek(!!info, `${kode}: berkas PDF terunduh`);
    if (!info) continue;
    console.log(`        ${info.wMm} x ${info.hMm} mm, ${info.halaman} halaman`);
    cek(info.halaman === t.halaman, `${kode}: ${t.halaman} halaman (dapat ${info.halaman})`);
    cek(
      Math.abs(info.wMm - kertas.w) <= 3 && Math.abs(info.hMm - kertas.h) <= 3,
      `${kode}: kertas F4 ${kertas.w}x${kertas.h}mm (dapat ${info.wMm}x${info.hMm}mm)`,
    );
  }

  /* ------------------------------------------------------------- 6b */
  console.log("\n=== 6b. Gambar yang masuk ke PDF utuh & bergaya ===");
  // Dua bug yang pernah terjadi dan tidak terlihat dari ukuran halaman:
  //
  //  1. Clone .page ditaruh di luar .pspp-doc / tanpa <style> blangko, jadi
  //     PDF keluar sebagai teks polos tanpa garis tabel.
  //  2. Wadah render memakai lebar bawaan html2pdf (A4 potret), sehingga
  //     halaman mendatar (294 mm) terpotong di sisi kanan dan halaman
  //     potret menjadi dua kali lipat lebih tinggi.
  //
  // Keduanya hanya terlihat pada gambar yang dirender, bukan pada ukuran
  // PDF. Jadi di sini canvas hasil render direkam langsung.
  const rekamCanvas = async (kode) => {
    const hasil = await page.evaluate(async (kode) => {
      const wadah = document.getElementById("directDocumentWorkspaceContainer");
      const pulih = wadah ? wadah.innerHTML : "";
      if (wadah) wadah.innerHTML = ""; // meniru ekspor dari arsip

      const info = { rekaman: [], gaya: null };

      const asli = HTMLCanvasElement.prototype.toDataURL;
      HTMLCanvasElement.prototype.toDataURL = function (tipe, mutu) {
        const url = asli.call(this, tipe, mutu);
        if (tipe === "image/jpeg") {
          info.rekaman.push({ w: this.width, h: this.height });
        }
        return url;
      };

      // Rekam juga apakah <style> blangko benar-benar terpasang di wadah
      // render. Caranya: baca gaya elemen pertama yang bergaya setelah
      // stage dibuat, lewat pengait pada appendChild.
      const appendAsli = Node.prototype.appendChild;
      Node.prototype.appendChild = function (anak) {
        const r = appendAsli.call(this, anak);
        try {
          if (
            anak.classList &&
            anak.classList.contains("pspp-render") &&
            !info.gaya
          ) {
            const td = anak.querySelector("td, th");
            const inner = anak.querySelector(".page-inner");
            const hal = anak.querySelector(".page");
            info.gaya = {
              styleBlangko: !!anak.parentElement.querySelector("style"),
              borderTd: td ? getComputedStyle(td).borderTopWidth : "n/a",
              fontTd: td ? getComputedStyle(td).fontFamily : "n/a",
              fontInner: inner ? parseFloat(getComputedStyle(inner).fontSize) : 0,
              indukW: Math.round(anak.getBoundingClientRect().width),
              halH: hal ? Math.round(hal.getBoundingClientRect().height) : 0,
            };
          }
        } catch {
          /* abaikan */
        }
        return r;
      };

      window.openLaporanCategory("sengketa");
      window.openSpecificForm(kode);
      const set = (id, v) => {
        const el = document.getElementById(id);
        el.value = v;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      };
      set("wadah_nomor", "001/GMB/TES/XI/2026");
      set("wadah_pelapor", `Uji Gambar ${kode}`);
      set("wadah_tanggal", "25 November 2026");

      const rec = await window.saveDirectWorkspaceSheetToArchive({ silent: true });
      if (wadah) wadah.innerHTML = ""; // tutup lembar: gaya harus dari <style>

      window.downloadArchiveRecordAsPDF(rec.id);

      for (let i = 0; i < 120 && info.rekaman.length === 0; i++) {
        await new Promise((r) => setTimeout(r, 250));
      }
      await new Promise((r) => setTimeout(r, 3000));

      HTMLCanvasElement.prototype.toDataURL = asli;
      Node.prototype.appendChild = appendAsli;
      if (wadah) wadah.innerHTML = pulih;
      return info;
    }, kode);
    return hasil;
  };

  for (const kode of ["PSPP3", "PSPP24", "PSPP22"]) {
    const t = template.find((x) => x.code === kode);
    const g = await rekamCanvas(kode);

    cek(g.rekaman.length > 0, `${kode}: halaman dirender untuk PDF (${g.rekaman.length})`);
    if (g.rekaman.length === 0) continue;

    // Gaya blangko harus ikut: garis tabel & huruf Bookman.
    const bergaya =
      !!g.gaya &&
      g.gaya.styleBlangko &&
      (g.gaya.borderTd === "n/a" || parseFloat(g.gaya.borderTd) > 0);
    cek(bergaya, `${kode}: gaya blangko terpasang saat ekspor (garis & huruf)`);

    // Lebar gambar harus selebar ISI blangko, bukan bawaan A4.
    const pxHarap = Math.round(t.ukuran.w * (96 / 25.4) * 2); // scale 2
    const gambar = g.rekaman[0];
    cek(
      Math.abs(gambar.w - pxHarap) <= 8,
      `${kode}: gambar selebar isi ${t.ukuran.w}mm ` +
        `(${gambar.w}px, diharapkan ~${pxHarap}px)`,
    );

    // Rasio gambar = rasio kertas isi (tidak terpotong / tidak melar).
    const rasioHarap = t.ukuran.w / t.ukuran.h;
    const rasioGambar = gambar.w / gambar.h;
    cek(
      Math.abs(rasioGambar - rasioHarap) / rasioHarap < 0.03,
      `${kode}: rasio gambar ${rasioGambar.toFixed(3)} ~ ${rasioHarap.toFixed(3)}`,
    );
  }

  /* ------------------------------------------------------------- 6c */
  console.log("\n=== 6c. Pilih & unduh berkas per nama (Cetak Laporan) ===");
  // Kebutuhan petugas: di menu Cetak Laporan, tiap nama bisa memilih berkas
  // mana yang diunduh, dan bisa mengunduh semuanya. Chrome membatasi unduhan
  // beruntun (~5 berkas), jadi banyak berkas harus menjadi SATU PDF gabungan.
  //
  // Yang diperiksa:
  //   1. Tabel per orang tampil pada KEDUA kategori, dengan ringkasan jumlah.
  //   2. Rincian bisa dibuka; tiap berkas punya kotak centang + tombol Unduh.
  //   3. "Pilih semua" mencentang seluruh berkas; centang sebagian membuat
  //      kotak induk setengah (indeterminate).
  //   4. Centang bertahan walau tabel digambar ulang.
  //   5. Unduhan gabungan = SATU berkas, jumlah halaman = jumlah halaman
  //      tiap berkas, dan ukuran kertas tiap halaman tetap F4.
  const tabelKategori = async (kategori) => {
    return page.evaluate((kategori) => {
      window.switchMenu("cetak");
      window.openPrintCategory(kategori);
      const inp = document.getElementById("printPersonSearchInput");
      if (inp) {
        inp.value = "";
        window.renderPrintPersonTable();
      }
      const tbody = document.getElementById("printPersonTableBody");
      const ringkas = document.getElementById("printPersonCountLabel");
      const btnSemua = document.getElementById("btnDownloadAllPrint");
      const btnCari = document.getElementById("btnDownloadFilteredPrint");
      const grup = window.groupArchivesByPerson(
        window.appState.archives.filter((a) => a.category === kategori),
      );
      return {
        baris: tbody ? tbody.querySelectorAll("tr").length : 0,
        nama: grup.length,
        berkas: grup.reduce((n, g) => n + g.items.length, 0),
        ringkas: ringkas ? ringkas.textContent.trim() : "",
        adaTombolSemua: !!btnSemua,
        tombolSemuaAktif: btnSemua ? !btnSemua.disabled : false,
        tombolCariTersembunyi: btnCari
          ? getComputedStyle(btnCari).display === "none"
          : true,
        punyaPencarian: !!document.getElementById("printPersonSearchInput"),
        punyaTombolRinci: !!tbody?.querySelector("[data-person-key]"),
      };
    }, kategori);
  };

  const rincianKategori = async (kategori) => {
    return page.evaluate((kategori) => {
      window.switchMenu("cetak");
      window.openPrintCategory(kategori);
      const inp = document.getElementById("printPersonSearchInput");
      if (inp) {
        inp.value = "";
        window.renderPrintPersonTable();
      }
      // Buka rincian orang pertama yang punya lebih dari satu berkas.
      const tombol = document.querySelector("#printPersonTableBody [data-person-key]");
      if (!tombol) return null;
      const key = tombol.getAttribute("data-person-key");
      window.togglePrintPerson(key);
      const wadah = document.querySelector(`[data-rincian-orang="${CSS.escape(key)}"]`);
      if (!wadah) return null;

      const kotak = [...wadah.querySelectorAll("[data-pilih-berkas]")];
      const tombolBerkas = kotak.map((k) => {
        const tr = k.closest("tr");
        return [...tr.querySelectorAll("button")].some((b) =>
          /^Unduh$/i.test(b.textContent.trim()),
        );
      });

      return {
        key,
        jumlahKotak: kotak.length,
        semuaPunyaTombolUnduh: tombolBerkas.every(Boolean),
        adaPilihSemua: !!wadah.querySelector("[data-pilih-semua]"),
        adaTombolDicentang: !!wadah.querySelector(
          '[data-unduh-massal][onclick^="downloadCheckedPrintRecordsAsPDF"]',
        ),
        adaTombolSemuaBerkas: [...wadah.querySelectorAll("[data-unduh-massal]")].some((b) =>
          /downloadPersonRecordsAsPDF/.test(b.getAttribute("onclick") || ""),
        ),
        idBerkas: kotak.map((k) => k.getAttribute("data-pilih-berkas")),
      };
    }, kategori);
  };

  const pel = await tabelKategori("pelanggaran");
  const sgk = await tabelKategori("sengketa");

  for (const [nama, d] of [
    ["pelanggaran", pel],
    ["sengketa", sgk],
  ]) {
    cek(d.nama > 0, `${nama}: daftar pelapor/pemohon terisi (${d.nama} nama)`);
    cek(
      d.ringkas === `${d.nama} nama • ${d.berkas} berkas`,
      `${nama}: ringkasan "${d.ringkas}"`,
    );
    cek(d.adaTombolSemua && d.tombolSemuaAktif, `${nama}: tombol Unduh Semua Berkas aktif`);
    cek(d.punyaPencarian, `${nama}: kotak pencarian nama tersedia`);
    cek(d.tombolCariTersembunyi, `${nama}: tombol hasil cari tersembunyi saat kosong`);
  }

  const rPel = await rincianKategori("pelanggaran");
  const rSgk = await rincianKategori("sengketa");

  for (const [nama, r] of [
    ["pelanggaran", rPel],
    ["sengketa", rSgk],
  ]) {
    cek(!!r, `${nama}: rincian berkas per orang bisa dibuka`);
    if (!r) continue;
    cek(r.jumlahKotak > 1, `${nama}: tiap berkas punya kotak centang (${r.jumlahKotak})`);
    cek(r.semuaPunyaTombolUnduh, `${nama}: tiap berkas punya tombol Unduh sendiri`);
    cek(r.adaPilihSemua, `${nama}: ada kotak "pilih semua"`);
    cek(r.adaTombolDicentang, `${nama}: ada tombol "Unduh yang Dicentang"`);
    cek(r.adaTombolSemuaBerkas, `${nama}: ada tombol "Unduh Semua Berkas" per orang`);
  }

  // Centang semua -> semua kotak tercentang; lepas satu -> induk setengah.
  if (rPel) {
    const centang = await page.evaluate((key) => {
      // Kembali ke kategori pelanggaran & buka lagi rincian orang itu
      // (tabel sengketa sempat digambar menggantikannya).
      window.switchMenu("cetak");
      window.openPrintCategory("pelanggaran");
      const inp = document.getElementById("printPersonSearchInput");
      if (inp) inp.value = "";
      if (!window.appState.expandedPrintPersons[key]) window.togglePrintPerson(key);
      else window.renderPrintPersonTable();

      const wadah = document.querySelector(`[data-rincian-orang="${CSS.escape(key)}"]`);
      if (!wadah) return null;
      const induk = wadah.querySelector("[data-pilih-semua]");
      induk.checked = true;
      window.togglePilihSemuaBerkas(induk);
      const semua = [...wadah.querySelectorAll("[data-pilih-berkas]")];
      const penuh = semua.filter((k) => k.checked).length;

      const satu = semua[0];
      satu.checked = false;
      window.perbaruiPilihanBerkas(satu);

      return {
        total: semua.length,
        penuh,
        indukSetelahSebagian: induk.checked,
        setengah: induk.indeterminate,
      };
    }, rPel.key);

    cek(!!centang, "pelanggaran: rincian bisa dibuka ulang untuk uji centang");
    if (centang) {
      cek(
        centang.penuh === centang.total,
        `pelanggaran: "pilih semua" mencentang seluruh berkas (${centang.penuh}/${centang.total})`,
      );
      cek(!centang.indukSetelahSebagian, "pelanggaran: induk tidak penuh saat sebagian dipilih");
      cek(centang.setengah, "pelanggaran: induk jadi setengah (indeterminate) saat sebagian");
    }

    // Centang harus bertahan setelah tabel digambar ulang.
    const bertahan = await page.evaluate((key) => {
      const sebelum = [...document.querySelectorAll("[data-pilih-berkas]")]
        .filter((k) => k.checked)
        .map((k) => k.getAttribute("data-pilih-berkas"));
      window.renderPrintPersonTable();
      const sesudah = [...document.querySelectorAll("[data-pilih-berkas]")]
        .filter((k) => k.checked)
        .map((k) => k.getAttribute("data-pilih-berkas"));
      return { sebelum, sesudah };
    }, rPel.key);
    cek(
      JSON.stringify(bertahan.sebelum) === JSON.stringify(bertahan.sesudah) &&
        bertahan.sebelum.length > 0,
      `pelanggaran: centang bertahan setelah tabel digambar ulang ` +
        `(${bertahan.sesudah.length} berkas)`,
    );
  }

  // Unduhan gabungan: SATU berkas berisi halaman semua berkas terpilih.
  const ujiGabungan = async (label) => {
    if (existsSync(DL_DIR)) rmSync(DL_DIR, { recursive: true, force: true });
    mkdirSync(DL_DIR, { recursive: true });
    return label;
  };

  const hitungHalaman = async (daftarId) =>
    page.evaluate(async (daftarId) => {
      let total = 0;
      const ukuran = [];
      for (const id of daftarId) {
        const rec = window.appState.archives.find((r) => r.id === id);
        const html = window.generateOfficialDocumentHTML(rec.model, rec.data);
        const halaman = await window.susunHalamanPdf(html);
        total += halaman.length;
        halaman.forEach((h) => ukuran.push(`${h.pageW}x${h.pageH}`));
      }
      return { total, ukuran: [...new Set(ukuran)] };
    }, daftarId);

  const tungguSatuPdf = async (batasDetik = 120) => {
    const mulai = Date.now();
    let berkas = null;
    while (Date.now() - mulai < batasDetik * 1000) {
      await jeda(1000);
      const daftar = readdirSync(DL_DIR).filter((f) => f.toLowerCase().endsWith(".pdf"));
      if (daftar.length === 0) continue;
      // tunggu ukuran stabil
      const jalur = resolve(DL_DIR, daftar[0]);
      let sebelum = -1;
      for (let i = 0; i < 40; i++) {
        const ukuran = statSync(jalur).size;
        if (ukuran > 0 && ukuran === sebelum) break;
        sebelum = ukuran;
        await jeda(250);
      }
      berkas = daftar[0];
      break;
    }
    return berkas;
  };

  if (rPel) {
    await ujiGabungan("pelanggaran");
    const harap = await hitungHalaman(rPel.idBerkas);
    const terpicu = await page.evaluate((key) => {
      window.switchMenu("cetak");
      window.openPrintCategory("pelanggaran");
      const inp = document.getElementById("printPersonSearchInput");
      if (inp) inp.value = "";
      if (!window.appState.expandedPrintPersons[key]) window.togglePrintPerson(key);
      else window.renderPrintPersonTable();

      const wadah = document.querySelector(`[data-rincian-orang="${CSS.escape(key)}"]`);
      if (!wadah) return false;
      const induk = wadah.querySelector("[data-pilih-semua]");
      induk.checked = true;
      window.togglePilihSemuaBerkas(induk);
      window.downloadCheckedPrintRecordsAsPDF(key);
      return true;
    }, rPel.key);
    cek(terpicu, "pelanggaran: tombol unduh yang dicentang bisa dipicu");

    const berkas = await tungguSatuPdf();
    cek(!!berkas, "pelanggaran: unduhan gabungan menghasilkan berkas");
    if (berkas) {
      const buf = readFileSync(resolve(DL_DIR, berkas));
      const info = infoPdf(buf);
      cek(
        /^SENTRA_GABUNGAN_/.test(berkas),
        `pelanggaran: nama berkas gabungan "${berkas}"`,
      );
      cek(
        info.halaman === harap.total,
        `pelanggaran: satu PDF berisi ${harap.total} halaman (dapat ${info.halaman})`,
      );
      const kotak = readdirSync(DL_DIR).filter((f) => f.toLowerCase().endsWith(".pdf"));
      cek(kotak.length === 1, `pelanggaran: hanya SATU berkas terunduh (${kotak.length})`);
      cek(
        harap.ukuran.every((u) => u === "215x330"),
        `pelanggaran: semua halaman F4 potret (${harap.ukuran.join(", ")})`,
      );
    }
  }

  // Kategori sengketa berisi blangko mendatar: halaman gabungan harus
  // mempertahankan orientasi masing-masing.
  const semuaSgk = await page.evaluate(() => {
    window.switchMenu("cetak");
    window.openPrintCategory("sengketa");
    return window.appState.archives
      .filter((a) => a.category === "sengketa")
      .map((r) => r.id);
  });
  const harapSgk = await hitungHalaman(semuaSgk);
  await ujiGabungan("sengketa");
  await page.evaluate(() => {
    window.switchMenu("cetak");
    window.openPrintCategory("sengketa");
    window.downloadAllPrintRecordsAsPDF();
  });
  const berkasSgk = await tungguSatuPdf(180);
  cek(!!berkasSgk, "sengketa: unduhan gabungan seluruh kategori menghasilkan berkas");
  if (berkasSgk) {
    const info = infoPdf(readFileSync(resolve(DL_DIR, berkasSgk)));
    cek(
      info.halaman === harapSgk.total,
      `sengketa: satu PDF berisi ${harapSgk.total} halaman (dapat ${info.halaman})`,
    );
    cek(
      harapSgk.ukuran.includes("330x215"),
      `sengketa: ada halaman F4 mendatar (${harapSgk.ukuran.join(", ")})`,
    );
    cek(
      harapSgk.ukuran.every((u) => u === "215x330" || u === "330x215"),
      `sengketa: semua halaman F4 (${harapSgk.ukuran.join(", ")})`,
    );
  }
  rmSync(DL_DIR, { recursive: true, force: true });
  mkdirSync(DL_DIR, { recursive: true });

  /* -------------------------------------------------------------- 6d */
  console.log("\n=== 6d. Halaman login: foto pimpinan (landscape) & identitas resmi ===");

  // Halaman login hanya terlihat setelah logout, jadi uji dimulai dari sana.
  await page.evaluate(async () => {
    try {
      await window.sentraApi.logout();
    } catch {
      /* sesi mungkin memang sudah berakhir */
    }
    const layar = document.getElementById("loginScreen");
    const utama = document.getElementById("mainAppLayout");
    utama?.classList.add("hidden");
    layar?.classList.remove("hidden");
    layar?.classList.add("flex");
  });
  await jeda(600);

  const strukturLogin = await page.evaluate(() => {
    const strip = document.getElementById("loginLeadersStrip");
    const bar = document.getElementById("loginIdentityBar");
    const kartu = document.getElementById("loginUsername");
    const judul = document.querySelector("#loginScreen h2");
    const gambar = document.getElementById("loginLeadersImage");
    return {
      adaStrip: !!strip,
      adaBar: !!bar,
      adaGambar: !!gambar,
      adaWadah: !!document.getElementById("loginIdentityLinks"),
      adaUnggahPimpinan: !!document.getElementById("loginLeadersImageInput"),
      adaPratinjau: !!document.getElementById("loginLeadersPreview"),
      adaFormIdentitas: !!document.getElementById("settingLoginInstagram"),
      // Foto pimpinan harus SATU gambar landscape, bukan deretan kartu orang.
      tidakAdaGridPerOrang: !document.getElementById("loginLeadersGrid"),
      // Node.DOCUMENT_POSITION_FOLLOWING (4) = elemen kedua muncul sesudahnya.
      stripSebelumJudul: !!strip && !!judul && (strip.compareDocumentPosition(judul) & 4) !== 0,
      stripSebelumKartu: !!strip && !!kartu && (strip.compareDocumentPosition(kartu) & 4) !== 0,
      barSetelahKartu: !!bar && !!kartu && (kartu.compareDocumentPosition(bar) & 4) !== 0,
    };
  });
  cek(strukturLogin.adaStrip && strukturLogin.adaGambar, "wadah foto pimpinan berupa satu <img> landscape");
  cek(strukturLogin.tidakAdaGridPerOrang, "tidak ada lagi deretan kartu foto per orang");
  cek(strukturLogin.adaBar && strukturLogin.adaWadah, "wadah identitas resmi ada di halaman login");
  cek(
    strukturLogin.adaUnggahPimpinan && strukturLogin.adaPratinjau,
    "panel pengaturan foto pimpinan (unggah + pratinjau) tersedia",
  );
  cek(strukturLogin.adaFormIdentitas, "panel pengaturan identitas tersedia");
  cek(strukturLogin.stripSebelumJudul, "foto pimpinan berada di ATAS nama aplikasi");
  cek(strukturLogin.stripSebelumKartu, "foto pimpinan berada di ATAS form login");
  cek(strukturLogin.barSetelahKartu, "identitas resmi berada di BAWAH form login");

  // Isi data contoh langsung di state, lalu pastikan render bekerja.
  // Nilai asli disimpan dulu supaya data pengguna tidak ikut terhapus.
  const hasilRender = await page.evaluate(async () => {
    window.__ujiLoginAsli = {
      pimpinan: JSON.parse(JSON.stringify(window.appState.loginLeaders || {})),
      identitas: JSON.parse(JSON.stringify(window.appState.loginIdentity || {})),
    };

    // Gambar contoh berukuran landscape (lebar > tinggi).
    const buatGambar = () => {
      const c = document.createElement("canvas");
      c.width = 800;
      c.height = 300;
      const x = c.getContext("2d");
      x.fillStyle = "#1e3a8a";
      x.fillRect(0, 0, 800, 300);
      return c.toDataURL("image/jpeg", 0.8);
    };

    window.appState.loginLeaders = {
      gambar: buatGambar(),
      keterangan: "Jajaran Pimpinan Bawaslu Kota Pasuruan",
    };
    window.appState.loginIdentity = {
      instagram: "bawaslukotapasuruan",
      youtube: "Bawaslu Kota Pasuruan",
      website: "pasuruankota.bawaslu.go.id",
    };
    window.renderLoginLeaders();
    window.renderLoginLeadersSettings();
    window.renderLoginIdentity();

    const gambar = document.getElementById("loginLeadersImage");
    const caption = document.getElementById("loginLeadersCaption");
    const pratinjau = document.getElementById("loginLeadersPreview");
    const tautan = Array.from(document.querySelectorAll("#loginIdentityLinks a"));

    return {
      srcTerisi: (gambar?.getAttribute("src") || "").startsWith("data:image/"),
      stripTampil: !document.getElementById("loginLeadersStrip").classList.contains("hidden"),
      captionTampil: !!caption && !caption.classList.contains("hidden"),
      captionTeks: (caption?.textContent || "").trim(),
      pratinjauTampil: !!pratinjau && !pratinjau.classList.contains("hidden"),
      badge: (document.getElementById("loginLeadersCountBadge")?.textContent || "").trim(),
      // Satu gambar saja di area login (tidak ada deretan foto).
      jumlahGambarLogin: document.querySelectorAll("#loginLeadersStrip img").length,
      barTampil: !document.getElementById("loginIdentityBar").classList.contains("hidden"),
      jumlahTautan: tautan.length,
      href: tautan.map((a) => a.getAttribute("href")),
      aman: tautan.every(
        (a) => a.getAttribute("target") === "_blank" && /noopener/.test(a.getAttribute("rel") || ""),
      ),
    };
  });
  cek(hasilRender.srcTerisi, "gambar pimpinan terpasang pada <img> di halaman login");
  cek(hasilRender.jumlahGambarLogin === 1, `tepat satu gambar tampil (dapat ${hasilRender.jumlahGambarLogin})`);
  cek(hasilRender.stripTampil, "strip foto pimpinan tampil saat ada gambar");
  cek(hasilRender.captionTampil, "keterangan tampil di bawah gambar");
  cek(
    hasilRender.captionTeks === "Jajaran Pimpinan Bawaslu Kota Pasuruan",
    `teks keterangan benar ("${hasilRender.captionTeks}")`,
  );
  cek(hasilRender.pratinjauTampil, "pratinjau di panel pengaturan ikut tampil");
  cek(hasilRender.badge === "terpasang", `badge pengaturan benar ("${hasilRender.badge}")`);
  cek(hasilRender.barTampil, "bar identitas tampil saat ada data");
  cek(hasilRender.jumlahTautan === 3, `3 tautan identitas tampil (dapat ${hasilRender.jumlahTautan})`);
  cek(
    hasilRender.href.includes("https://instagram.com/bawaslukotapasuruan"),
    `URL Instagram dibentuk benar (${hasilRender.href.join(" | ")})`,
  );
  cek(
    hasilRender.href.includes("https://pasuruankota.bawaslu.go.id"),
    "URL Website dibentuk benar",
  );
  cek(hasilRender.aman, "semua tautan identitas aman (target=_blank + rel=noopener)");

  // Kosongkan -> kedua bagian harus hilang sendiri.
  const hasilKosong = await page.evaluate(() => {
    window.appState.loginLeaders = { gambar: "", keterangan: "" };
    window.appState.loginIdentity = { instagram: "", youtube: "", website: "" };
    window.renderLoginLeaders();
    window.renderLoginLeadersSettings();
    window.renderLoginIdentity();
    return {
      stripTersembunyi: document.getElementById("loginLeadersStrip").classList.contains("hidden"),
      barTersembunyi: document.getElementById("loginIdentityBar").classList.contains("hidden"),
      pratinjauTersembunyi: document.getElementById("loginLeadersPreview").classList.contains("hidden"),
    };
  });
  cek(hasilKosong.stripTersembunyi, "strip foto pimpinan tersembunyi saat gambar kosong");
  cek(hasilKosong.barTersembunyi, "bar identitas tersembunyi saat semua kolom kosong");
  cek(hasilKosong.pratinjauTersembunyi, "pratinjau pengaturan tersembunyi saat gambar kosong");

  // Bentuk data lama (array foto per orang) harus diabaikan, bukan dirender.
  const bentukLama = await page.evaluate(() => {
    window.appState.loginLeaders = [{ nama: "Budi", foto: "data:image/jpeg;base64,AAA" }];
    window.renderLoginLeaders();
    return {
      stripTersembunyi: document.getElementById("loginLeadersStrip").classList.contains("hidden"),
      sumber: document.getElementById("loginLeadersImage").getAttribute("src"),
    };
  });
  cek(bentukLama.stripTersembunyi, "data lama (foto per orang) diabaikan dengan aman");
  cek(!bentukLama.sumber, "gambar tidak terisi dari data lama");

  // Tidak boleh menimbulkan scroll horizontal di layar sempit.
  const layarSempit = await page.evaluate(() => ({
    lebarDokumen: document.documentElement.scrollWidth,
    lebarLayar: window.innerWidth,
  }));
  cek(
    layarSempit.lebarDokumen <= layarSempit.lebarLayar + 2,
    `halaman login tidak melebar melewati layar (${layarSempit.lebarDokumen}px vs ${layarSempit.lebarLayar}px)`,
  );

  /* -------------------------------------------------------------- 6e */
  console.log("\n=== 6e. Foto pimpinan bisa DIEDIT (potong, zoom, geser, putar) ===");

  // Penyimpanan hasil edit memerlukan sesi (POST ke /api/settings), jadi
  // uji ini berjalan setelah login. Halaman login tidak perlu terlihat:
  // kanvas pratinjau tetap bisa digambar walau elemennya tersembunyi.
  await page.evaluate(async () => {
    const asli = window.__ujiLoginAsli || { pimpinan: { gambar: "", keterangan: "" }, identitas: {} };
    window.appState.loginLeaders = asli.pimpinan;
    window.appState.loginIdentity = asli.identitas;
    window.renderLoginLeaders();
    window.renderLoginLeadersSettings();
    window.renderLoginIdentity();

    document.getElementById("loginUsername").value = "admin_sentra";
    document.getElementById("loginPassword").value = "bawaslu2026";
    await window.handleLogin({ preventDefault() {} });
  });
  await page.waitForFunction(() => window.__sentraReady === true, { timeout: 60000 });
  await jeda(400);

  // Tanpa gambar, editor harus menolak dibuka dengan pesan yang jelas.
  const tanpaGambar = await page.evaluate(() => {
    window.appState.loginLeaders = { gambar: "", keterangan: "" };
    window.renderLoginLeadersSettings();
    window.bukaEditorFotoPimpinan();
    const modal = document.getElementById("fotoEditorModal");
    const pesan = (document.getElementById("toastMessageText")?.textContent || "").trim();
    return {
      modalTersembunyi: modal.classList.contains("hidden"),
      pesan,
    };
  });
  cek(tanpaGambar.modalTersembunyi, "editor tidak terbuka bila belum ada gambar");
  cek(/unggah/i.test(tanpaGambar.pesan), `pesan meminta unggah dulu ("${tanpaGambar.pesan}")`);

  // Siapkan gambar landscape 1200×400 lalu buka editornya.
  const bukaEditor = await page.evaluate(async () => {
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 400;
    const x = c.getContext("2d");
    x.fillStyle = "#1e3a8a";
    x.fillRect(0, 0, 1200, 400);
    // Penanda di tepi kiri & kanan supaya pemotongan bisa diperiksa.
    x.fillStyle = "#dc2626";
    x.fillRect(0, 0, 100, 400);
    x.fillStyle = "#16a34a";
    x.fillRect(1100, 0, 100, 400);

    window.appState.loginLeaders = {
      gambar: c.toDataURL("image/jpeg", 0.9),
      keterangan: "Jajaran Pimpinan Bawaslu Kota Pasuruan",
    };
    window.renderLoginLeaders();
    window.renderLoginLeadersSettings();
    window.bukaEditorFotoPimpinan();

    // Tunggu gambar termuat ke editor.
    for (let i = 0; i < 100; i++) {
      if (window.__fotoEditor?.img) break;
      await new Promise((r) => setTimeout(r, 50));
    }

    const modal = document.getElementById("fotoEditorModal");
    const kanvas = document.getElementById("fotoEditorCanvas");
    return {
      modalTampil: !modal.classList.contains("hidden"),
      adaKanvas: !!kanvas,
      kanvasTerisi: !!kanvas && kanvas.width > 0 && kanvas.height > 0,
      adaPengatur: [
        "fotoEditorRasio",
        "fotoEditorZoom",
        "fotoEditorGeserX",
        "fotoEditorGeserY",
        "fotoEditorPutar",
        "fotoEditorTerang",
        "fotoEditorKontras",
      ].every((id) => !!document.getElementById(id)),
      gambarAsli: !!window.__fotoEditor?.img,
    };
  });
  cek(bukaEditor.modalTampil, "editor terbuka saat gambar sudah ada");
  cek(bukaEditor.adaKanvas && bukaEditor.kanvasTerisi, "kanvas pratinjau tergambar");
  cek(bukaEditor.gambarAsli, "gambar asli termuat di editor");
  cek(bukaEditor.adaPengatur, "semua pengatur edit tersedia (rasio/zoom/geser/putar/terang/kontras)");

  // Ubah bentuk potongan menjadi 16:9 -> hasil harus mengikuti rasio itu.
  const potong = await page.evaluate(() => {
    const pilih = document.getElementById("fotoEditorRasio");
    pilih.value = "1.7778";
    window.ubahRasioEditorFoto();
    const kanvas = document.getElementById("fotoEditorCanvas");
    const rasioPratinjau = kanvas.width / kanvas.height;

    // Zoom diperbesar agar gambar punya ruang untuk digeser.
    const zoom = document.getElementById("fotoEditorZoom");
    zoom.value = "1.6";
    window.gambarPratinjauEditor();

    const sx = document.getElementById("fotoEditorGeserX");
    sx.value = "20";
    window.gambarPratinjauEditor();

    return {
      rasioPratinjau,
      geserDipakai: Math.abs(window.__fotoEditor.geserX) > 1,
      geserTidakMelebihi: Math.abs(window.__fotoEditor.geserX) <= 50,
    };
  });
  cek(
    Math.abs(potong.rasioPratinjau - 16 / 9) < 0.05,
    `potongan mengikuti rasio 16:9 (dapat ${potong.rasioPratinjau.toFixed(3)})`,
  );
  cek(potong.geserDipakai, "geseran diterapkan pada pratinjau");
  cek(potong.geserTidakMelebihi, "geseran tetap di dalam batas aman");

  // Putar 90 derajat lalu kembalikan.
  const putar = await page.evaluate(() => {
    window.putarEditorFoto(90);
    const setelah = window.__fotoEditor.putar;
    window.putarEditorFoto(-90);
    return { setelah, kembali: window.__fotoEditor.putar };
  });
  cek(putar.setelah === 90, `tombol putar kanan bekerja (${putar.setelah}°)`);
  cek(putar.kembali === 0, `tombol putar kiri mengembalikan (${putar.kembali}°)`);

  // Atur ulang harus mengembalikan semua pengatur ke awal.
  const aturUlang = await page.evaluate(() => {
    window.resetEditorFoto();
    const ed = window.__fotoEditor;
    return {
      zoom: ed.zoom,
      geserX: ed.geserX,
      geserY: ed.geserY,
      putar: ed.putar,
      terang: ed.terang,
      kontras: ed.kontras,
      rasio: document.getElementById("fotoEditorRasio").value,
    };
  });
  cek(aturUlang.zoom === 1, "atur ulang mengembalikan zoom");
  cek(aturUlang.geserX === 0 && aturUlang.geserY === 0, "atur ulang mengembalikan geseran");
  cek(aturUlang.putar === 0, "atur ulang mengembalikan putaran");
  cek(aturUlang.terang === 100 && aturUlang.kontras === 100, "atur ulang mengembalikan kecerahan & kontras");
  cek(aturUlang.rasio === "auto", "atur ulang mengembalikan bentuk potongan");

  // Simpan hasil edit: gambar berubah, keterangan tetap, modal tertutup.
  const simpanEdit = await page.evaluate(() => {
    const sebelum = window.appState.loginLeaders.gambar;

    // Potong ke 16:9 dan perbesar sedikit, seperti pemakaian sungguhan.
    document.getElementById("fotoEditorRasio").value = "1.7778";
    window.ubahRasioEditorFoto();
    document.getElementById("fotoEditorZoom").value = "1.4";
    window.gambarPratinjauEditor();

    window.terapkanEditorFoto();

    const sesudah = window.appState.loginLeaders.gambar;
    const modal = document.getElementById("fotoEditorModal");

    return {
      berubah: sebelum !== sesudah,
      tetapJpeg: String(sesudah).startsWith("data:image/jpeg"),
      keteranganTetap: window.appState.loginLeaders.keterangan === "Jajaran Pimpinan Bawaslu Kota Pasuruan",
      modalTertutup: modal.classList.contains("hidden"),
      tampilDiLogin: (document.getElementById("loginLeadersImage")?.getAttribute("src") || "").startsWith("data:image/jpeg"),
      // Hasil edit harus ikut memperbarui pratinjau di panel pengaturan.
      pratinjauIkut: (document.getElementById("loginLeadersPreview")?.getAttribute("src") || "").startsWith("data:image/jpeg"),
    };
  });
  cek(simpanEdit.berubah, "hasil edit menghasilkan gambar baru");
  cek(simpanEdit.tetapJpeg, "hasil edit tetap disimpan sebagai JPEG");
  cek(simpanEdit.keteranganTetap, "keterangan tidak ikut berubah saat gambar diedit");
  cek(simpanEdit.modalTertutup, "editor tertutup setelah menyimpan");
  cek(simpanEdit.tampilDiLogin, "hasil edit langsung tampil di halaman login");
  cek(simpanEdit.pratinjauIkut, "pratinjau panel pengaturan ikut diperbarui");

  // Hasil edit tidak boleh menyisakan latar kosong di tepi/sudut, termasuk
  // saat gambar diputar dan digeser. Diuji langsung pada piksel hasil simpan.
  const tepiHasil = await page.evaluate(async () => {
    const periksa = async (putar, zoom, geserX, geserY, rasio) => {
      window.bukaEditorFotoPimpinan();
      for (let i = 0; i < 100; i++) {
        if (window.__fotoEditor?.img) break;
        await new Promise((r) => setTimeout(r, 50));
      }
      document.getElementById("fotoEditorRasio").value = rasio;
      document.getElementById("fotoEditorZoom").value = String(zoom);
      document.getElementById("fotoEditorGeserX").value = String(geserX);
      document.getElementById("fotoEditorGeserY").value = String(geserY);
      document.getElementById("fotoEditorPutar").value = String(putar);
      window.gambarPratinjauEditor();
      window.terapkanEditorFoto();
      await new Promise((r) => setTimeout(r, 150));

      // Baca kembali hasil simpan dan periksa bingkai terluarnya.
      const gambar = new Image();
      await new Promise((resolve, reject) => {
        gambar.onload = resolve;
        gambar.onerror = reject;
        gambar.src = window.appState.loginLeaders.gambar;
      });

      const kanvas = document.createElement("canvas");
      kanvas.width = gambar.naturalWidth;
      kanvas.height = gambar.naturalHeight;
      const ctx = kanvas.getContext("2d");
      ctx.drawImage(gambar, 0, 0);
      const w = kanvas.width, h = kanvas.height;
      const data = ctx.getImageData(0, 0, w, h).data;

      const putih = (px, py) => {
        const i = (py * w + px) * 4;
        return data[i] > 235 && data[i + 1] > 235 && data[i + 2] > 235;
      };

      let kotor = 0;
      for (let px = 0; px < w; px++) {
        if (putih(px, 0) || putih(px, h - 1)) kotor++;
      }
      for (let py = 0; py < h; py++) {
        if (putih(0, py) || putih(w - 1, py)) kotor++;
      }
      return kotor;
    };

    // Gambar uji polos gelap: piksel putih berarti latar kosong.
    const c = document.createElement("canvas");
    c.width = 1600;
    c.height = 560;
    const x = c.getContext("2d");
    x.fillStyle = "#101828";
    x.fillRect(0, 0, 1600, 560);
    window.appState.loginLeaders = {
      gambar: c.toDataURL("image/jpeg", 0.95),
      keterangan: "Uji tepi",
    };
    window.renderLoginLeaders();

    const kasus = [];
    for (const putar of [0, -6, 12, 45, 90]) {
      for (const [zoom, gx, gy, rasio] of [
        [1, 0, 0, "2.3333"],
        [1.45, 14, 0, "2.3333"],
        [1.3, 30, 25, "2.39"],
        [1.8, -50, 50, "1.7778"],
      ]) {
        kasus.push({
          putar, zoom, gx, gy, rasio,
          kotor: await periksa(putar, zoom, gx, gy, rasio),
        });
      }
    }
    return kasus;
  });

  const kotor = tepiHasil.filter((k) => k.kotor > 0);
  cek(
    kotor.length === 0,
    kotor.length === 0
      ? `tidak ada tepi kosong pada ${tepiHasil.length} kombinasi putar/geser/zoom`
      : `${kotor.length} kombinasi menyisakan tepi kosong: ` +
        JSON.stringify(kotor.slice(0, 3)),
  );

  // Batal tidak boleh mengubah gambar.
  const batal = await page.evaluate(async () => {
    const sebelum = window.appState.loginLeaders.gambar;
    window.bukaEditorFotoPimpinan();
    for (let i = 0; i < 100; i++) {
      if (window.__fotoEditor?.img) break;
      await new Promise((r) => setTimeout(r, 50));
    }
    document.getElementById("fotoEditorRasio").value = "1";
    window.ubahRasioEditorFoto();
    window.tutupEditorFotoPimpinan();
    return {
      tetap: window.appState.loginLeaders.gambar === sebelum,
      modalTertutup: document.getElementById("fotoEditorModal").classList.contains("hidden"),
    };
  });
  cek(batal.tetap, "menutup editor tanpa simpan tidak mengubah gambar");
  cek(batal.modalTertutup, "tombol tutup menyembunyikan editor");

  // Hasil edit harus bertahan di database (dibaca ulang lewat endpoint publik).
  // Penyimpanan berjalan di latar belakang, jadi ditunggu sampai masuk.
  const bertahan = await page.evaluate(async () => {
    const tersimpan = JSON.parse(JSON.stringify(window.appState.loginLeaders));

    let dibaca = {};
    for (let i = 0; i < 60; i++) {
      const appearance = await window.sentraApi.getLoginAppearance();
      dibaca = JSON.parse(appearance.login_leaders || "{}");
      if (dibaca.gambar === tersimpan.gambar && dibaca.keterangan === tersimpan.keterangan) break;
      await new Promise((r) => setTimeout(r, 100));
    }

    return {
      adaGambar: !!dibaca.gambar,
      sama: dibaca.gambar === tersimpan.gambar,
      keteranganSama: dibaca.keterangan === tersimpan.keterangan,
    };
  });
  cek(bertahan.adaGambar, "hasil edit tersimpan di database");
  cek(bertahan.sama, "gambar tersimpan sama persis dengan hasil edit");
  cek(bertahan.keteranganSama, "keterangan ikut tersimpan bersama gambar");

  // Uji 6e sempat menyimpan gambar hasil edit ke database. Data asli
  // dikembalikan supaya uji tidak meninggalkan bekas di pengaturan.
  await page.evaluate(async () => {
    const asli = window.__ujiLoginAsli || { pimpinan: { gambar: "", keterangan: "" }, identitas: {} };
    window.appState.loginLeaders = asli.pimpinan;
    window.appState.loginIdentity = asli.identitas;
    window.renderLoginLeaders();
    window.renderLoginLeadersSettings();
    window.renderLoginIdentity();
    delete window.__ujiLoginAsli;

    try {
      await window.sentraApi.saveSettings({
        login_leaders: JSON.stringify(asli.pimpinan),
      });
    } catch (err) {
      console.warn("[uji] gagal memulihkan foto pimpinan:", err);
    }
  });
  await jeda(400);

  /* -------------------------------------------------------------- 6f */
  // Fitur "Lanjutkan" di Input Laporan: petugas bebas memilih formulir
  // mana pun yang diinginkan, dan semua formulir untuk satu nama tetap
  // berkumpul dalam satu berkas (menyimpan ulang = memperbarui, bukan
  // menambah baris arsip baru).
  console.log("\n=== 6f. Lanjutkan pengisian: satu nama, satu berkas ===");

  // Panel harus tampil untuk KEDUA kategori. Dulu panel alur disembunyikan
  // total pada kategori Sengketa, sehingga blangko PSPP hanya bisa diisi
  // satu per satu tanpa jalan pintas.
  const panelSengketa = await page.evaluate(async () => {
    window.openLaporanCategory("sengketa");
    window.openSpecificForm("PSPP1");
    await new Promise((r) => setTimeout(r, 500));

    const panel = document.getElementById("nextFormStepPanel");
    const select = document.getElementById("continueFormSelect");
    const tools = document.getElementById("pelanggaranFlowTools");

    return {
      panelTampil: !!panel && !panel.classList.contains("hidden"),
      opsiJumlah: select ? select.options.length : 0,
      toolsTersembunyi: !!tools && tools.classList.contains("hidden"),
      btnFinishTampil: !document
        .getElementById("btnFinishFormFlow")
        ?.classList.contains("hidden"),
      judul: panel?.querySelector("h3")?.textContent?.trim() || "",
    };
  });
  cek(panelSengketa.panelTampil, "panel lanjutan tampil juga di kategori Sengketa");
  cek(
    panelSengketa.opsiJumlah >= 20,
    `dropdown memuat semua blangko sengketa (${panelSengketa.opsiJumlah} opsi)`,
  );
  cek(panelSengketa.toolsTersembunyi, "alat alur B.1-B.4 disembunyikan untuk Sengketa");
  cek(panelSengketa.btnFinishTampil, 'tombol "Selesai & Buka Cetak" tersedia di Sengketa');
  cek(
    panelSengketa.judul.includes("Satu Nama"),
    `judul panel: "${panelSengketa.judul}"`,
  );

  // Alur berurutan Penanganan Pelanggaran harus tetap utuh.
  const panelPelanggaran = await page.evaluate(async () => {
    window.openLaporanCategory("pelanggaran");
    window.openSpecificForm("B1");
    await new Promise((r) => setTimeout(r, 400));
    return {
      toolsTampil: !document
        .getElementById("pelanggaranFlowTools")
        ?.classList.contains("hidden"),
      btnNextTampil: !document
        .getElementById("btnNextFormStep")
        ?.classList.contains("hidden"),
      badge: document.getElementById("nextFormStepBadge")?.textContent?.trim() || "",
    };
  });
  cek(panelPelanggaran.toolsTampil, "alat alur B.1-B.4 tampil untuk Pelanggaran");
  cek(panelPelanggaran.btnNextTampil, "tombol lanjut berurutan tampil untuk Pelanggaran");
  cek(panelPelanggaran.badge.includes("Langkah 1"), `badge langkah: "${panelPelanggaran.badge}"`);

  // Melompat langsung ke blangko yang jauh dari urutan (PSPP 1 -> PSPP 17)
  const lompatBebas = await page.evaluate(async () => {
    const set = (id, v) => {
      const el = document.getElementById(id);
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    window.openLaporanCategory("sengketa");
    window.openSpecificForm("PSPP1");
    set("wadah_pelapor", "Uji Lanjut Bebas");
    set("wadah_nomor", "900/PS.REG/UJI/XI/2026");
    await new Promise((r) => setTimeout(r, 300));

    document.getElementById("continueFormSelect").value = "PSPP17";
    window.lanjutkanKeFormulirTerpilih();
    await new Promise((r) => setTimeout(r, 1200));

    return {
      model: window.appState.activeFormModel,
      pelapor: document.getElementById("wadah_pelapor")?.value || "",
      nomor: document.getElementById("wadah_nomor")?.value || "",
      judul: document.getElementById("activeFormHeaderTitle")?.textContent?.trim() || "",
    };
  });
  cek(lompatBebas.model === "PSPP17", `pindah langsung ke PSPP17 (${lompatBebas.model})`);
  cek(lompatBebas.pelapor === "Uji Lanjut Bebas", `nama ikut terbawa: "${lompatBebas.pelapor}"`);
  cek(lompatBebas.nomor === "900/PS.REG/UJI/XI/2026", `nomor ikut terbawa: "${lompatBebas.nomor}"`);
  cek(lompatBebas.judul.includes("PSPP 17"), `judul lembar berganti: "${lompatBebas.judul}"`);

  // Inti perbaikan: simpan ulang formulir yang sama harus MEMPERBARUI
  // berkas, bukan membuat baris arsip baru untuk nama yang sama.
  const satuBerkas = await page.evaluate(async () => {
    const nama = "Uji Satu Berkas Lanjut";
    const set = (id, v) => {
      const el = document.getElementById(id);
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };

    window.openLaporanCategory("sengketa");
    window.openSpecificForm("PSPP1");
    set("wadah_pelapor", nama);
    set("wadah_nomor", "901/PS.REG/UJI/XI/2026");
    await new Promise((r) => setTimeout(r, 300));

    const r1 = await window.saveDirectWorkspaceSheetToArchive({ silent: true });
    await new Promise((r) => setTimeout(r, 900));
    const r2 = await window.saveDirectWorkspaceSheetToArchive({ silent: true });
    await new Promise((r) => setTimeout(r, 900));

    const berkasPSPP1 = window.appState.archives.filter(
      (x) => x.pelapor === nama && x.model === "PSPP1",
    );

    // Lanjut ke blangko lain untuk nama yang sama
    document.getElementById("continueFormSelect").value = "PSPP3";
    window.lanjutkanKeFormulirTerpilih();
    await new Promise((r) => setTimeout(r, 1200));
    await window.saveDirectWorkspaceSheetToArchive({ silent: true });
    await new Promise((r) => setTimeout(r, 900));

    const milikNama = window.appState.archives.filter((x) => x.pelapor === nama);

    return {
      idSama: !!r1?.id && r1.id === r2?.id,
      jumlahPSPP1: berkasPSPP1.length,
      total: milikNama.length,
      modelUnik: [...new Set(milikNama.map((x) => x.model))],
    };
  });
  cek(satuBerkas.idSama, "simpan ulang memakai berkas yang sama (tidak membuat id baru)");
  cek(satuBerkas.jumlahPSPP1 === 1, `hanya 1 berkas PSPP1 untuk nama itu (${satuBerkas.jumlahPSPP1})`);
  cek(satuBerkas.total === 2, `2 formulir berbeda = 2 berkas (${satuBerkas.total})`);
  cek(
    satuBerkas.modelUnik.includes("PSPP1") && satuBerkas.modelUnik.includes("PSPP3"),
    `formulir tersimpan: ${satuBerkas.modelUnik.join(", ")}`,
  );

  // Daftar arsip harus menampilkan SATU baris per nama.
  const satuBaris = await page.evaluate(async () => {
    const nama = "Uji Satu Berkas Lanjut";
    window.switchMenu("arsip");
    window.openArchiveTab("sengketa");
    await new Promise((r) => setTimeout(r, 500));

    const input = document.getElementById("archiveSearchInput");
    if (input) input.value = nama;
    window.renderArchiveTables();
    await new Promise((r) => setTimeout(r, 400));

    const grup = window
      .groupArchivesByPerson(window.appState.archives.filter((a) => a.category === "sengketa"))
      .find((g) => g.nama === nama);

    return {
      adaGrup: !!grup,
      jumlahItem: grup ? grup.items.length : 0,
      baris: document.querySelectorAll("#archiveTableBody tr[data-person-key]").length,
    };
  });
  cek(satuBaris.adaGrup, "nama uji terdaftar sebagai satu grup arsip");
  cek(satuBaris.jumlahItem === 2, `grup berisi 2 formulir (${satuBaris.jumlahItem})`);
  cek(satuBaris.baris === 1, `tabel arsip menampilkan 1 baris per nama (${satuBaris.baris})`);

  // Penanganan Pelanggaran: lompat bebas & simpan ulang tidak menduplikasi.
  const pelanggaranSatuBerkas = await page.evaluate(async () => {
    const nama = "Uji Pelanggaran Lanjut";
    const set = (id, v) => {
      const el = document.getElementById(id);
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };

    window.openLaporanCategory("pelanggaran");
    window.openSpecificForm("B1");
    set("wadah_pelapor", nama);
    set("wadah_nomor", "902/LP/PL/UJI/XI/2026");
    await new Promise((r) => setTimeout(r, 300));

    const r1 = await window.saveDirectWorkspaceSheetToArchive({ silent: true });
    await new Promise((r) => setTimeout(r, 900));
    const r2 = await window.saveDirectWorkspaceSheetToArchive({ silent: true });
    await new Promise((r) => setTimeout(r, 900));

    const berkasB1 = window.appState.archives.filter(
      (x) => x.pelapor === nama && x.model === "B1",
    );

    // Lompati B.3 & B.3.1: pilih langsung B.4
    document.getElementById("continueFormSelect").value = "B4";
    window.lanjutkanKeFormulirTerpilih();
    await new Promise((r) => setTimeout(r, 1200));
    const modelSetelahLompat = window.appState.activeFormModel;
    const pelaporTerbawa = document.getElementById("wadah_pelapor")?.value || "";

    await window.saveDirectWorkspaceSheetToArchive({ silent: true });
    await new Promise((r) => setTimeout(r, 900));

    const semua = window.appState.archives.filter((x) => x.pelapor === nama);

    return {
      idSama: !!r1?.id && r1.id === r2?.id,
      jumlahB1: berkasB1.length,
      modelSetelahLompat,
      pelaporTerbawa,
      total: semua.length,
      modelUnik: [...new Set(semua.map((x) => x.model))],
    };
  });
  cek(pelanggaranSatuBerkas.idSama, "B.1 disimpan ulang memakai berkas yang sama");
  cek(
    pelanggaranSatuBerkas.jumlahB1 === 1,
    `hanya 1 berkas B.1 untuk nama itu (${pelanggaranSatuBerkas.jumlahB1})`,
  );
  cek(
    pelanggaranSatuBerkas.modelSetelahLompat === "B4",
    `bisa langsung melompat ke B.4 (${pelanggaranSatuBerkas.modelSetelahLompat})`,
  );
  cek(
    pelanggaranSatuBerkas.pelaporTerbawa === "Uji Pelanggaran Lanjut",
    `nama ikut terbawa ke B.4: "${pelanggaranSatuBerkas.pelaporTerbawa}"`,
  );
  cek(pelanggaranSatuBerkas.total === 2, `total 2 berkas untuk 1 nama (${pelanggaranSatuBerkas.total})`);

  // Bersihkan berkas uji 6f
  await page.evaluate(async () => {
    const daftar = ["Uji Lanjut Bebas", "Uji Satu Berkas Lanjut", "Uji Pelanggaran Lanjut"];
    const hapus = window.appState.archives.filter((x) => daftar.includes(x.pelapor));
    for (const rec of hapus) {
      try {
        await window.deleteArchiveRecord(rec.id);
      } catch {
        /* abaikan */
      }
    }
  });
  await jeda(600);

  /* -------------------------------------------------------------- 6g */
  // Tidak boleh ada GARIS BAWAH TEKS di lembar formulir mana pun.
  // Dulu judul ("SIMULASI"/"FORMULIR LAPORAN", "TANDA BUKTI ...",
  // "SURAT KUASA KHUSUS"), nama penanda tangan, dan judul lampiran bukti
  // memakai text-decoration/border-bottom sehingga tampak berantakan.
  // Yang TETAP dipertahankan: garis tabel blangko resmi dan kotak
  // (kotak model formulir, lingkaran CAP, kotak meterai).
  console.log("\n=== 6g. Lembar formulir tanpa garis bawah teks ===");

  // Kumpulkan semua garis bawah teks pada satu lembar. Elemen di dalam
  // <table> dilewati karena itu garis tabel resmi blangko.
  const kumpulkanGarisBawah = async (kode) =>
    page.evaluate(async (k) => {
      const kat = window.getCategoryForModel(k);
      window.openLaporanCategory(kat);
      window.openSpecificForm(k);
      await new Promise((r) => setTimeout(r, 800));

      const c = document.getElementById("directDocumentWorkspaceContainer");
      const daftar = [];
      c.querySelectorAll("*").forEach((el) => {
        if (el.closest("table")) return; // garis tabel resmi
        if (el.classList.contains("f4-sheet") || el.classList.contains("f4-sheet-badge")) return;
        const cs = getComputedStyle(el);
        const deko = cs.textDecorationLine || "";
        const bawah = parseFloat(cs.borderBottomWidth) || 0;
        const gaya = cs.borderBottomStyle;
        if (!(deko.includes("underline") || (bawah > 0 && gaya !== "none"))) return;
        // Kotak penuh (model formulir / CAP / meterai) bukan garis bawah teks.
        const kiri = parseFloat(cs.borderLeftWidth) || 0;
        const atas = parseFloat(cs.borderTopWidth) || 0;
        const kanan = parseFloat(cs.borderRightWidth) || 0;
        if (kiri > 0 || atas > 0 || kanan > 0) return;
        const teks = (el.innerText || "").replace(/\u200B/g, "").replace(/\s+/g, " ").trim();
        if (!teks) return;
        daftar.push(teks.slice(0, 40));
      });
      return daftar;
    }, kode);

  const b1Garis = await kumpulkanGarisBawah("B1");
  cek(b1Garis.length === 0, `B.1 tanpa garis bawah teks (${b1Garis.join(" | ") || "0"})`);

  // Judul B.1 tetap ada, rata tengah, dan ukurannya tidak berubah.
  const judulB1 = await page.evaluate(() => {
    const c = document.getElementById("directDocumentWorkspaceContainer");
    const baris = Array.from(c.querySelectorAll(".b1-title > div")).slice(0, 2);
    const pertama = baris[0] ? getComputedStyle(baris[0]) : null;
    return {
      jumlah: baris.length,
      teks: baris.map((el) => el.textContent.trim()),
      kelasLama: c.innerHTML.includes("b1-underline"),
      rata: c.querySelector(".b1-title")
        ? getComputedStyle(c.querySelector(".b1-title")).textAlign
        : "",
      ukuran: pertama ? pertama.fontSize : "",
    };
  });
  cek(judulB1.jumlah === 2, `dua baris judul B.1 ada (${judulB1.teks.join(" / ")})`);
  cek(!judulB1.kelasLama, "kelas b1-underline tidak dipakai lagi");
  cek(judulB1.rata === "center", `judul B.1 tetap rata tengah (${judulB1.rata})`);
  cek(judulB1.ukuran === "16px", `ukuran huruf judul tetap 12pt (${judulB1.ukuran})`);

  const b3Garis = await kumpulkanGarisBawah("B3");
  cek(b3Garis.length === 0, `B.3 tanpa garis bawah teks (${b3Garis.join(" | ") || "0"})`);
  const b31Garis = await kumpulkanGarisBawah("B3_1");
  cek(b31Garis.length === 0, `B.3.1 tanpa garis bawah teks (${b31Garis.join(" | ") || "0"})`);
  const b4Garis = await kumpulkanGarisBawah("B4");
  cek(b4Garis.length === 0, `B.4 tanpa garis bawah teks (${b4Garis.join(" | ") || "0"})`);

  // Judul B.3 tetap ada dan tebal (hanya garis bawahnya yang hilang).
  const judulB3 = await page.evaluate(async () => {
    window.openLaporanCategory("pelanggaran");
    window.openSpecificForm("B3");
    await new Promise((r) => setTimeout(r, 800));
    const c = document.getElementById("directDocumentWorkspaceContainer");
    const el = Array.from(c.querySelectorAll("div")).find(
      (d) => d.textContent.replace(/\s+/g, " ").trim() === "TANDA BUKTI PENYAMPAIAN LAPORAN",
    );
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { teks: el.textContent.trim(), tebal: cs.fontWeight, deko: cs.textDecorationLine };
  });
  cek(!!judulB3, "judul B.3 masih tampil");
  cek(judulB3 && Number(judulB3.tebal) >= 700, `judul B.3 tetap tebal (${judulB3?.tebal})`);
  cek(judulB3 && !judulB3.deko.includes("underline"), "judul B.3 tanpa garis bawah");

  // PSPP2: judul "SURAT KUASA KHUSUS" dulu bergaris (border-bottom).
  const p2 = await page.evaluate(async () => {
    window.openLaporanCategory("sengketa");
    window.openSpecificForm("PSPP2");
    await new Promise((r) => setTimeout(r, 800));
    const c = document.getElementById("directDocumentWorkspaceContainer");
    const el = c.querySelector(".title-underline");
    if (!el) return null;
    const cs = getComputedStyle(el);
    return {
      teks: el.textContent.trim(),
      borderBawah: parseFloat(cs.borderBottomWidth) || 0,
      deko: cs.textDecorationLine,
    };
  });
  cek(!!p2, "judul PSPP2 masih tampil");
  cek(p2 && p2.borderBawah === 0, `judul PSPP2 tanpa garis bawah (${p2?.borderBawah}px)`);
  cek(p2 && !p2.deko.includes("underline"), "judul PSPP2 tanpa text-decoration");

  // Garis tabel blangko resmi HARUS tetap ada (tidak boleh ikut hilang).
  const garisTabel = await page.evaluate(async () => {
    const hasil = {};
    for (const kode of ["PSPP3", "PSPP21", "PSPP27"]) {
      window.openLaporanCategory(window.getCategoryForModel(kode));
      window.openSpecificForm(kode);
      await new Promise((r) => setTimeout(r, 800));
      const c = document.getElementById("directDocumentWorkspaceContainer");
      hasil[kode] = Array.from(c.querySelectorAll("td, th")).filter((el) => {
        const cs = getComputedStyle(el);
        return (parseFloat(cs.borderBottomWidth) || 0) > 0;
      }).length;
    }
    return hasil;
  });
  cek(garisTabel.PSPP3 > 0, `garis tabel PSPP3 tetap ada (${garisTabel.PSPP3} sel)`);
  cek(garisTabel.PSPP21 > 0, `garis tabel PSPP21 tetap ada (${garisTabel.PSPP21} sel)`);
  cek(garisTabel.PSPP27 > 0, `garis tabel PSPP27 tetap ada (${garisTabel.PSPP27} sel)`);

  // Titik-titik isian kosong tidak boleh ikut hilang.
  const titikB1 = await page.evaluate(async () => {
    window.openLaporanCategory("pelanggaran");
    window.openSpecificForm("B1");
    await new Promise((r) => setTimeout(r, 800));
    const el = document.querySelector('#directDocumentWorkspaceContainer [data-field="pelapor_ttl"]');
    return el ? getComputedStyle(el, "::before").content : "";
  });
  cek(titikB1.includes("....."), "titik-titik isian kosong B.1 masih tampil");

  /* -------------------------------------------------------------- 6h */
  // SEMUA kop lembar memakai SATU berkas logo resmi yang sama.
  // Dulu B.1 / B.3 / B.3.1 memakai SVG tiruan yang digambar tangan dan
  // B.4 tidak punya logo sama sekali, sehingga kop tiap lembar berbeda.
  // Sekarang keempatnya memakai /sentra/logo-bawaslu.png (628x147) dengan
  // lebar 41 mm, dan kop blangko PSPP memakai gambar resmi yang sama.
  console.log("\n=== 6h. Logo kop seragam di semua lembar ===");

  const LOGO_KOP = "/sentra/logo-bawaslu.png";
  const kopLembar = await page.evaluate(async (src) => {
    const hasil = {};
    for (const kode of ["B1", "B3", "B3_1", "B4"]) {
      window.openLaporanCategory(window.getCategoryForModel(kode));
      window.openSpecificForm(kode);
      await new Promise((r) => setTimeout(r, 900));
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const lembar = c.querySelector(".f4-sheet");
      if (!lembar) {
        hasil[kode] = null;
        continue;
      }
      const img = lembar.querySelector(`img[src="${src}"]`);
      const lain = Array.from(lembar.querySelectorAll("img")).filter(
        (im) => !(im.getAttribute("src") || "").includes("logo-bawaslu.png"),
      );
      hasil[kode] = {
        ada: !!img,
        natural: img ? img.naturalWidth + "x" + img.naturalHeight : "",
        // Gambar harus benar-benar termuat & ter-decode, bukan sekadar
        // elemen <img> yang src-nya benar: html2canvas tidak akan
        // menggambar gambar yang belum selesai dimuat.
        termuat: img ? img.complete && img.naturalWidth > 0 : false,
        lebar: img ? Math.round(img.getBoundingClientRect().width * 100) / 100 : 0,
        // SVG lambang tiruan lama tidak boleh tersisa di kop.
        sisaSvg: lembar.querySelectorAll("svg").length,
        gambarLain: lain.length,
      };
    }
    return hasil;
  }, LOGO_KOP);

  for (const kode of ["B1", "B3", "B3_1", "B4"]) {
    const d = kopLembar[kode];
    cek(!!d, `${kode}: lembar formulir terbuka`);
    if (!d) continue;
    cek(d.ada, `${kode}: kop memakai ${LOGO_KOP}`);
    cek(d.termuat, `${kode}: gambar logo benar-benar termuat (${d.natural})`);
    cek(d.natural === "628x147", `${kode}: resolusi logo resmi 628x147 (${d.natural})`);
    cek(d.sisaSvg === 0, `${kode}: tidak ada SVG lambang tiruan (${d.sisaSvg})`);
    cek(d.gambarLain === 0, `${kode}: tidak ada gambar lain di kop (${d.gambarLain})`);
  }

  const lebarKop = ["B1", "B3", "B3_1", "B4"]
    .map((k) => kopLembar[k]?.lebar)
    .filter((w) => typeof w === "number" && w > 0);
  cek(lebarKop.length === 4, `keempat kop terukur (${lebarKop.join(", ")} px)`);
  cek(
    new Set(lebarKop).size === 1,
    `lebar kop keempat lembar identik (${lebarKop.join(", ")} px)`,
  );
  // 41 mm pada 96 dpi = 154,95 px. Toleransi kecil untuk pembulatan.
  cek(
    lebarKop.length === 4 && Math.abs(lebarKop[0] - 154.95) < 1,
    `lebar kop 41 mm (${lebarKop[0]} px)`,
  );

  // Kop blangko PSPP memakai GAMBAR RESMI yang sama (tertanam sebagai PNG
  // di template, bukan lagi tiruan SVG). Gambar di template lebih lebar
  // 2 px dari versi potong karena margin transparan belum dipangkas.
  const kopPspp = await page.evaluate(async () => {
    const hasil = {};
    for (const kode of ["PSPP3", "PSPP6", "PSPP24"]) {
      window.openLaporanCategory(window.getCategoryForModel(kode));
      window.openSpecificForm(kode);
      await new Promise((r) => setTimeout(r, 900));
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const img = c.querySelector(".kop img, .logo-container img");
      hasil[kode] = img
        ? {
            raster: (img.getAttribute("src") || "").startsWith("data:image/png"),
            // Simpan sidik data-URI supaya bisa dipastikan ketiga blangko
            // memakai GAMBAR YANG PERSIS SAMA, bukan tiga logo berbeda.
            sidik: (img.getAttribute("src") || "").length + ":" + (img.getAttribute("src") || "").slice(-24),
            natural: img.naturalWidth + "x" + img.naturalHeight,
            termuat: img.complete && img.naturalWidth > 0,
            lebar: Math.round(img.getBoundingClientRect().width),
            svgKop: c.querySelectorAll(".kop svg, .logo-container svg").length,
          }
        : null;
    }
    return hasil;
  });

  for (const kode of ["PSPP3", "PSPP6", "PSPP24"]) {
    const d = kopPspp[kode];
    cek(!!d, `${kode}: kop berlogo`);
    if (!d) continue;
    cek(d.raster, `${kode}: kop memakai gambar PNG resmi`);
    cek(d.termuat, `${kode}: logo kop PSPP termuat (${d.natural})`);
    cek(d.natural === "632x151", `${kode}: logo resmi 632x151 (${d.natural})`);
    cek(d.svgKop === 0, `${kode}: tidak ada SVG di kop (${d.svgKop})`);
    cek(d.lebar > 100, `${kode}: logo kop PSPP tampil (${d.lebar} px)`);
  }

  // Ketiga blangko PSPP memakai GAMBAR LOGO YANG PERSIS SAMA.
  const sidikKop = ["PSPP3", "PSPP6", "PSPP24"].map((k) => kopPspp[k]?.sidik).filter(Boolean);
  cek(
    sidikKop.length === 3 && new Set(sidikKop).size === 1,
    `logo kop PSPP3/6/24 identik (${sidikKop.length} terukur)`,
  );

  // Ikon kecil antarmuka (login, kartu login, sidebar) memakai lambang
  // Bawaslu versi lambang penuh (skala/timbangan + balon percakapan).
  // Lambang ini HANYA untuk antarmuka website — kop lembar formulir tetap
  // memakai logo Bawaslu Kota Pasuruan (logo-bawaslu.png).
  const ikonUi = await page.evaluate(() => {
    const src = "/sentra/logo-bawaslu-lambang.png";
    const semua = Array.from(document.querySelectorAll(`img[src="${src}"]`));
    return {
      jumlah: semua.length,
      termuat: semua.every((im) => im.complete && im.naturalWidth > 0),
      ukuran: semua.map((im) => im.naturalWidth + "x" + im.naturalHeight),
      rasio: semua.map((im) => (im.naturalWidth / im.naturalHeight).toFixed(3)),
      tampil: semua.filter((im) => im.getBoundingClientRect().width > 0).length,
      // Ikon di halaman login berukuran 0 saat login disembunyikan
      // (aplikasi sedang di dashboard), jadi yang diperiksa hanya
      // ikon yang memang sedang terlihat.
      terlihatRusak: semua.filter(
        (im) => im.offsetParent !== null && im.getBoundingClientRect().width < 8,
      ).length,
      // Lambang baru berbentuk hampir bujur sangkar (482x512). Logo kop
      // berbentuk memanjang (628x147), jadi rasio ini membedakan keduanya.
      sisaSvg: document.querySelectorAll("#loginScreen svg, aside svg").length,
    };
  });
  cek(ikonUi.jumlah >= 3, `ikon UI memakai lambang resmi (${ikonUi.jumlah} tempat)`);
  cek(ikonUi.termuat, "semua ikon lambang berhasil dimuat");
  cek(ikonUi.tampil >= 1, `ikon lambang yang tampil terukur (${ikonUi.tampil} dari ${ikonUi.jumlah})`);
  cek(ikonUi.terlihatRusak === 0, `tidak ada ikon lambang berukuran nol (${ikonUi.terlihatRusak})`);
  cek(
    new Set(ikonUi.ukuran).size === 1,
    `semua ikon memakai berkas yang sama (${ikonUi.ukuran[0]})`,
  );
  cek(
    ikonUi.rasio.every((r) => Math.abs(Number(r) - 0.941) < 0.02),
    `lambang UI berasio 482x512 (${ikonUi.rasio[0]})`,
  );

  // Lambang UI tidak boleh bocor ke kop lembar formulir: kop tetap
  // memakai logo Bawaslu Kota Pasuruan yang memanjang.
  const bocorKeKop = await page.evaluate(async () => {
    const hasil = {};
    for (const kode of ["B1", "B4"]) {
      window.openLaporanCategory(window.getCategoryForModel(kode));
      window.openSpecificForm(kode);
      await new Promise((r) => setTimeout(r, 900));
      const c = document.getElementById("directDocumentWorkspaceContainer");
      const lembar = c.querySelector(".f4-sheet");
      hasil[kode] = {
        lambang: lembar.querySelectorAll('img[src*="logo-bawaslu-lambang"]').length,
        kop: lembar.querySelectorAll('img[src="/sentra/logo-bawaslu.png"]').length,
      };
    }
    return hasil;
  });
  for (const kode of ["B1", "B4"]) {
    cek(
      bocorKeKop[kode].lambang === 0,
      `${kode}: lambang UI tidak dipakai di kop lembar (${bocorKeKop[kode].lambang})`,
    );
    cek(
      bocorKeKop[kode].kop === 1,
      `${kode}: kop lembar tetap logo Bawaslu Kota Pasuruan (${bocorKeKop[kode].kop})`,
    );
  }

  /* -------------------------------------------------------------- 6i */
  // TEMPAT STEMPEL pada lembar formulir.
  //
  // Dua hal yang dijaga di sini:
  //  1. Tulisan "CAP" sudah TIDAK ADA lagi di lembar mana pun. Yang
  //     tersisa hanya bentuk kosong (lingkaran / kotak) sebagai panduan,
  //     karena petugas menempelkan stempel fisik.
  //  2. Pilihan stempel di menu Cetak Laporan benar-benar mengubah lembar
  //     yang dicetak — dulu pilihan ini sama sekali tidak berpengaruh
  //     karena `generateOfficialDocumentHTML` mengembalikan snapshot
  //     arsip lebih awal sehingga `stampMode` tidak pernah dibaca.
  console.log("\n=== 6i. Stempel: tanpa tulisan CAP & pilihan stempel diterapkan ===");

  // (a) Tidak ada teks "CAP" pada lembar yang dibuat sekarang.
  const tanpaTeksCap = await page.evaluate(async () => {
    const hasil = {};
    for (const kode of ["B1", "B3", "B3_1", "B4"]) {
      window.openLaporanCategory(window.getCategoryForModel(kode));
      window.openSpecificForm(kode);
      await new Promise((r) => setTimeout(r, 900));
      const c = document.getElementById("directDocumentWorkspaceContainer");
      // B.1 punya dua halaman; tempat stempel ada di halaman terakhir,
      // jadi seluruh wadah yang diperiksa (bukan hanya .f4-sheet pertama).
      const teks = (c.innerText || "").replace(/\u200B/g, "");
      hasil[kode] = {
        // Teks persis "CAP" berdiri sendiri sebagai satu kata.
        adaKataCap: /(^|[^A-Za-z])CAP([^A-Za-z]|$)/.test(teks),
        // Penanda tempat stempel harus tetap ada sebagai panduan kosong.
        slot: c.querySelectorAll("[data-stamp-slot]").length,
        // Kotak meterai: div berteks "Materai 10.000" (B.4).
        kotakMeterai: Array.from(c.querySelectorAll("div")).filter((d) =>
          /^Materai\s*10\.000$/.test((d.textContent || "").trim()),
        ).length,
        slotTerisi: c.querySelectorAll(".stamp-terisi").length,
        htmlCap: /(^|>)CAP</.test(c.innerHTML || ""),
      };
    }
    return hasil;
  });
  for (const kode of ["B1", "B3", "B3_1", "B4"]) {
    const d = tanpaTeksCap[kode];
    cek(!d.adaKataCap, `${kode}: tidak ada tulisan "CAP" pada lembar`);
    cek(!d.htmlCap, `${kode}: tidak ada elemen berisi teks "CAP"`);
    cek(d.slotTerisi === 0, `${kode}: lembar baru tidak membawa stempel (${d.slotTerisi})`);
    if (kode === "B4") {
      // B.4 ditandatangani pelapor di atas meterai, bukan stempel dinas,
      // sehingga tidak punya tempat stempel — kotak meterainya yang tetap.
      cek(d.kotakMeterai === 1, `B4: kotak meterai tetap ada (${d.kotakMeterai})`);
    } else {
      cek(d.slot >= 1, `${kode}: penanda tempat stempel tetap ada (${d.slot})`);
    }
  }

  // (b) Empat pilihan stempel menghasilkan lembar yang BERBEDA.
  const modeStempel = await page.evaluate(() => {
    const sebelum = window.appState.stampMode;
    const potret = (mode) => {
      window.appState.stampMode = mode;
      const html = window.generateOfficialPrintHTML("B1", {
        nomor: "001/STEMPEL/TES/XI/2026",
        pelapor_nama: "Uji Stempel",
        tanggal: "1 Desember 2026",
      });
      const wadah = document.createElement("div");
      wadah.innerHTML = html;
      return {
        panjang: html.length,
        terisi: wadah.querySelectorAll(".stamp-terisi").length,
        disembunyikan: wadah.querySelectorAll(".stamp-disembunyikan").length,
        svg: wadah.querySelectorAll('[data-stamp-slot] svg, .b1-cap-circle svg').length,
        teksCap: /(^|>)CAP</.test(html),
      };
    };
    const hasil = {
      box: potret("box"),
      official: potret("official"),
      none: potret("none"),
    };
    window.appState.stampMode = sebelum;
    return hasil;
  });

  cek(
    modeStempel.box.terisi === 0 && modeStempel.box.svg === 0,
    `mode "kosong": area stempel dibiarkan kosong (${modeStempel.box.terisi} terisi)`,
  );
  cek(
    modeStempel.official.terisi === 1 && modeStempel.official.svg === 1,
    `mode "stempel Bawaslu": gambar stempel terpasang (${modeStempel.official.terisi} slot, ${modeStempel.official.svg} svg)`,
  );
  cek(
    modeStempel.official.panjang !== modeStempel.box.panjang,
    `lembar mode stempel berbeda dari mode kosong (${modeStempel.official.panjang} vs ${modeStempel.box.panjang} char)`,
  );
  cek(
    modeStempel.none.disembunyikan === 1 && modeStempel.none.svg === 0,
    `mode "tanpa area stempel": slot disembunyikan (${modeStempel.none.disembunyikan})`,
  );
  cek(
    !modeStempel.box.teksCap && !modeStempel.official.teksCap && !modeStempel.none.teksCap,
    "ketiga mode bebas dari tulisan CAP",
  );

  // (c) Mode "custom" memakai gambar hasil unggahan petugas.
  const modeCustom = await page.evaluate(() => {
    const modeAsli = window.appState.stampMode;
    const gambarAsli = window.appState.customStampDataUrl;
    // PNG 1x1 transparan — cukup untuk membuktikan <img> dipakai.
    window.appState.customStampDataUrl =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    window.appState.stampMode = "custom";
    const html = window.generateOfficialPrintHTML("B1", {
      nomor: "002/STEMPEL/TES/XI/2026",
      pelapor_nama: "Uji Stempel Custom",
      tanggal: "1 Desember 2026",
    });
    const wadah = document.createElement("div");
    wadah.innerHTML = html;
    const hasil = {
      img: wadah.querySelectorAll('[data-stamp-slot] img[alt="Stempel"]').length,
      terisi: wadah.querySelectorAll(".stamp-terisi").length,
    };
    window.appState.stampMode = modeAsli;
    window.appState.customStampDataUrl = gambarAsli;
    return hasil;
  });
  cek(
    modeCustom.img === 1 && modeCustom.terisi === 1,
    `mode "unggah scan": gambar stempel sendiri dipakai (${modeCustom.img} img)`,
  );

  // (d) Arsip LAMA (snapshot sebelum penanda ada) tetap bisa distempel.
  const arsipLama = await page.evaluate(() => {
    const modeAsli = window.appState.stampMode;
    // Tiruan snapshot lama: B.1 dengan lingkaran "CAP", B.3 dengan spacer
    // 48px kosong di atas nama penerima.
    const lamaB1 = `<div class="f4-sheet"><div class="b1-sig-left">
        <div class="b1-cap-circle">CAP</div>
        <div class="b1-dot-field" data-field="penerima">Nama</div>
      </div></div>`;
    const lamaB3 = `<div class="f4-sheet"><table><tr><td>
        <div style="height:48px;"></div>
        <div data-field="penerima" style="font-weight:bold;">Nama</div>
        <div>Penerima Laporan</div>
      </td></tr></table></div>`;

    window.appState.stampMode = "official";
    const b1 = window.terapkanStempelPadaHTML(lamaB1);
    const b3 = window.terapkanStempelPadaHTML(lamaB3);
    const w1 = document.createElement("div");
    w1.innerHTML = b1;
    const w3 = document.createElement("div");
    w3.innerHTML = b3;

    // Snapshot yang disimpan kembali harus bersih dari stempel.
    const bersih1 = window.lepaskanStempelDariHTML(b1);
    const wb = document.createElement("div");
    wb.innerHTML = bersih1;

    window.appState.stampMode = modeAsli;
    return {
      b1TeksCap: /(^|>)CAP</.test(b1),
      b1Terisi: w1.querySelectorAll(".stamp-terisi").length,
      b1Svg: w1.querySelectorAll("svg").length,
      b3Terisi: w3.querySelectorAll(".stamp-terisi").length,
      b3Svg: w3.querySelectorAll("svg").length,
      bersihTerisi: wb.querySelectorAll(".stamp-terisi").length,
      bersihSvg: wb.querySelectorAll("svg").length,
    };
  });
  cek(!arsipLama.b1TeksCap, "arsip lama B.1: tulisan CAP dibersihkan saat dicetak");
  cek(arsipLama.b1Terisi === 1 && arsipLama.b1Svg === 1, "arsip lama B.1: stempel terpasang");
  cek(arsipLama.b3Terisi === 1 && arsipLama.b3Svg === 1, "arsip lama B.3: stempel terpasang");
  cek(
    arsipLama.bersihTerisi === 0 && arsipLama.bersihSvg === 0,
    `snapshot arsip tetap bersih dari stempel (${arsipLama.bersihTerisi} terisi)`,
  );

  // (d2) Arsip lama masih membawa `text-decoration:underline` inline pada
  // nama penanda tangan; gaya inline tidak bisa dikalahkan CSS sehingga
  // harus dibuang saat mencetak.
  const garisBawahLama = await page.evaluate(() => {
    const lama = `<div class="f4-sheet"><div data-field="penerima"
        style="font-weight:bold; text-decoration:underline;">Nama</div>
      <div style="text-decoration: underline; font-size:11pt;">Judul</div></div>`;
    const hasil = window.generateOfficialPrintHTML("B1", { directSheetHTML: lama });
    const wadah = document.createElement("div");
    wadah.innerHTML = hasil;
    return {
      adaUnderline: /text-decoration\s*:\s*underline/i.test(hasil),
      teksUtuh: /Nama/.test(hasil) && /Judul/.test(hasil),
      tebalUtuh: /font-weight:bold/.test(hasil),
    };
  });
  cek(!garisBawahLama.adaUnderline, "arsip lama: garis bawah teks dibuang saat mencetak");
  cek(garisBawahLama.teksUtuh, "arsip lama: teks isian tetap utuh");
  cek(garisBawahLama.tebalUtuh, "arsip lama: gaya lain (tebal) tidak ikut terhapus");

  // (e) Menu Cetak Laporan: dropdown tersedia & pilihan tersimpan.
  const cetakStempel = await page.evaluate(async () => {
    const modeAsli = window.appState.stampMode;
    const sel = document.getElementById("printStampModeSelector");
    const opsi = sel ? Array.from(sel.options).map((o) => o.value) : [];
    const label = sel ? Array.from(sel.options).map((o) => o.textContent.trim()) : [];

    window.openPrintCategory("pelanggaran");
    // Uji 6h terakhir membuka B.4 (tanpa tempat stempel), jadi pilih B.1
    // secara eksplisit agar yang diperiksa benar-benar lembar berstempel.
    window.setPrintModelTab("B1");
    await new Promise((r) => setTimeout(r, 700));

    window.handleStampModeChange("official");
    await new Promise((r) => setTimeout(r, 700));
    const kanvas = document.getElementById("a4DocumentCanvas");
    const setelahOfficial = {
      nilaiDropdown: sel ? sel.value : "",
      model: window.appState.activePrintModel,
      terisi: kanvas.querySelectorAll(".stamp-terisi").length,
      svg: kanvas.querySelectorAll("svg").length,
    };

    window.handleStampModeChange("box");
    await new Promise((r) => setTimeout(r, 700));
    const setelahKosong = {
      nilaiDropdown: sel ? sel.value : "",
      terisi: kanvas.querySelectorAll(".stamp-terisi").length,
    };

    // Kembalikan pilihan semula supaya pengaturan petugas tidak berubah.
    window.handleStampModeChange(modeAsli);
    await new Promise((r) => setTimeout(r, 500));

    return { opsi, label, setelahOfficial, setelahKosong, modeAsli };
  });
  cek(cetakStempel.opsi.length === 4, `dropdown stempel punya 4 pilihan (${cetakStempel.opsi.length})`);
  cek(
    cetakStempel.opsi.join(",") === "box,official,none,custom",
    `urutan pilihan stempel benar (${cetakStempel.opsi.join(",")})`,
  );
  cek(
    cetakStempel.label.every((t) => !/^CAP$/i.test(t)),
    "label pilihan stempel tidak memakai kata CAP",
  );
  cek(
    cetakStempel.setelahOfficial.nilaiDropdown === "official",
    `dropdown mengikuti pilihan (${cetakStempel.setelahOfficial.nilaiDropdown})`,
  );
  cek(
    cetakStempel.setelahOfficial.terisi >= 1 && cetakStempel.setelahOfficial.svg >= 1,
    `pratinjau cetak menampilkan stempel (${cetakStempel.setelahOfficial.terisi} slot, ${cetakStempel.setelahOfficial.svg} svg)`,
  );
  cek(
    cetakStempel.setelahKosong.terisi === 0,
    `kembali ke mode kosong melepas stempel (${cetakStempel.setelahKosong.terisi})`,
  );

  // (f) Pilihan stempel bertahan setelah aplikasi dimuat ulang.
  await jeda(900);
  const stempelTersimpan = await page.evaluate(async () => {
    const api = window.sentraApi;
    if (!api || typeof api.getSettings !== "function") return null;
    const hasil = await api.getSettings();
    return (hasil && hasil.settings && hasil.settings.stamp_mode) || "";
  });
  cek(
    stempelTersimpan === cetakStempel.modeAsli,
    `pilihan stempel tersimpan di database ("${stempelTersimpan}" = "${cetakStempel.modeAsli}")`,
  );

  /* -------------------------------------------------------------- 7 */
  console.log("\n=== 7. CSS tidak merusak antarmuka ===");
  const ui = await page.evaluate(() => ({
    margin: getComputedStyle(document.body).margin,
    aside: Math.round(document.querySelector("aside")?.getBoundingClientRect().width || 0),
    layout: Math.round(
      document.getElementById("mainAppLayout")?.getBoundingClientRect().width || 0,
    ),
  }));
  cek(ui.margin === "0px", `body margin tetap 0 (${ui.margin})`);
  cek(ui.aside > 100, `sidebar utuh (${ui.aside}px)`);
  cek(ui.layout > 1000, `layout utama utuh (${ui.layout}px)`);

  /* -------------------------------------------------------------- 8 */
  console.log("\n=== 8. Error JavaScript ===");
  cek(errors.length === 0, `tidak ada error (${errors.length})`);
  errors.slice(0, 4).forEach((e) => console.log(`        ! ${e.slice(0, 150)}`));

  /* -------------------------------------------------------------- 9 */
  console.log("\n=== 9. Bersihkan data uji ===");
  const bersih = await page.evaluate(async () => {
    const pola = /(TES|ARSIP|PDF|DBG)/i;
    const target = window.appState.archives.filter((r) => pola.test(r.nomor || ""));
    for (const r of target) {
      try {
        await window.deleteArchiveRecord(r.id);
      } catch {
        /* abaikan */
      }
    }
    return { dihapus: target.length, sisa: window.appState.archives.length };
  });
  cek(bersih.dihapus > 0, `${bersih.dihapus} berkas uji dihapus (sisa ${bersih.sisa} arsip)`);
} finally {
  await browser.close();
  rmSync(DL_DIR, { recursive: true, force: true });
}

console.log(gagal === 0 ? "\nSEMUA UJI LULUS" : `\n${gagal} UJI GAGAL`);
process.exit(gagal === 0 ? 0 : 1);
