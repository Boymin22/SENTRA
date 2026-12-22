import type { Template } from "@pdfme/common";

export const PDFME_TEMPLATE_JSON_VERSION = 1;

export type PdfmePages = Template["schemas"];
export type PdfmeField = Template["schemas"][number][number];

/**
 * Template yang disimpan dari editor dev.
 *
 * Base PDF tidak ikut disimpan karena tetap memakai berkas di
 * `public/paper-templates/<model>/base.pdf`. Yang diedit hanya field-nya.
 * `fields` berisi halaman demi halaman (array of arrays). Berkas lama yang
 * masih datar (satu halaman) tetap dibaca sebagai satu halaman.
 */
export interface SavedPdfmeTemplate {
  version: typeof PDFME_TEMPLATE_JSON_VERSION;
  model: string;
  updatedAt: string;
  fields: PdfmePages;
}

export function pdfmeTemplateJsonUrl(model: string) {
  return `/paper-templates/${encodeURIComponent(model)}/template.json`;
}

/** Endpoint aplikasi untuk membaca/menyimpan template format dokumen. */
export function pdfmeTemplateApiUrl(model: string) {
  return `/api/paper-templates/${encodeURIComponent(model)}`;
}

export function isPdfmeField(value: unknown): value is PdfmeField {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  const position = candidate.position as Record<string, unknown> | undefined;

  return (
    typeof candidate.name === "string" &&
    candidate.name.length > 0 &&
    typeof candidate.type === "string" &&
    candidate.type.length > 0 &&
    Boolean(position) &&
    typeof position?.x === "number" &&
    typeof position?.y === "number" &&
    typeof candidate.width === "number" &&
    candidate.width > 0 &&
    typeof candidate.height === "number" &&
    candidate.height > 0
  );
}

/**
 * Terima field datar (satu halaman) maupun berhalaman (array of arrays).
 * Mengembalikan null bila tidak ada field valid sama sekali.
 */
export function normalizePdfmePages(value: unknown): PdfmePages | null {
  if (!Array.isArray(value) || value.length === 0) return null;

  if (value.every((item) => Array.isArray(item))) {
    const pages = value as unknown[][];
    if (!pages.every((page) => page.every(isPdfmeField))) return null;
    if (pages.every((page) => page.length === 0)) return null;
    return pages as PdfmePages;
  }

  if (value.every(isPdfmeField)) {
    return [value as PdfmeField[]];
  }

  return null;
}

export function parseSavedPdfmeTemplate(
  value: unknown,
  model?: string,
): SavedPdfmeTemplate | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Record<string, unknown>;

  if (candidate.version !== PDFME_TEMPLATE_JSON_VERSION) return null;
  if (model && candidate.model !== model) return null;

  const fields = normalizePdfmePages(candidate.fields);
  if (!fields) return null;

  return {
    version: PDFME_TEMPLATE_JSON_VERSION,
    model: typeof candidate.model === "string" ? candidate.model : (model ?? ""),
    updatedAt:
      typeof candidate.updatedAt === "string"
        ? candidate.updatedAt
        : new Date().toISOString(),
    fields,
  };
}
