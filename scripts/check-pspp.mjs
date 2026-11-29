/**
 * Pemeriksa hasil build blangko PSPP.
 * Memastikan CSS tidak bocor keluar dari .pspp-doc dan semua field terpasang.
 *
 * Jalankan: node scripts/check-pspp.mjs
 */
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const file = resolve(root, "src/lib/pspp/pspp-templates.ts");
const src = readFileSync(file, "utf8");

// Ekstrak array JSON PSPP_TEMPLATES dari file TS.
const start = src.indexOf("export const PSPP_TEMPLATES: PsppTemplate[] = ") +
  "export const PSPP_TEMPLATES: PsppTemplate[] = ".length;
const end = src.indexOf("\n\n/** Cari template");
const templates = JSON.parse(src.slice(start, end).trim().replace(/;$/, ""));

let gagal = 0;

for (const t of templates) {
  const selectors = [...t.css.matchAll(/(?:^|\n)\s*([^{}\n@]+?)\s*\{/g)]
    .map((m) => m[1].trim())
    .filter(Boolean);

  const bocor = selectors.filter((sel) =>
    sel.split(",").some((part) => !part.trim().startsWith(".pspp-doc")),
  );

  const fields = [...t.html.matchAll(/data-field="([^"]+)"/g)].map((m) => m[1]);

  console.log(`\n${t.code}`);
  console.log(`  selector CSS : ${selectors.length}`);
  console.log(
    `  kertas       : ${t.orientasi} ${t.ukuran ? `${t.ukuran.w}x${t.ukuran.h} mm` : ""}`,
  );
  console.log(`  field isian  : ${fields.length} -> ${fields.slice(0, 12).join(", ")}${fields.length > 12 ? ", ..." : ""}`);
  console.log(`  CSS bocor    : ${bocor.length === 0 ? "tidak ada" : bocor.length}`);
  if (bocor.length) {
    gagal++;
    bocor.slice(0, 5).forEach((b) => console.log(`    ! ${b}`));
  }

  // Setiap blangko wajib punya area isian. Tanpa itu petugas tidak bisa
  // mengisi apa pun dan blangko hanya bisa dibaca.
  if (fields.length === 0) {
    console.log("  ! tidak ada area isian sama sekali");
    gagal++;
  }

  // Ukuran ISI blangko harus tercatat dan tidak boleh melebihi kertas cetak
  // F4 (215 x 330 mm) pada orientasinya. Isi yang lebih besar dari kertas
  // akan terpotong saat dicetak, karena SENTRA tidak mengecilkan blangko.
  //
  // Batasnya diberi kelonggaran 0,5 mm seperti sebelumnya: PSPP 22 memakai
  // Letter mendatar (279,4 x 215,9 mm) dan PSPP 24/25 A4 mendatar penuh
  // (297 x 210 mm) — keduanya masih di bawah F4.
  if (!t.ukuran || !t.ukuran.w || !t.ukuran.h) {
    console.log("  ! ukuran kertas tidak tercatat");
    gagal++;
  } else {
    const batasW = t.orientasi === "landscape" ? 330.5 : 215.5;
    const batasH = t.orientasi === "landscape" ? 215.5 : 330.5;
    if (t.ukuran.w > batasW || t.ukuran.h > batasH) {
      console.log(
        `  ! ukuran ${t.ukuran.w}x${t.ukuran.h}mm melebihi kertas F4 ` +
          `${batasW}x${batasH}mm (${t.orientasi})`,
      );
      gagal++;
    }
  }

  // Area kosong tanpa titik juga harus punya nama isian, kalau tidak isinya
  // tidak ikut tersimpan ke arsip.
  const blankTanpaField = [...t.html.matchAll(/<td[^>]*class="pspp-blank"[^>]*>/g)].filter(
    (m) => !/data-field="/.test(m[0]),
  );
  if (blankTanpaField.length) {
    console.log(`  ! ${blankTanpaField.length} sel kosong tanpa data-field`);
    gagal++;
  }

  // Nama isian tidak boleh berulang dalam satu blangko: dua elemen dengan nama
  // sama akan saling menimpa saat disimpan.
  const ganda = fields.filter((f, i) => fields.indexOf(f) !== i);
  if (ganda.length) {
    console.log(`  ! nama isian berulang: ${[...new Set(ganda)].slice(0, 5).join(", ")}`);
    gagal++;
  }

  // Setiap isian harus membawa placeholder titik-titik asli, kalau tidak
  // lebar baris saat kosong akan berbeda dari blangko aslinya.
  //
  // CATATAN: blangko hasil konversi PDF memakai DUA bentuk deretan titik —
  // "..." (U+002E) dan "…" (U+2026, satu karakter ellipsis). Keduanya sah.
  const tanpaPlaceholder = [...t.html.matchAll(/<span class="pspp-field"[^>]*>/g)]
    .map((m) => m[0])
    .filter((s) => !/data-placeholder="[.…]+"/.test(s));
  if (tanpaPlaceholder.length) {
    console.log(`  ! ${tanpaPlaceholder.length} isian tanpa data-placeholder titik`);
    gagal++;
  }

  // Kop surat harus menempel di tepi atas halaman pertama (lihat `rapatkanKop`
  // di build-pspp.mjs). Tanpa penjaga ini, regenerasi blangko dari PDF akan
  // diam-diam mengembalikan margin atas ± 12 % dan kop melayang lagi.
  const hal1 = (() => {
    const awal = t.html.search(/<div class="page[\s"]/);
    if (awal < 0) return "";
    const sisa = t.html.slice(awal + 1);
    const berikutnya = sisa.search(/<div class="page[\s"]/);
    return t.html.slice(awal, berikutnya < 0 ? t.html.length : awal + 1 + berikutnya);
  })();
  const berkop = /<div class="kop"/.test(hal1) || /<div class="isi"[^>]*>\s*<div class="gambar"/.test(hal1);
  if (berkop) {
    const pad = parseFloat((hal1.match(/padding-top:([\d.]+)%/) || [])[1] ?? "0");
    if (pad > 6) {
      console.log(`  ! kop melayang: margin atas halaman 1 = ${pad}% (maks 6%)`);
      gagal++;
    }
  }

  // Cek sisa markup yang berbahaya.
  if (/<script/i.test(t.html)) {
    console.log("  ! masih ada <script>");
    gagal++;
  }
  if (/@page/i.test(t.css)) {
    console.log("  ! masih ada @page (menimpa ukuran kertas SENTRA)");
    gagal++;
  }
}

console.log(
  gagal === 0
    ? "\nOK — semua blangko PSPP bersih."
    : `\nGAGAL — ${gagal} masalah ditemukan.`,
);
process.exit(gagal === 0 ? 0 : 1);
