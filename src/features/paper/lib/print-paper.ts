/**
 * Cetak PDF melalui iframe tersembunyi.
 *
 * Browser menampilkan dialog cetak untuk PDF; pengguna bisa memilih printer
 * atau "Save as PDF". Tidak ada HTML dokumen yang dicetak.
 */
export function printPdfUrl(pdfUrl: string) {
  if (!pdfUrl) return Promise.resolve();

  return new Promise<void>((resolve) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText =
      "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;";

    frame.onload = () => {
      window.setTimeout(() => {
        try {
          frame.contentWindow?.focus();
          frame.contentWindow?.print();
        } finally {
          window.setTimeout(() => frame.remove(), 1500);
          resolve();
        }
      }, 350);
    };

    frame.src = pdfUrl;
    document.body.appendChild(frame);
  });
}
