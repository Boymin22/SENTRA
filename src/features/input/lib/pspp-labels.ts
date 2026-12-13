/* Helper label dan ringkasan isian blangko PSPP (mandiri tanpa core lama). */

function teksRingkasPspp(el: Element | null) {
  return (el?.textContent || "").replace(/\s+/g, " ").trim();
}

/** Judul bagian di halaman tempat field berada. */
export function cariJudulBagianPspp(field: HTMLElement) {
  const doc = field.ownerDocument;
  const halaman = field.closest(".page");
  const scope = halaman || doc;
  const kandidat = Array.from(
    scope.querySelectorAll(
      ".roman-title, .main-heading, .sub-heading, .section-title, .title-underline, h1, h2, h3, h4",
    ),
  );

  let judul = "";
  kandidat.forEach((el) => {
    if (el.contains(field)) return;
    if (el.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING) {
      const teks = teksRingkasPspp(el);
      if (teks && teks.length > 2) judul = teks;
    }
  });
  if (judul) return judul.slice(0, 90);

  // Blangko hasil konversi PDF tidak memakai kelas judul; kop dan header
  // tabelnya adalah span absolut di bagian atas halaman.
  if (halaman) {
    let fieldTop = 0;
    let penelusur: HTMLElement | null = field;
    while (penelusur && penelusur !== halaman && fieldTop === 0) {
      const top = parseFloat((penelusur.style?.top || "").replace("pt", ""));
      if (Number.isFinite(top) && top > 0) fieldTop = top;
      penelusur = penelusur.parentElement;
    }

    const spans = Array.from(halaman.querySelectorAll<HTMLElement>("span"))
      .map((el) => ({
        teks: teksRingkasPspp(el),
        top: parseFloat((el.style?.top || "").replace("pt", "")) || 0,
        left: parseFloat((el.style?.left || "").replace("pt", "")) || 0,
      }))
      .filter(
        (s) =>
          s.teks &&
          s.top < fieldTop - 8 &&
          !/^[\s\d.*/)\-]+$/i.test(s.teks) &&
          !/^(no|dst)$/i.test(s.teks),
      );
    spans.sort((a, b) => a.top - b.top || a.left - b.left);

    const topPertama = spans.length ? spans[0].top : 0;
    const dariSpans = spans
      .filter((s) => s.top - topPertama <= 4)
      .slice(0, 8)
      .map((s) => s.teks)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (dariSpans.length > 3) return dariSpans.slice(0, 90);

    const pages = Array.from(doc.querySelectorAll(".page"));
    const indeks = pages.indexOf(halaman);
    if (indeks >= 0) return `Halaman ${indeks + 1}`;
  }
  return "Isian Blangko";
}

/** Teks yang berada tepat sebelum isian di dalam induk yang sama. */
export function teksSebelumFieldPspp(field: HTMLElement) {
  const dilewati = new Set(["STYLE", "SCRIPT", "NOSCRIPT", "TEMPLATE"]);
  const doc = field.ownerDocument;
  let node: Element | null = field;

  for (let naik = 0; naik < 4 && node && node !== doc.body; naik++) {
    if (
      node.classList &&
      (node.classList.contains("page") || node.classList.contains("pspp-doc"))
    ) {
      break;
    }

    let teks = "";
    let prev: Node | null = node.previousSibling;
    while (prev) {
      if (prev.nodeType === Node.TEXT_NODE) {
        teks = (prev.textContent || "") + teks;
      } else if (prev.nodeType === Node.ELEMENT_NODE) {
        const el = prev as Element;
        if (!dilewati.has(el.tagName)) {
          if (el.matches("[data-field]") || el.querySelector("[data-field]")) break;
          teks = (el.textContent || "") + teks;
        }
      }
      prev = prev.previousSibling;
    }

    teks = teks.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
    if (teks && !/^[\s.,:;*)+/\-]*$/.test(teks)) return teks;
    node = node.parentElement;
  }
  return "";
}

/** Ringkas teks menjadi label pendek sesuai gaya formulir B1. */
export function ringkasLabelFieldPspp(teks: string) {
  let t = String(teks || "")
    .replace(/\u00a0/g, " ")
    .replace(/\*+\)?/g, " ")
    .replace(/[.,;:]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!t) return "";

  t = t.replace(/^[\s/)\-]+/, "").trim();
  const bagian = t.split(/(?:[.;:]\s+|,\s+)/).filter(Boolean);
  if (bagian.length > 1 && bagian[bagian.length - 1].length >= 3) {
    t = bagian[bagian.length - 1].trim();
  }
  t = t.replace(/\s+(?:sesuai|berdasarkan)\s+dengan\s+.*$/i, "").trim();

  let kata = t.split(" ").filter(Boolean);
  const buang = new Set([
    "pada",
    "di",
    "ke",
    "dari",
    "untuk",
    "bagi",
    "dengan",
    "dan",
    "atau",
    "serta",
    "ini",
    "itu",
    "tersebut",
    "wajib",
    "bahwa",
    "yaitu",
    "yakni",
    "a.",
    "b.",
    "c.",
    "d.",
    "e.",
    "f.",
    "g.",
    "h.",
    "1.",
    "2.",
    "3.",
    "4.",
    "5.",
  ]);
  while (kata.length > 1 && buang.has(kata[0].toLowerCase())) kata.shift();
  if (kata.length > 6) kata = kata.slice(-6);

  t = kata.join(" ").trim();
  if (t.length > 52) t = t.slice(0, 52).replace(/\s+\S*$/, "").trim();
  return t;
}

/** Label cadangan dari nama field, mis. pspp4_tanggal_penyerahan. */
export function labelDariKunciFieldPspp(key: string) {
  return String(key || "")
    .replace(/^pspp\d+_/i, "")
    .replace(/_sel_\d+$/i, "")
    .replace(/_?\d+$/i, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

/** Label pendek untuk satu elemen isian PSPP. */
export function cariLabelFieldPspp(field: HTMLElement) {
  const rawKey = field.getAttribute("data-field") || "";
  const kunci = labelDariKunciFieldPspp(rawKey);
  const labelBuruk = (teks: string) =>
    !teks ||
    /^\d+[.)]?$/i.test(teks) ||
    /pratinjau|panel kiri|langsung tampil/i.test(teks);

  const kunciBaik =
    kunci &&
    kunci.split(" ").length >= 2 &&
    !/^(?:Auto|Baris|Kolom)\s+\d+$/i.test(kunci) &&
    !/^pspp\d+_/i.test(rawKey);

  // 0) Label eksplisit dari generator (paling dekat dengan blangko).
  const eksplisit = field.getAttribute("data-label") || "";
  if (/^Baris\s+\d+/i.test(eksplisit)) return eksplisit.trim();
  if (eksplisit) {
    const dariEksplisit = ringkasLabelFieldPspp(eksplisit);
    if (
      dariEksplisit &&
      !labelBuruk(dariEksplisit) &&
      dariEksplisit.split(" ").length <= 6
    ) {
      return dariEksplisit;
    }
  }

  // 1) Baris formulir: label di kiri (mis. "Nama", "Alamat").
  const baris = field.closest(".meta-row, .id-row, .pemberi-row, .row, tr");
  if (baris) {
    const label = baris.querySelector(
      ".meta-label, .id-label, .pemberi-label, .label, th",
    );
    if (label && !label.contains(field)) {
      const teks = teksRingkasPspp(label);
      if (teks) return teks;
    }
    if (baris.tagName === "TR") {
      const sel = field.closest("td");
      if (sel) {
        const idx = Array.from(baris.children).indexOf(sel);
        const tabel = baris.closest("table");
        const header = tabel?.querySelector("thead tr");
        if (header && header.children[idx]) {
          const teks = teksRingkasPspp(header.children[idx]);
          if (teks) return teks;
        }
        const pertama = baris.children[0];
        if (pertama && pertama !== sel) {
          const teks = teksRingkasPspp(pertama);
          if (teks) return teks;
        }
      }
    }
  }

  // 2) Teks tepat sebelum isian, kecuali nama field asli sudah jelas.
  const label = ringkasLabelFieldPspp(teksSebelumFieldPspp(field));
  const umum = /^(hari|hari ini|tanggal|bulan|tahun|pukul|berupa)$/i;
  if (kunciBaik && !umum.test(kunci)) return kunci;
  if (!labelBuruk(label) && !umum.test(label)) return label;
  if (kunci) {
    if (/^perbaikan$/i.test(kunci)) return "Dokumen Perbaikan";
    if (/^nomor terima$/i.test(kunci)) return "Nomor Tanda Terima";
    return kunci;
  }
  if (!labelBuruk(label)) return label;

  // 3) Placeholder yang deskriptif (bila bukan titik-titik).
  const ph = field.getAttribute("data-placeholder") || "";
  if (ph && !/^[.\s…]+$/.test(ph)) return ringkasLabelFieldPspp(ph);

  return kunci;
}
