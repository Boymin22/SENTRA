/* Mesin ekspor PDF F4 mandiri: susun halaman lalu unduh berkas tunggal. */

import { showToast } from "@/lib/utils/toast";

type Orientasi = "portrait" | "landscape";

export interface PdfPage {
  imgData: string;
  pageW: number;
  pageH: number;
  x: number;
  y: number;
  w: number;
  h: number;
  orientasi: Orientasi;
}

type Html2PdfInstance = {
  set: (options: Record<string, unknown>) => any;
};

function html2pdf(): Html2PdfInstance {
  const factory = (
    window as Window & { html2pdf?: () => Html2PdfInstance }
  ).html2pdf;
  if (!factory) throw new Error("Pembuat PDF belum dimuat.");
  return factory();
}

function angka(value: string | undefined, fallback: number) {
  const parsed = parseFloat(value || "");
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Susun daftar halaman PDF dari satu dokumen PSPP.
 *
 * Tiap `.page` dirender pada ukuran aslinya, lalu diperbesar seragam
 * saat ditempatkan di kertas F4. Tidak ada peregangan, jadi isi tidak
 * terpotong; sisa kertas menjadi margin putih.
 */
export async function susunHalamanPdfPspp(
  psppDoc: HTMLElement,
): Promise<PdfPage[]> {
  const mendatar =
    psppDoc.dataset.orientasi === "landscape" ||
    psppDoc.classList.contains("pspp-landscape");

  const MM_W = angka(psppDoc.dataset.kertasLebarMm, mendatar ? 330 : 215);
  const MM_H = angka(psppDoc.dataset.kertasTinggiMm, mendatar ? 215 : 330);
  const isiW = angka(psppDoc.dataset.lebarMm, mendatar ? 297 : 210);
  const isiH = angka(psppDoc.dataset.tinggiMm, mendatar ? 210 : 297);

  const pages = Array.from(psppDoc.querySelectorAll<HTMLElement>(".page"));
  if (pages.length === 0) return [];

  const stage = document.createElement("div");
  stage.style.cssText = `position:fixed;left:-100000px;top:0;width:${MM_W}mm;background:#ffffff;z-index:-1;`;
  document.body.appendChild(stage);

  // CSS blangko di-scope ke `.pspp-doc`; salin stylesheet yang menyebutnya.
  const sumberGaya = psppDoc.parentElement || document;
  Array.from(sumberGaya.querySelectorAll("style"))
    .filter((el) => /\.pspp-doc/.test(el.textContent || ""))
    .forEach((el) => stage.appendChild(el.cloneNode(true)));

  const renderPage = (pageEl: HTMLElement) => {
    stage.querySelectorAll(":scope > div.pspp-render").forEach((el) => el.remove());

    const induk = document.createElement("div");
    induk.className =
      "pspp-render pspp-doc" + (mendatar ? " pspp-landscape" : "");
    induk.style.cssText =
      `--pspp-w:${isiW}mm;--pspp-h:${isiH}mm;` +
      `--pspp-lbh:${(isiH / isiW).toFixed(4)};` +
      `width:${isiW}mm;max-width:none;margin:0;padding:0;` +
      `background:#ffffff;box-sizing:border-box;`;

    const clone = pageEl.cloneNode(true) as HTMLElement;
    clone.style.width = `${isiW}mm`;
    clone.style.maxWidth = `${isiW}mm`;
    clone.style.height = "auto";
    clone.style.minHeight = `${isiH}mm`;
    clone.style.aspectRatio = "auto";
    clone.style.margin = "0";
    clone.style.boxShadow = "none";

    induk.appendChild(clone);
    stage.appendChild(induk);

    const pxIsiW = Math.round(isiW * (96 / 25.4));

    return html2pdf()
      .set({
        jsPDF: {
          unit: "mm",
          format: [isiW, isiH],
          orientation: mendatar ? "landscape" : "portrait",
        },
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          scrollY: 0,
          x: 0,
          y: 0,
          windowWidth: pxIsiW,
        },
      })
      .from(induk)
      .toCanvas()
      .get("canvas") as HTMLCanvasElement;
  };

  try {
    const rendered: HTMLCanvasElement[] = [];
    for (const pageEl of pages) {
      rendered.push(await renderPage(pageEl));
    }

    const skala = Math.min(MM_W / isiW, MM_H / isiH);
    const drawW = isiW * skala;
    const halaman: PdfPage[] = [];

    rendered.forEach((canvas) => {
      const drawH = drawW * (canvas.height / canvas.width);
      const pxPerPage = Math.max(
        1,
        Math.floor(canvas.width * (MM_H / drawW)),
      );
      const jumlahHalaman = Math.max(1, Math.ceil(canvas.height / pxPerPage));

      for (let h = 0; h < jumlahHalaman; h++) {
        const yAwal = h * pxPerPage;
        const tinggiPotong = Math.min(pxPerPage, canvas.height - yAwal);

        let sumber = canvas;
        if (jumlahHalaman > 1) {
          const potong = document.createElement("canvas");
          potong.width = canvas.width;
          potong.height = tinggiPotong;
          potong
            .getContext("2d")
            ?.drawImage(
              canvas,
              0,
              yAwal,
              canvas.width,
              tinggiPotong,
              0,
              0,
              canvas.width,
              tinggiPotong,
            );
          sumber = potong;
        }

        const posY =
          jumlahHalaman === 1 ? Math.max(0, (MM_H - drawH) / 2) : 0;
        const tinggiGambar =
          jumlahHalaman === 1
            ? drawH
            : drawW * (tinggiPotong / canvas.width);

        halaman.push({
          imgData: sumber.toDataURL("image/jpeg", 0.98),
          pageW: MM_W,
          pageH: MM_H,
          x: (MM_W - drawW) / 2,
          y: posY,
          w: drawW,
          h: tinggiGambar,
          orientasi: mendatar ? "landscape" : "portrait",
        });
      }
    });

    return halaman;
  } finally {
    stage.remove();
  }
}

/** Susun daftar halaman PDF dari HTML dokumen F4 biasa (Model B). */
export async function susunHalamanPdfF4(
  htmlContent: string,
): Promise<PdfPage[]> {
  const source = document.createElement("div");
  source.innerHTML = htmlContent;
  source.querySelectorAll(".no-print").forEach((el) => el.remove());

  const sheets = Array.from(source.querySelectorAll<HTMLElement>(".f4-sheet"));
  const MM_W = 215;
  const MM_H = 330;

  const stage = document.createElement("div");
  stage.style.cssText =
    "position:fixed;left:-100000px;top:0;width:215mm;background:#ffffff;z-index:-1;";
  document.body.appendChild(stage);

  const renderSheet = (sheetEl: HTMLElement) => {
    stage.innerHTML = "";
    const clone = sheetEl.cloneNode(true) as HTMLElement;
    clone.querySelectorAll(".no-print").forEach((el) => el.remove());
    clone.style.boxShadow = "none";
    clone.style.margin = "0";
    stage.appendChild(clone);

    const pxW = Math.round(MM_W * (96 / 25.4));
    const pxH = Math.round(MM_H * (96 / 25.4));

    return html2pdf()
      .set({
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          scrollY: 0,
          x: 0,
          y: 0,
          width: pxW,
          height: pxH,
          windowWidth: pxW,
          windowHeight: pxH,
        },
      })
      .from(clone)
      .toCanvas()
      .get("canvas") as HTMLCanvasElement;
  };

  try {
    const halaman: PdfPage[] = [];
    for (const sheetEl of sheets) {
      const canvas = await renderSheet(sheetEl);
      let drawW = MM_W;
      let drawH = (drawW * canvas.height) / canvas.width;
      if (drawH > MM_H) {
        drawH = MM_H;
        drawW = (drawH * canvas.width) / canvas.height;
      }
      halaman.push({
        imgData: canvas.toDataURL("image/jpeg", 0.98),
        pageW: MM_W,
        pageH: MM_H,
        x: (MM_W - drawW) / 2,
        y: 0,
        w: drawW,
        h: drawH,
        orientasi: "portrait",
      });
    }
    return halaman;
  } finally {
    stage.remove();
  }
}

/** Susun halaman PDF dari HTML dokumen F4; blangko PSPP ditangani terpisah. */
export function susunHalamanPdf(htmlContent: string): Promise<PdfPage[]> {
  const source = document.createElement("div");
  source.innerHTML = htmlContent;
  const psppDoc = source.querySelector<HTMLElement>(".pspp-doc");
  if (psppDoc) return susunHalamanPdfPspp(psppDoc);
  return susunHalamanPdfF4(htmlContent);
}

/** Tulis daftar halaman hasil susunHalamanPdf* menjadi satu berkas PDF. */
export async function simpanHalamanSebagaiPdf(
  halaman: PdfPage[],
  filename: string,
) {
  const blank = document.createElement("div");
  const pdf = await html2pdf()
    .set({
      jsPDF: {
        unit: "mm",
        format: [215, 330],
        orientation: "portrait",
      },
    })
    .from(blank)
    .toPdf()
    .get("pdf");

  for (let i = pdf.internal.getNumberOfPages(); i >= 1; i--) {
    pdf.deletePage(i);
  }

  halaman.forEach((h) => {
    pdf.addPage([h.pageW, h.pageH], h.orientasi || "portrait");
    pdf.addImage(h.imgData, "JPEG", h.x, h.y, h.w, h.h, undefined, "FAST");
  });

  pdf.save(filename);
}

/** Buat PDF dari HTML dokumen lalu unduh. */
export async function triggerHtml2PdfDownload(
  htmlContent: string,
  filename: string,
) {
  if (!(window as Window & { html2pdf?: unknown }).html2pdf) {
    window.print();
    return;
  }

  showToast(`Membuat PDF F4: ${filename}...`);

  try {
    const halaman = await susunHalamanPdf(htmlContent);
    await simpanHalamanSebagaiPdf(halaman, filename);
    showToast(`File ${filename} berhasil diunduh!`);
  } catch (error) {
    console.error("[SENTRA] Gagal membuat PDF:", error);
    showToast("Gagal membuat PDF. Silakan gunakan tombol Cetak.");
  }
}
