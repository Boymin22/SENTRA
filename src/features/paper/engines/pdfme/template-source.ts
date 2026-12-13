import type { Template } from "@pdfme/common";
import {
  parseSavedPdfmeTemplate,
  pdfmeTemplateJsonUrl,
} from "./template-json";

type TemplateFields = Template["schemas"][number];

export interface ResolvedPdfmeTemplate {
  fields: TemplateFields;
  source: "project" | "builtin";
}

/**
 * Ambil field template yang tersimpan dari editor bila ada.
 *
 * Kalau berkas belum ada atau isinya tidak valid, template bawaan di kode
 * tetap dipakai supaya dokumen tidak pernah gagal hanya karena editor.
 */
export async function resolvePdfmeFields(
  model: string,
  fallback: TemplateFields,
): Promise<ResolvedPdfmeTemplate> {
  try {
    const response = await fetch(pdfmeTemplateJsonUrl(model), {
      cache: "no-store",
      credentials: "include",
    });
    if (!response.ok) return { fields: fallback, source: "builtin" };

    const saved = parseSavedPdfmeTemplate(await response.json(), model);
    if (!saved) return { fields: fallback, source: "builtin" };

    return { fields: saved.fields, source: "project" };
  } catch {
    return { fields: fallback, source: "builtin" };
  }
}
