import type { Template } from "@pdfme/common";
import { generate } from "@pdfme/generator";
import { PDFME_PLUGINS } from "./plugins";
import { loadPdfmeFonts } from "./fonts";
import { resolvePdfmeFields } from "./template-source";
import {
  PDFME_TEMPLATES,
  getPdfmeTemplateDefinition,
} from "./templates";
import { textField, type PdfmeField } from "./layout";

export function hasPdfmeTemplate(model: string) {
  return Boolean(PDFME_TEMPLATES[model]);
}

interface FotoBuktiPdfItem {
  id?: string;
  namaFile?: string;
  url?: string;
  caption?: string;
}

function str(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function readFotoBukti(data: Record<string, unknown>): FotoBuktiPdfItem[] {
  if (!Array.isArray(data.bukti_foto)) return [];
  return data.bukti_foto
    .filter((item): item is FotoBuktiPdfItem => Boolean(item) && typeof item === "object")
    .filter((item) => str(item.url).length > 0);
}

async function fetchImageDataUrl(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { credentials: "include" });
    if (!response.ok) return null;
    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) return null;
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () =>
        resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/**
 * Halaman lampiran alat bukti.
 *
 * Satu halaman memuat maksimal empat foto (susunan 2 x 2) dan tautan Google
 * Drive Bukti a bila diisi. Halaman ini hanya ditambahkan bila dokumen punya
 * foto bukti atau tautan Google Drive.
 */
function lampiranPhotoPage(
  items: Array<{ dataUrl: string; caption: string }>,
  pageNumber: number,
  startIndex: number,
  pageWidth: number,
  pageHeight: number,
  driveUrl: string,
): { page: PdfmeField[]; input: Record<string, string> } {
  const marginX = 22;
  const contentWidth = pageWidth - marginX * 2;
  const columnGap = 12;
  const photoWidth = (contentWidth - columnGap) / 2;
  const hasDrive = driveUrl.length > 0;
  const photoHeight = hasDrive ? 70 : 80;
  const photosTop = hasDrive ? 66 : 40;
  const secondColumnX = marginX + photoWidth + columnGap;
  const pageKey = `lampiran_${pageNumber}`;
  const subjudul = hasDrive
    ? items.length > 0
      ? "DOKUMENTASI FOTO BUKTI & TAUTAN GOOGLE DRIVE"
      : "TAUTAN BUKTI GOOGLE DRIVE"
    : "DOKUMENTASI FOTO BUKTI";

  const page: PdfmeField[] = [
    textField(
      `${pageKey}_judul`,
      "LAMPIRAN ALAT BUKTI",
      marginX,
      16,
      contentWidth,
      9,
      { fontSize: 14, bold: true, align: "center" },
    ),
    textField(
      `${pageKey}_subjudul`,
      subjudul,
      marginX,
      26,
      contentWidth,
      7,
      { fontSize: 11, bold: true, align: "center" },
    ),
  ];
  const input: Record<string, string> = {};

  if (hasDrive) {
    page.push(
      textField(
        `${pageKey}_drive_label`,
        "Link Google Drive Bukti a:",
        marginX,
        38,
        contentWidth,
        6,
        { fontSize: 10, bold: true },
      ),
    );
    page.push(
      textField(
        `${pageKey}_drive_url`,
        driveUrl,
        marginX,
        45,
        contentWidth,
        16,
        { fontSize: 9, lineHeight: 1.2, overflow: "expand", valign: "top" },
      ),
    );
  }

  const positions = [
    { x: marginX, y: photosTop },
    { x: secondColumnX, y: photosTop },
    { x: marginX, y: photosTop + photoHeight + 25 },
    { x: secondColumnX, y: photosTop + photoHeight + 25 },
  ];

  items.forEach((item, index) => {
    const pos = positions[index] ?? positions[0];
    const imageName = `${pageKey}_foto_${index + 1}`;
    const captionName = `${pageKey}_caption_${index + 1}`;
    const captionY = pos.y + photoHeight + 3;
    const fallbackCaption = `Foto Bukti ${startIndex + index + 1}`;

    page.push({
      name: imageName,
      type: "image",
      position: { x: pos.x, y: pos.y },
      width: photoWidth,
      height: photoHeight,
      objectFit: "contain",
    } as PdfmeField);
    page.push(
      textField(
        captionName,
        item.caption || fallbackCaption,
        pos.x,
        captionY,
        photoWidth,
        14,
        { fontSize: 10, align: "center", valign: "top", lineHeight: 1.2 },
      ),
    );
    input[imageName] = item.dataUrl;
    input[captionName] = item.caption || fallbackCaption;
  });

  page.push(
    textField(
      `${pageKey}_footer`,
      `Lampiran Alat Bukti — Halaman ${pageNumber}`,
      marginX,
      pageHeight - 16,
      contentWidth,
      6,
      { fontSize: 9, align: "center" },
    ),
  );

  return { page, input };
}

async function loadBasePdf(definition: {
  basePdf?: Template["basePdf"];
  basePdfUrl?: string;
}) {
  if (definition.basePdf) return definition.basePdf;
  if (!definition.basePdfUrl) {
    throw new Error("Template belum punya halaman dasar.");
  }

  const response = await fetch(definition.basePdfUrl, {
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Gagal memuat PDF blangko.");
  }
  return new Uint8Array(await response.arrayBuffer());
}

/**
 * Hasilkan PDF vektor dari template pdfme + data formulir.
 *
 * Base PDF dan font di-embed oleh pdfme; teks yang dihasilkan tetap
 * bisa dipilih/dicari, bukan gambar hasil canvas.
 */
export async function generatePdfmeBlob(
  model: string,
  data: Record<string, unknown>,
): Promise<Blob> {
  const definition = getPdfmeTemplateDefinition(model);
  if (!definition) {
    throw new Error(`Template pdfme untuk ${model} belum tersedia.`);
  }

  const [basePdf, resolved, fonts] = await Promise.all([
    loadBasePdf(definition),
    resolvePdfmeFields(model, definition.fields),
    loadPdfmeFonts(),
  ]);

  const schemas = [...resolved.fields];
  const fotoBukti = readFotoBukti(data);
  const driveUrl = str(data.bukti_a_drive);
  const blankBase =
    definition.pageSize ??
    (basePdf &&
    typeof basePdf === "object" &&
    "width" in basePdf &&
    "height" in basePdf
      ? (basePdf as { width: number; height: number })
      : null);
  const lampiranInput: Record<string, string> = {};

  if ((fotoBukti.length > 0 || driveUrl) && blankBase) {
    const withData = (
      await Promise.all(
        fotoBukti.map(async (item) => {
          const dataUrl = await fetchImageDataUrl(str(item.url));
          return dataUrl
            ? {
                dataUrl,
                caption: str(item.caption) || str(item.namaFile),
              }
            : null;
        }),
      )
    ).filter(
      (item): item is { dataUrl: string; caption: string } => item !== null,
    );

    const totalPages =
      withData.length > 0 || driveUrl
        ? Math.max(1, Math.ceil(withData.length / 4))
        : 0;
    for (let pageIndex = 0; pageIndex < totalPages; pageIndex += 1) {
      const start = pageIndex * 4;
      const { page, input } = lampiranPhotoPage(
        withData.slice(start, start + 4),
        pageIndex + 1,
        start,
        blankBase.width,
        blankBase.height,
        pageIndex === 0 ? driveUrl : "",
      );
      schemas.push(page);
      Object.assign(lampiranInput, input);
    }
  }

  const template: Template = {
    basePdf,
    schemas,
  };

  /**
   * Field yang ditambahkan dari editor punya nilai awal di `content`.
   * Gabungkan sebagai input default supaya label, tabel, dan gambar baru
   * tetap tercetak walaupun formulir tidak mengirim nilai untuk field itu.
   */
  const defaultContent = Object.fromEntries(
    schemas
      .flat()
      .filter(
        (field) =>
          typeof field.content === "string" && field.content.length > 0,
      )
      .map((field) => [field.name, field.content as string]),
  );
  const mappedInput = definition.mapInput
    ? definition.mapInput(data)
    : data;

  const bytes = await generate({
    template,
    inputs: [
      {
        ...defaultContent,
        ...mappedInput,
        ...lampiranInput,
      } as Record<string, string>,
    ],
    plugins: PDFME_PLUGINS,
    options: { font: fonts },
  });

  return new Blob([bytes.slice().buffer], { type: "application/pdf" });
}
