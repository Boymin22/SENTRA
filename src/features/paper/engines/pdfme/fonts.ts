import type { Font } from "@pdfme/common";

export const PDFME_FONT = "Liberation Sans";
export const PDFME_FONT_BOLD = "Liberation Sans Bold";

const FONT_URLS = {
  regular: "/fonts/LiberationSans-Regular.ttf",
  bold: "/fonts/LiberationSans-Bold.ttf",
} as const;

let fontsPromise: Promise<Font> | null = null;

async function fetchFont(url: string) {
  const response = await fetch(url, { credentials: "include" });
  if (!response.ok) {
    throw new Error(`Gagal memuat font ${url}.`);
  }
  return new Uint8Array(await response.arrayBuffer());
}

/**
 * Font dokumen dimuat sekali per sesi browser.
 *
 * Liberation Sans dipakai karena metriknya kompatibel dengan Arial yang
 * dipakai formulir resmi, sehingga teks tidak bergeser jauh saat dicetak.
 */
export function loadPdfmeFonts(): Promise<Font> {
  if (!fontsPromise) {
    fontsPromise = (async () => {
      const [regular, bold] = await Promise.all([
        fetchFont(FONT_URLS.regular),
        fetchFont(FONT_URLS.bold),
      ]);

      return {
        [PDFME_FONT]: { data: regular, fallback: true },
        [PDFME_FONT_BOLD]: { data: bold },
      };
    })();
  }

  return fontsPromise;
}
