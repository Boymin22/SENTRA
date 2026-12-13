import type { PaperTemplate, PsppPayload } from "../types";

let payloadPromise: Promise<PsppPayload> | null = null;

/** Ambil template PSPP sekali, lalu cache di memori. */
export async function loadPsppPayload(): Promise<PsppPayload> {
  if (!payloadPromise) {
    payloadPromise = fetch("/api/pspp", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Gagal memuat blangko PSPP.");
        }
        return (await response.json()) as PsppPayload;
      })
      .catch((error) => {
        payloadPromise = null;
        throw error;
      });
  }
  return payloadPromise;
}

export function findPsppTemplate(
  payload: PsppPayload,
  code: string,
): PaperTemplate | undefined {
  return payload.templates.find((template) => template.code === code);
}
