import type { Template } from "@pdfme/common";

export const PDFME_TEMPLATE_JSON_VERSION = 1;

/**
 * Template yang disimpan dari editor dev.
 *
 * Base PDF tidak ikut disimpan karena tetap memakai berkas di
 * `public/paper-templates/<model>/base.pdf`. Yang diedit hanya field-nya.
 */
export interface SavedPdfmeTemplate {
  version: typeof PDFME_TEMPLATE_JSON_VERSION;
  model: string;
  updatedAt: string;
  fields: Template["schemas"][number];
}

export function pdfmeTemplateJsonUrl(model: string) {
  return `/paper-templates/${encodeURIComponent(model)}/template.json`;
}

/** Endpoint dev untuk menyimpan template hasil editor. */
export function pdfmeTemplateSaveUrl(model: string) {
  return `/api/dev/paper-templates/${encodeURIComponent(model)}`;
}

export function isPdfmeFields(value: unknown): value is SavedPdfmeTemplate["fields"] {
  if (!Array.isArray(value) || value.length === 0) return false;

  return value.every((field) => {
    if (!field || typeof field !== "object") return false;
    const candidate = field as Record<string, unknown>;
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
  });
}

export function parseSavedPdfmeTemplate(
  value: unknown,
  model?: string,
): SavedPdfmeTemplate | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Record<string, unknown>;

  if (candidate.version !== PDFME_TEMPLATE_JSON_VERSION) return null;
  if (model && candidate.model !== model) return null;
  if (!isPdfmeFields(candidate.fields)) return null;

  return {
    version: PDFME_TEMPLATE_JSON_VERSION,
    model: typeof candidate.model === "string" ? candidate.model : (model ?? ""),
    updatedAt:
      typeof candidate.updatedAt === "string"
        ? candidate.updatedAt
        : new Date().toISOString(),
    fields: candidate.fields,
  };
}
