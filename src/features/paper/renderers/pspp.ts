/* Renderer blangko PSPP mandiri: isi field, ukuran F4, dan kunci lebar. */

import type { PaperTemplate } from "../types";

export interface PsppRenderOptions {
  template?: PaperTemplate | null;
  sharedCss?: string;
}

export type PsppFieldValues = Record<string, string>;

export const KERTAS_CETAK = { w: 215, h: 330 };

export function kertasCetakPspp(orientasi?: string) {
  return orientasi === "landscape"
    ? { w: KERTAS_CETAK.h, h: KERTAS_CETAK.w }
    : { w: KERTAS_CETAK.w, h: KERTAS_CETAK.h };
}

function teks(value: unknown) {
  return value === undefined || value === null ? "" : String(value);
}

function daftar(value: unknown) {
  return Array.isArray(value)
    ? value.filter(Boolean).join("; ")
    : teks(value);
}

/**
 * Peta field PSPP -> nilai dari formulir/arsip.
 *
 * Nilai diturunkan dari data saja (tanpa membaca elemen wadah), karena
 * aplikasi React menyimpan isian di state, bukan di input DOM global.
 */
export function buildPsppFieldValues(
  data: Record<string, any> = {},
): PsppFieldValues {
  const nomor = teks(data.nomor);
  const pemohon = teks(data.pemohon || data.pelapor_nama);
  const tanggal = teks(data.tanggal);
  const termohon = teks(data.termohon || "KPU Kota Pasuruan");
  const objek = teks(data.objek);
  const hadirPemohon = Array.isArray(data.pemohon_hadir)
    ? data.pemohon_hadir
    : [];
  const hadirTermohon = Array.isArray(data.termohon_hadir)
    ? data.termohon_hadir
    : [];

  return {
    // ---- PSPP 1: Permohonan Penyelesaian Sengketa ----
    nomor,
    lampiran: teks(data.lampiran),
    pspp1_id_1: pemohon,
    pspp2_val_1: pemohon,
    pspp19_h1_label0: pemohon,
    pspp21_h1_label0: pemohon,
    pspp1_partai: teks(data.partai),
    pspp1_surat_kuasa_nomor: teks(data.surat_kuasa_nomor),
    pspp1_surat_kuasa_tanggal: teks(data.surat_kuasa_tanggal),
    pspp1_kuasa_1: teks(data.kuasa_1),
    pspp1_kuasa_2: teks(data.kuasa_2),
    pspp1_advokat_kedudukan: teks(data.advokat_kedudukan),
    pspp1_advokat_alamat: teks(data.advokat_alamat),
    pspp1_advokat_telp: teks(data.advokat_telp),
    pspp1_advokat_nomor: teks(data.advokat_nomor),
    pspp1_advokat_email: teks(data.advokat_email),
    pspp1_objek_nomor: teks(data.objek_nomor),
    pspp1_objek_tahun: teks(data.objek_tahun),
    pspp1_objek_tentang: objek,
    pspp1_objek_tanggal: teks(data.objek_tanggal),
    pspp1_termohon_kedudukan: teks(data.termohon_kedudukan || "Kota Pasuruan"),
    pspp1_termohon_alamat: teks(data.termohon_alamat),
    pspp1_termohon_telp: teks(data.termohon_telp),
    pspp1_kota_tanggal: teks(data.kota_tanggal || tanggal),

    // ---- PSPP 2: Surat Kuasa Khusus ----
    pspp2_nomor: teks(data.nomor_pspp2 || nomor),
    pspp2_jabatan: teks(data.jabatan),
    pspp2_jabatan_2: teks(data.jabatan_2 || data.jabatan),
    pspp2_penerima_kuasa: teks(data.penerima_kuasa),
    pspp2_penerima_kuasa_2: teks(data.penerima_kuasa_2),
    pspp2_penerima_kuasa_3: teks(data.penerima_kuasa_3),
    pspp2_alamat_kantor: teks(data.alamat_kantor),
    pspp2_kota_tanggal: teks(data.kota_tanggal || tanggal),

    // ---- PSPP 17: Berita Acara Mediasi ----
    pspp17_auto_1: teks(data.nomor_reg || data.nomor_pspp17 || nomor),
    pspp17_kolom_1: teks(data.nomor_reg || data.nomor_pspp17 || nomor),
    pspp17_auto_2: teks(data.hari),
    pspp17_auto_3: teks(data.tanggal || data.tanggal_angka),
    pspp17_auto_4: teks(data.bulan),
    pspp17_auto_5: teks(data.tahun),
    pspp17_kolom_2: teks(data.pimpinan1),
    pspp17_kolom_3: teks(data.pimpinan2),
    pspp17_kolom_4: teks(data.pimpinan3),
    pemohon_mediasi_a: teks(hadirPemohon[0] || pemohon),
    pemohon_mediasi_b: teks(hadirPemohon[1]),
    pspp17_auto_6: teks(hadirPemohon.slice(2).filter(Boolean).join("; ")),
    termohon_mediasi_a: teks(hadirTermohon[0] || termohon),
    termohon_mediasi_b: teks(hadirTermohon[1]),
    pspp17_auto_7: teks(hadirTermohon.slice(2).filter(Boolean).join("; ")),
    catatan_proses_mediasi: daftar(data.catatan_tidak),
    pspp17_auto_8: "",
    hasil_kesepakatan: daftar(data.hasil_sepakat),
    pspp17_auto_9: "",

    // ---- PSPP 3: Tanda Terima Dokumen ----
    pspp3_nomor: teks(data.nomor_pspp3 || nomor),
    pspp3_hari: teks(data.hari),
    pspp3_tanggal: teks(data.tanggal_angka),
    pspp3_bulan: teks(data.bulan),
    pspp3_tahun: teks(data.tahun),
    pspp3_pukul: teks(data.pukul),
    pspp3_identitas: pemohon,
    pspp3_penyerah: pemohon,

    // ---- PSPP 4: Berita Acara Verifikasi Permohonan ----
    pspp4_hari: teks(data.hari),
    pspp4_tanggal: teks(data.tanggal_angka),
    pspp4_bulan: teks(data.bulan),
    pspp4_tahun: teks(data.tahun),
    pspp4_pukul: teks(data.pukul),
    pspp4_provinsi: teks(data.provinsi),
    pspp4_kabupaten: teks(data.kabupaten),
    pspp4_nomor_terima: teks(
      data.nomor_tanda_terima || data.nomor_pspp3 || nomor,
    ),
    pspp4_perbaikan: teks(data.perbaikan_dokumen),
    pspp4_provinsi_2: teks(data.provinsi),
    pspp4_kabupaten_2: teks(data.kabupaten),
    pspp4_tanggal_penyerahan: teks(data.tanggal_penyerahan),

    // ---- PSPP 5: Berita Acara Verifikasi Hasil Perbaikan ----
    pspp5_hari: teks(data.hari),
    pspp5_tanggal: teks(data.tanggal_angka),
    pspp5_bulan: teks(data.bulan),
    pspp5_tahun: teks(data.tahun),
    pspp5_pukul: teks(data.pukul),
    pspp5_provinsi: teks(data.provinsi),
    pspp5_kabupaten: teks(data.kabupaten),
    pspp5_nomor_terima: teks(
      data.nomor_tanda_terima || data.nomor_pspp3 || nomor,
    ),
    pspp5_catatan: teks(data.catatan_verifikasi),
  };
}

/** Isi semua elemen ber-`data-field` di dalam satu wadah. */
function isiFieldPspp(
  root: PsppQueryRoot,
  values: Record<string, unknown>,
  timpaKosong: boolean,
) {
  root.querySelectorAll<HTMLElement>("[data-field]").forEach((element) => {
    const key = element.getAttribute("data-field") || "";
    if (!key || !(key in values)) return;
    const value = values[key];
    if (value === undefined || value === null) return;
    const text = String(value);
    if (!text && !timpaKosong) return;
    element.textContent = text;
  });
}

/** Render satu blangko PSPP menjadi HTML siap tampil/cetak. */
export function renderPsppDocument(
  model: string,
  data: Record<string, unknown> = {},
  options: PsppRenderOptions = {},
): string {
  const template = options.template;
  if (!template) return "";

  const values = buildPsppFieldValues(data);
  const wadah = document.createElement("div");
  wadah.innerHTML = template.html;

  // Nilai turunan (nomor surat, nama mediasi, dsb).
  isiFieldPspp(wadah, values, true);
  // Nilai mentah dari formulir menang atas nilai turunan.
  isiFieldPspp(wadah, data, false);

  // Blangko PSPP berasal dari A4, tetapi dicetak di kertas F4. Seluruh
  // halaman diperbesar seragam; sisa kertas menjadi margin putih.
  const ukuran = template.ukuran || { w: 210, h: 297 };
  const orientasi = template.orientasi === "landscape" ? "landscape" : "portrait";
  const kelas = orientasi === "landscape" ? " pspp-landscape" : "";
  const kertas = kertasCetakPspp(orientasi);
  const skala = Math.min(kertas.w / ukuran.w, kertas.h / ukuran.h);
  const gaya =
    `--pspp-w:${ukuran.w}mm;--pspp-h:${ukuran.h}mm;` +
    `--pspp-zoom:${skala.toFixed(5)};` +
    `--pspp-kertas-w:${kertas.w}mm;--pspp-kertas-h:${kertas.h}mm;` +
    `--pspp-lbh:${(ukuran.h / ukuran.w).toFixed(4)};`;

  return `
                <style>${template.css}${options.sharedCss || ""}</style>
                <div class="pspp-doc${kelas}" data-pspp-model="${model}"
                     data-orientasi="${orientasi}"
                     data-lebar-mm="${ukuran.w}" data-tinggi-mm="${ukuran.h}"
                     data-kertas-lebar-mm="${kertas.w}" data-kertas-tinggi-mm="${kertas.h}"
                     data-zoom="${skala.toFixed(5)}"
                     style="${gaya}">
                    ${wadah.innerHTML}                </div>
            `;
}

/**
 * Kunci lebar isian sengketa mengikuti panjang titik blangko aslinya.
 * Tanpa ini isian menyusut begitu diketik dan kalimat di sekitarnya bergeser.
 */
export interface PsppQueryRoot {
  querySelectorAll<E extends Element = Element>(selectors: string): NodeListOf<E>;
}

export function kunciLebarFieldPspp(root?: PsppQueryRoot) {
  const scope = root || document;
  if (!scope.querySelectorAll) return;
  scope.querySelectorAll<HTMLElement>(".pspp-doc .pspp-field").forEach((el) => {
    const placeholder = el.getAttribute("data-placeholder") || "";
    if (!placeholder) return;

    const penggaris = document.createElement("span");
    penggaris.setAttribute("aria-hidden", "true");
    penggaris.style.cssText =
      "position:absolute;left:-99999px;top:0;visibility:hidden;white-space:pre;pointer-events:none;";
    const hitung = window.getComputedStyle ? window.getComputedStyle(el) : null;
    if (hitung) {
      penggaris.style.fontFamily = hitung.fontFamily;
      penggaris.style.fontSize = hitung.fontSize;
      penggaris.style.fontWeight = hitung.fontWeight;
      penggaris.style.fontStyle = hitung.fontStyle;
      penggaris.style.letterSpacing = hitung.letterSpacing;
      penggaris.style.wordSpacing = hitung.wordSpacing;
    }
    penggaris.textContent = placeholder;
    document.body.appendChild(penggaris);
    const lebar = penggaris.getBoundingClientRect().width;
    penggaris.remove();

    if (lebar > 0) {
      el.style.minWidth = `${Math.ceil(lebar)}px`;
      el.style.verticalAlign = "top";
      el.dataset.lebarTerkunci = "1";
    }
  });
}
