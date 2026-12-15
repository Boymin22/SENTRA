import type { Template } from "@pdfme/common";
import { generate } from "@pdfme/generator";
import { PDFME_PLUGINS } from "./plugins";
import { loadPdfmeFonts } from "./fonts";
import { resolvePdfmeFields } from "./template-source";
import {
  PDFME_TEMPLATES,
  getPdfmeTemplateDefinition,
} from "./templates";

export function hasPdfmeTemplate(model: string) {
  return Boolean(PDFME_TEMPLATES[model]);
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

  const template: Template = {
    basePdf,
    schemas: resolved.fields,
  };

  /**
   * Field yang ditambahkan dari editor punya nilai awal di `content`.
   * Gabungkan sebagai input default supaya label, tabel, dan gambar baru
   * tetap tercetak walaupun formulir tidak mengirim nilai untuk field itu.
   */
  const defaultContent = Object.fromEntries(
    resolved.fields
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
      } as Record<string, string>,
    ],
    plugins: PDFME_PLUGINS,
    options: { font: fonts },
  });

  return new Blob([bytes.slice().buffer], { type: "application/pdf" });
}
