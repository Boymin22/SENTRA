import type { Template } from "@pdfme/common";
import { generate } from "@pdfme/generator";
import { text } from "@pdfme/schemas";
import {
  PDFME_TEMPLATES,
  getPdfmeTemplateDefinition,
} from "./templates";
import { resolvePdfmeFields } from "./template-source";

export function hasPdfmeTemplate(model: string) {
  return Boolean(PDFME_TEMPLATES[model]);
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

  const [response, resolved] = await Promise.all([
    fetch(definition.basePdfUrl, { credentials: "include" }),
    resolvePdfmeFields(model, definition.fields),
  ]);

  if (!response.ok) {
    throw new Error("Gagal memuat PDF blangko.");
  }

  const basePdf = new Uint8Array(await response.arrayBuffer());
  const template: Template = {
    basePdf,
    schemas: [resolved.fields],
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
