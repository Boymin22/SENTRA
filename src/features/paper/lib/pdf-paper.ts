const HTML2PDF_SRC =
  "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";

type Html2PdfWindow = Window & { html2pdf?: unknown };

let loader: Promise<void> | null = null;

function loadHtml2Pdf() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("PDF hanya bisa dibuat di browser."));
  }
  if ((window as Html2PdfWindow).html2pdf) {
    return Promise.resolve();
  }
  if (!loader) {
    loader = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = HTML2PDF_SRC;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        loader = null;
        reject(new Error("Gagal memuat pembuat PDF."));
      };
      document.head.appendChild(script);
    });
  }
  return loader;
}

function safeFileName(title: string) {
  return (
    String(title || "Dokumen")
      .replace(/[^a-zA-Z0-9-_]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 80) || "Dokumen"
  );
}

/** Unduh HTML kertas sebagai PDF F4 memakai pipeline lama. */
export async function downloadPaperPDF(html: string, title: string) {
  if (!html) throw new Error("Belum ada dokumen untuk diunduh.");
  await loadHtml2Pdf();
  const { triggerHtml2PdfDownload } = await import(
    "@/lib/core/pdf-export.js"
  );
  const fileName = `SENTRA_${safeFileName(title)}.pdf`;
  await triggerHtml2PdfDownload(html, fileName);
}
