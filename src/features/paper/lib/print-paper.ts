/**
 * Cetak HTML kertas di iframe tersembunyi.
 *
 * Memakai iframe (bukan window.open) supaya tidak diblokir popup dan
 * stylesheet aplikasi yang sudah dimuat ikut terbawa.
 */
export function printPaperHTML(html: string, title = "SENTRA") {
  if (!html) return Promise.resolve();

  return new Promise<void>((resolve) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText =
      "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;";

    const links = Array.from(
      document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
    )
      .map((link) => link.outerHTML)
      .join("");

    const styles = Array.from(document.querySelectorAll("style"))
      .map((style) => style.outerHTML)
      .join("");

    const doc = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>${title.replace(/[<>&"]/g, "")}</title>
${links}
${styles}
<style>
  @page { size: 215mm 330mm; margin: 0; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .no-print, .f4-sheet-badge { display: none !important; }
</style>
</head>
<body>${html}</body>
</html>`;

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

    frame.srcdoc = doc;
    document.body.appendChild(frame);
  });
}
