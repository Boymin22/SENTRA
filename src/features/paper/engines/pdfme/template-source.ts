import type { Template } from "@pdfme/common";
import {
  parseSavedPdfmeTemplate,
  pdfmeTemplateApiUrl,
  pdfmeTemplateJsonUrl,
  type SavedPdfmeTemplate,
} from "./template-json";

type TemplateFields = Template["schemas"];

export type PdfmeTemplateSource = "saved" | "project" | "builtin";

export interface ResolvedPdfmeTemplate {
  fields: TemplateFields;
  source: PdfmeTemplateSource;
}

async function fetchTemplate(
  url: string,
  model: string,
): Promise<SavedPdfmeTemplate | null> {
  try {
    const response = await fetch(url, {
      cache: "no-store",
      credentials: "include",
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as
      | { template?: unknown }
      | unknown;
    const candidate =
      payload && typeof payload === "object" && "template" in payload
        ? (payload as { template?: unknown }).template
        : payload;

    if (!candidate) return null;
    return parseSavedPdfmeTemplate(candidate, model);
  } catch {
    return null;
  }
}

/**
 * Ambil field template yang tersimpan.
 *
 * Urutan prioritas:
 * 1. Template yang diatur lewat Pengaturan > Format Formulir (database).
 * 2. Berkas `public/paper-templates/<model>/template.json` (template proyek).
 * 3. Template bawaan di kode.
 *
 * Kalau semua tidak tersedia atau isinya tidak valid, template bawaan tetap
 * dipakai supaya dokumen tidak pernah gagal hanya karena editor.
 */
export async function resolvePdfmeFields(
  model: string,
  fallback: TemplateFields,
): Promise<ResolvedPdfmeTemplate> {
  const fromDatabase = await fetchTemplate(pdfmeTemplateApiUrl(model), model);
  if (fromDatabase) {
    return { fields: fromDatabase.fields, source: "saved" };
  }

  const fromFile = await fetchTemplate(pdfmeTemplateJsonUrl(model), model);
  if (fromFile) {
    return { fields: fromFile.fields, source: "project" };
  }

  return { fields: fallback, source: "builtin" };
}
