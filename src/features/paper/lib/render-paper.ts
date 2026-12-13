import type { PaperTemplate, RenderPaperInput } from "../types";
import {
  findPsppTemplate,
  loadPsppPayload,
} from "./pspp-data-client";
import { ensurePaperSettings } from "./paper-settings";

type PaperWindow = Window & {
  escapeHtmlText?: (value: unknown) => string;
  isPsppModel?: (code: string) => boolean;
  getPsppTemplate?: (code: string) => PaperTemplate | undefined;
  PSPP_SHARED_CSS?: string;
};

function escapeHtmlText(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isPsppModel(code: string) {
  return /^PSPP\d+$/.test(String(code || ""));
}

async function applyStamp(html: string) {
  if (!html) return html;
  await ensurePaperSettings();
  try {
    const { terapkanStempelPadaHTML } = await import(
      "@/lib/core/evidence-stamp.js"
    );
    return terapkanStempelPadaHTML(html);
  } catch {
    return html;
  }
}

/**
 * Renderer PSPP lama hanya mengisi span `.pspp-field`. Sebagian kolom
 * (mis. nama pemohon) memakai `.pspp-blank`, jadi nilai dari form perlu
 * ditempelkan ke semua `[data-field]` yang punya nilai.
 */
function fillPsppFields(html: string, data: Record<string, unknown>) {
  try {
    const doc = new DOMParser().parseFromString(
      `<div id="__pspp_wrap">${html}</div>`,
      "text/html",
    );
    doc.querySelectorAll<HTMLElement>("[data-field]").forEach((element) => {
      const key = element.getAttribute("data-field") || "";
      if (!key || !(key in data)) return;
      const value = data[key];
      if (value === undefined || value === null) return;
      const text = String(value);
      if (!text.trim()) return;
      element.textContent = text;
    });
    const wrapper = doc.getElementById("__pspp_wrap");
    return wrapper ? wrapper.innerHTML : html;
  } catch {
    return html;
  }
}

/**
 * Render HTML kertas F4 / PSPP.
 *
 * Tahap ini memakai bridge ke renderer lama agar tampilan dan snapshot
 * arsip lama tetap identik. Renderer murni akan dipindahkan ke
 * `features/paper/renderers` pada tahap berikutnya.
 */
export async function renderPaperHTML({
  model,
  data = {},
  html,
}: RenderPaperInput): Promise<string> {
  if (html && html.trim()) {
    return applyStamp(html);
  }

  const paperWindow = window as PaperWindow;
  paperWindow.escapeHtmlText ??= escapeHtmlText;
  paperWindow.isPsppModel ??= isPsppModel;

  if (isPsppModel(model)) {
    const payload = await loadPsppPayload();
    paperWindow.PSPP_SHARED_CSS = payload.sharedCss;
    paperWindow.getPsppTemplate = (code) =>
      findPsppTemplate(payload, code);
  }

  const modelB = await import("@/lib/core/forms-model-b.js");
  const rendered = modelB.bersihkanKataSimulasi(
    modelB.generateOfficialDocumentHTML(String(model), data),
  );
  const finalHtml = isPsppModel(model) ? fillPsppFields(rendered, data) : rendered;

  return applyStamp(finalHtml);
}
