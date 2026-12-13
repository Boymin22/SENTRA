/* Perilaku edit langsung di kertas: kursor, Enter, paste, dan isian bertitik. */

import { kunciLebarFieldPspp } from "../renderers/pspp";

const PENANDA_KURSOR = "\u200B";
const FIELD_SEL = ".b1-dot-field, .pspp-doc .pspp-field, .pspp-doc .pspp-blank";

function isianKosong(el: Element | null) {
  if (!el) return true;
  const teks = (el.textContent || "").replace(/[\u200B\u00a0\s]+/g, "");
  return teks === "";
}

function siapkanIsianUntukKursor(el: HTMLElement) {
  if (!isianKosong(el)) return;
  if (el.textContent !== PENANDA_KURSOR) el.textContent = PENANDA_KURSOR;
  el.setAttribute("data-kosong", "1");
}

/**
 * Elemen terluar yang benar-benar memegang fokus (editing host).
 * Chrome tidak memberi fokus kepada span isian di dalam wadah contenteditable.
 */
function cariEditingHost(el: Element) {
  let simpul: Element | null = el;
  while (simpul && simpul.parentElement?.isContentEditable) {
    simpul = simpul.parentElement;
  }
  return simpul as HTMLElement | null;
}

function letakkanKursorDiAkhir(el: HTMLElement) {
  const sel = window.getSelection();
  if (!sel) return;
  const rentang = document.createRange();
  rentang.selectNodeContents(el);
  rentang.collapse(false);
  sel.removeAllRanges();
  sel.addRange(rentang);
}

function sisipkanBarisBaruDiIsian(isian: HTMLElement) {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) {
    letakkanKursorDiAkhir(isian);
    return;
  }

  let rentang = sel.getRangeAt(0);
  if (!isian.contains(rentang.startContainer)) {
    letakkanKursorDiAkhir(isian);
    rentang = sel.getRangeAt(0);
  }

  if (!rentang.collapsed) rentang.deleteContents();

  const br = document.createElement("br");
  rentang.insertNode(br);

  const penanda = document.createTextNode(PENANDA_KURSOR);
  if (br.nextSibling) {
    br.parentNode?.insertBefore(penanda, br.nextSibling);
  } else {
    br.parentNode?.appendChild(penanda);
  }

  const baru = document.createRange();
  baru.setStart(penanda, 0);
  baru.collapse(true);
  sel.removeAllRanges();
  sel.addRange(baru);
}

function pasangKursorDiIsian(
  el: HTMLElement,
  opsi?: { diAkhir?: boolean; x?: number | null },
) {
  const diAkhir = !opsi || opsi.diAkhir !== false;
  const posisiX = opsi && typeof opsi.x === "number" ? opsi.x : null;

  const host = cariEditingHost(el);
  if (host && document.activeElement !== host) {
    if (!host.hasAttribute("tabindex")) host.setAttribute("tabindex", "-1");
    host.focus({ preventScroll: true });
  }

  if (isianKosong(el)) siapkanIsianUntukKursor(el);

  const sel = window.getSelection();
  if (!sel) return;

  const rentang = document.createRange();
  rentang.selectNodeContents(el);
  rentang.collapse(!diAkhir);

  if (!diAkhir && posisiX != null && !isianKosong(el)) {
    const simpulTeks = el.firstChild;
    if (simpulTeks && simpulTeks.nodeType === Node.TEXT_NODE) {
      try {
        const r = el.getBoundingClientRect();
        const klik = document.caretRangeFromPoint(
          posisiX,
          r.top + r.height / 2,
        );
        if (klik && el.contains(klik.startContainer)) {
          rentang.setStart(klik.startContainer, klik.startOffset);
          rentang.collapse(true);
        }
      } catch {
        /* tetap di ujung isi */
      }
    }
  }

  sel.removeAllRanges();
  sel.addRange(rentang);
}

function rapikanPenandaKursor(el: HTMLElement) {
  const anak = el.firstChild;
  if (!anak || anak.nodeType !== Node.TEXT_NODE) return;
  const teks = anak as Text;
  if (teks.nodeValue?.charAt(0) !== PENANDA_KURSOR) return;
  if ((teks.nodeValue?.length || 0) <= 1) return;

  const sel = window.getSelection();
  const kena = sel && sel.rangeCount > 0 && sel.anchorNode === teks;
  const offset = kena ? sel.anchorOffset : 0;

  teks.nodeValue = (teks.nodeValue || "").slice(1);

  if (kena && sel) {
    try {
      const rentang = document.createRange();
      rentang.setStart(teks, Math.max(0, offset - 1));
      rentang.collapse(true);
      sel.removeAllRanges();
      sel.addRange(rentang);
    } catch {
      /* biarkan posisi kursor apa adanya */
    }
  }
}

function jagaPenandaKursor(el: HTMLElement) {
  rapikanPenandaKursor(el);
  if (isianKosong(el)) {
    siapkanIsianUntukKursor(el);
    pasangKursorDiIsian(el);
  } else {
    el.removeAttribute("data-kosong");
  }
}

function fieldDariTarget(event: Event): HTMLElement | null {
  const target = event.target;
  return target instanceof Element
    ? target.closest<HTMLElement>(FIELD_SEL)
    : null;
}

function isianDariEvent(event: Event, wadah: HTMLElement): HTMLElement | null {
  const langsung = fieldDariTarget(event);
  if (langsung) return langsung;

  const sel = window.getSelection();
  if (!sel || !sel.anchorNode) return null;
  let simpul: Node | null = sel.anchorNode;
  if (simpul.nodeType === Node.TEXT_NODE) simpul = simpul.parentElement;
  if (!(simpul instanceof Element)) return null;
  const isian = simpul.closest<HTMLElement>(FIELD_SEL);
  return isian && wadah.contains(isian) ? isian : null;
}

/**
 * Aktifkan perilaku isian bertitik untuk formulir F4 dan blangko PSPP.
 * Semua jalur (input laporan, cetak, arsip) memakai fungsi yang sama.
 */
export interface EditorRoot {
  querySelectorAll<E extends Element = Element>(selectors: string): NodeListOf<E>;
}

export function attachDotFieldBehavior(root: EditorRoot) {
  const scope = root || document;
  scope.querySelectorAll<HTMLElement>(FIELD_SEL).forEach((el) => {
    el.setAttribute("contenteditable", "true");
  });

  const wadah =
    cariEditingHost(scope instanceof Element ? scope : document.body) ||
    (scope instanceof HTMLElement ? scope : document.body);
  if (!wadah || !wadah.dataset || wadah.dataset.dotDelegasi === "1") return;
  wadah.dataset.dotDelegasi = "1";

  wadah.addEventListener("input", (event) => {
    const isian = isianDariEvent(event, wadah);
    if (isian) jagaPenandaKursor(isian);

    // Event input kadang sampai ke editing host tanpa isian yang dikenali;
    // sapu semua isian agar atribut data-kosong tidak tertinggal.
    wadah.querySelectorAll<HTMLElement>(FIELD_SEL).forEach((field) => {
      if (!isianKosong(field)) field.removeAttribute("data-kosong");
    });
  });

  wadah.addEventListener("paste", (event) => {
    const isian = isianDariEvent(event, wadah);
    if (!isian) return;
    event.preventDefault();
    const text = event.clipboardData?.getData("text") || "";
    document.execCommand("insertText", false, text);
  });

  wadah.addEventListener("keydown", (event) => {
    const isian = isianDariEvent(event, wadah);
    if (!isian) return;

    if (event.key === "Enter") {
      event.preventDefault();
      sisipkanBarisBaruDiIsian(isian);
      return;
    }

    if (event.key !== "Backspace" && event.key !== "Delete") return;

    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const rentang = sel.getRangeAt(0);
    if (!isian.contains(rentang.startContainer)) return;
    if (!rentang.collapsed) return;

    const terlihat = (isian.textContent || "").replace(/\u200B/g, "");
    if (terlihat.length > 1) return;

    event.preventDefault();
    isian.innerHTML = "";
    siapkanIsianUntukKursor(isian);
    pasangKursorDiIsian(isian);
    isian.dispatchEvent(new Event("input", { bubbles: true }));
  });

  wadah.addEventListener("focusout", (event) => {
    const isian = isianDariEvent(event, wadah);
    if (!isian) return;
    if (isianKosong(isian)) isian.innerHTML = "";
    isian.removeAttribute("data-kosong");
  });

  wadah.addEventListener("mousedown", (event) => {
    if (event.button !== 0) return;
    let isian = fieldDariTarget(event);

    if (!isian) {
      wadah.querySelectorAll<HTMLElement>(FIELD_SEL).forEach((k) => {
        if (isian) return;
        const r = k.getBoundingClientRect();
        if (
          event.clientX >= r.left - 4 &&
          event.clientX <= r.right + 4 &&
          event.clientY >= r.top - 4 &&
          event.clientY <= r.bottom + 4
        ) {
          isian = k;
        }
      });
    }
    if (!isian) return;
    if (!isianKosong(isian)) return;
    event.preventDefault();
    pasangKursorDiIsian(isian, { x: event.clientX });
  });
}

/** Aktifkan isian PSPP: kunci lebar dulu, lalu perilaku ketik yang sama. */
export function attachPsppFieldBehavior(root: EditorRoot) {
  kunciLebarFieldPspp(root);
  return attachDotFieldBehavior(root);
}

/**
 * Bersihkan paste di luar isian agar lembar tetap bisa diedit bebas
 * tanpa membawa font/warna/tabel asing dari Word atau WhatsApp.
 */
export function attachSheetPasteCleanup(container: HTMLElement) {
  if (!container || container.dataset.pasteBersih === "1") return;
  container.dataset.pasteBersih = "1";

  container.addEventListener("paste", (event) => {
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest(".pspp-field, .pspp-blank, .b1-dot-field")
    ) {
      return;
    }

    const teks = event.clipboardData?.getData("text/plain");
    if (teks == null) return;

    event.preventDefault();
    const bagian = teks.split(/\r?\n/);
    bagian.forEach((baris, i) => {
      if (i > 0) document.execCommand("insertLineBreak");
      if (baris) document.execCommand("insertText", false, baris);
    });
  });
}
