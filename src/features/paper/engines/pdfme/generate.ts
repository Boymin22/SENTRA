import type { Template } from "@pdfme/common";
import { generate } from "@pdfme/generator";
import { text } from "@pdfme/schemas";
import {
  B4_PDFME_TEMPLATE,
  type PdfmeDocumentTemplate,
} from "./templates/b4";
import { B3_PDFME_TEMPLATE } from "./templates/b3";

const TEMPLATES: Record<string, PdfmeDocumentTemplate> = {
  B3: B3_PDFME_TEMPLATE,
  B4: B4_PDFME_TEMPLATE,
};

export function hasPdfmeTemplate(model: string) {
  return Boolean(TEMPLATES[model]);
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
  const definition = TEMPLATES[model];
  if (!definition) {
    throw new Error(`Template pdfme untuk ${model} belum tersedia.`);
  }

  const response = await fetch(definition.basePdfUrl, {
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Gagal memuat PDF blangko.");
  }

  const basePdf = new Uint8Array(await response.arrayBuffer());
  const template: Template = {
    basePdf,
    schemas: [definition.fields],
  };

  const bytes = await generate({
    template,
    inputs: [
      (definition.mapInput
        ? definition.mapInput(data)
        : data) as Record<string, string>,
    ],
    plugins: { Text: text },
  });

  return new Blob([bytes.slice().buffer], { type: "application/pdf" });
}
