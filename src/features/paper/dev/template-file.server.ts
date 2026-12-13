import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Template } from "@pdfme/common";
import {
  PDFME_TEMPLATE_JSON_VERSION,
  type SavedPdfmeTemplate,
} from "@/features/paper/engines/pdfme/template-json";

function templatePath(model: string) {
  return path.join(
    process.cwd(),
    "public",
    "paper-templates",
    model,
    "template.json",
  );
}

/**
 * Tulis template hasil editor ke folder public.
 *
 * Modul ini hanya diimpor secara dinamis oleh route dev, sehingga build
 * produksi Cloudflare tidak memuat `node:fs` saat modul route dimuat.
 */
export async function saveDevTemplate(
  model: string,
  fields: Template["schemas"][number],
) {
  const updatedAt = new Date().toISOString();
  const payload: SavedPdfmeTemplate = {
    version: PDFME_TEMPLATE_JSON_VERSION,
    model,
    updatedAt,
    fields,
  };

  await mkdir(path.dirname(templatePath(model)), { recursive: true });
  await writeFile(
    templatePath(model),
    `${JSON.stringify(payload, null, 2)}\n`,
    "utf8",
  );

  return { fields: fields.length, updatedAt };
}

export async function deleteDevTemplate(model: string) {
  try {
    await unlink(templatePath(model));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") throw error;
  }
}
