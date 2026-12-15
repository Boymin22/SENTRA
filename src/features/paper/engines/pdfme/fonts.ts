import type { Font } from "@pdfme/common";

export const PDFME_FONT = "Liberation Sans";
export const PDFME_FONT_BOLD = "Liberation Sans Bold";
export const PDFME_FONT_SERIF = "Liberation Serif";
export const PDFME_FONT_SERIF_BOLD = "Liberation Serif Bold";

const FONT_URLS = {
  regular: "/fonts/LiberationSans-Regular.ttf",
  bold: "/fonts/LiberationSans-Bold.ttf",
  serif: "/fonts/LiberationSerif-Regular.ttf",
  serifBold: "/fonts/LiberationSerif-Bold.ttf",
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
 * dipakai isi formulir resmi. Liberation Serif dipakai untuk judul/kop
 * model yang di formulir B.1 memakai huruf serif.
 */
export function loadPdfmeFonts(): Promise<Font> {
  if (!fontsPromise) {
    fontsPromise = (async () => {
      const [regular, bold, serif, serifBold] = await Promise.all([
        fetchFont(FONT_URLS.regular),
        fetchFont(FONT_URLS.bold),
        fetchFont(FONT_URLS.serif),
        fetchFont(FONT_URLS.serifBold),
      ]);

      return {
        [PDFME_FONT]: { data: regular, fallback: true },
        [PDFME_FONT_BOLD]: { data: bold },
        [PDFME_FONT_SERIF]: { data: serif },
        [PDFME_FONT_SERIF_BOLD]: { data: serifBold },
      };
    })();
  }

  return fontsPromise;
}
