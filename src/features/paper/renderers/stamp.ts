/* Stempel dokumen F4: gambar bawaan, stempel unggahan, dan slot lama. */

export interface StampOptions {
  mode?: string;
  customUrl?: string | null;
}

/** Stempel Bawaslu (mode "official"). */
export const STEMPEL_SVG_HTML = `
            <svg width="86" height="86" viewBox="0 0 120 120" style="opacity:0.88;" xmlns="http://www.w3.org/2000/svg">
                <circle cx="60" cy="60" r="57" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>
                <circle cx="60" cy="60" r="52" fill="none" stroke="#1d4ed8" stroke-width="1"/>
                <text x="60" y="34" font-family="Arial, sans-serif" font-size="6.2" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="0.3">BADAN PENGAWAS PEMILU</text>
                <line x1="14" y1="45" x2="106" y2="45" stroke="#1d4ed8" stroke-width="1.2"/>
                <text x="60" y="66" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="1">BAWASLU</text>
                <line x1="14" y1="75" x2="106" y2="75" stroke="#1d4ed8" stroke-width="1.2"/>
                <text x="60" y="97" font-family="Arial, sans-serif" font-size="6.2" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="0.3">KOTA PASURUAN</text>
            </svg>
        `;

/** Gambar stempel sesuai pilihan petugas; string kosong bila tidak ada. */
export function getGambarStempelHTML(options: StampOptions = {}) {
  const mode = options.mode || "box";
  if (mode === "official") return STEMPEL_SVG_HTML;
  if (mode === "custom" && options.customUrl) {
    return `<img src="${options.customUrl}" alt="Stempel" style="opacity:0.9;" />`;
  }
  return "";
}

/**
 * Kumpulkan semua tempat stempel pada satu lembar.
 *
 * Lembar baru menandainya dengan `data-stamp-slot`. Arsip lama memakai
 * `.b1-cap-circle`, kotak "CAP", atau spacer 48px di atas nama penerima.
 */
export interface StampQueryRoot {
  querySelectorAll<E extends Element = Element>(selectors: string): NodeListOf<E>;
}

export function cariSlotStempel(wadah: StampQueryRoot) {
  const slot = Array.from(
    wadah.querySelectorAll<HTMLElement>("[data-stamp-slot], .b1-cap-circle"),
  );

  wadah.querySelectorAll<HTMLElement>("div").forEach((el) => {
    if (el.children.length === 0 && (el.textContent || "").trim() === "CAP") {
      el.classList.add("stamp-slot");
      slot.push(el);
    }
  });

  wadah.querySelectorAll<HTMLElement>('[data-field="penerima"]').forEach((nama) => {
    const kakak = nama.previousElementSibling as HTMLElement | null;
    if (!kakak || slot.includes(kakak)) return;
    const gaya = kakak.getAttribute("style") || "";
    if (
      kakak.tagName === "DIV" &&
      !(kakak.textContent || "").trim() &&
      /height:\s*48px/.test(gaya)
    ) {
      kakak.classList.add("stamp-slot");
      slot.push(kakak);
    }
  });

  return slot;
}

/** Isikan stempel pilihan petugas ke semua slot lembar. */
export function terapkanStempelPadaHTML(
  html: string,
  options: StampOptions = {},
) {
  if (!html) return html;
  if (!/data-stamp-slot|b1-cap-circle|>CAP<|height:48px/.test(html)) {
    return html;
  }

  const wadah = document.createElement("div");
  wadah.innerHTML = html;

  const slot = cariSlotStempel(wadah);
  if (slot.length === 0) return html;

  const mode = options.mode || "box";
  const gambar = getGambarStempelHTML(options);

  slot.forEach((el) => {
    el.classList.remove("stamp-terisi", "stamp-disembunyikan");
    el.innerHTML = "";
    if (mode === "none") {
      el.classList.add("stamp-disembunyikan");
    } else if (gambar) {
      el.innerHTML = gambar;
      el.classList.add("stamp-terisi");
    }
  });

  return wadah.innerHTML;
}
