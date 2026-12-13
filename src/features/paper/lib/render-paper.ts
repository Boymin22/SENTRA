import type { RenderPaperInput } from "../types";
import {
  findPsppTemplate,
  loadPsppPayload,
} from "./pspp-data-client";
import { ensurePaperSettings, getPaperStampSettings } from "./paper-settings";
import { generateOfficialDocumentHTML } from "../renderers/f4";
import { renderPsppDocument } from "../renderers/pspp";
import { terapkanStempelPadaHTML } from "../renderers/stamp";

function isPsppModel(code: string) {
  return /^PSPP\d+$/.test(String(code || ""));
}

async function applyStamp(html: string) {
  if (!html) return html;
  await ensurePaperSettings();
  const { mode, customUrl } = getPaperStampSettings();
  return terapkanStempelPadaHTML(html, { mode, customUrl });
}

/**
 * Render HTML kertas F4 / PSPP memakai renderer milik aplikasi React.
 *
 * Snapshot arsip yang sudah tersimpan dipakai apa adanya (hanya stempel
 * disesuaikan), sehingga ketikan manual petugas tidak hilang.
 */
export async function renderPaperHTML({
  model,
  data = {},
  html,
}: RenderPaperInput): Promise<string> {
  if (html && html.trim()) {
    return applyStamp(html);
  }

  if (isPsppModel(model)) {
    const payload = await loadPsppPayload();
    const rendered = renderPsppDocument(model, data, {
      template: findPsppTemplate(payload, model),
      sharedCss: payload.sharedCss,
    });
    return applyStamp(rendered);
  }

  const rendered = generateOfficialDocumentHTML(
    String(model),
    data as Record<string, any>,
  );
  return applyStamp(rendered);
}
