let loaded = false;

type PaperState = {
  stampMode?: string;
  customStampDataUrl?: string | null;
};

async function getPaperState(): Promise<PaperState> {
  const { appState } = await import("@/lib/core/state.js");
  return appState as PaperState;
}

/** Sinkronkan mode stempel dari database ke state renderer kertas. */
export async function ensurePaperSettings() {
  if (loaded) return;
  try {
    const state = await getPaperState();
    const response = await fetch("/api/settings", { credentials: "include" });
    if (response.ok) {
      const payload = (await response.json()) as {
        settings?: Record<string, string>;
      };
      const settings = payload.settings ?? {};
      state.stampMode = settings.stamp_mode || "box";
      state.customStampDataUrl = settings.stamp_custom || null;
    }
    loaded = true;
  } catch {
    // Biarkan default renderer (box) bila pengaturan tidak terbaca.
  }
}

/** Terapkan pilihan stempel tanpa menunggu fetch berikutnya. */
export async function setPaperStamp(mode: string, customUrl?: string | null) {
  const state = await getPaperState();
  state.stampMode = mode || "box";
  state.customStampDataUrl = customUrl || null;
  loaded = true;
}
