export interface StampOptions {
  mode?: string;
  customUrl?: string | null;
}

let loaded = false;

const paperState: Required<StampOptions> = {
  mode: "box",
  customUrl: null,
};

/** Pengaturan stempel yang dipakai renderer kertas saat ini. */
export function getPaperStampSettings(): Required<StampOptions> {
  return paperState;
}

/** Sinkronkan mode stempel dari database ke renderer kertas. */
export async function ensurePaperSettings() {
  if (loaded) return;
  try {
    const response = await fetch("/api/settings", { credentials: "include" });
    if (response.ok) {
      const payload = (await response.json()) as {
        settings?: Record<string, string>;
      };
      const settings = payload.settings ?? {};
      paperState.mode = settings.stamp_mode || "box";
      paperState.customUrl = settings.stamp_custom || null;
    }
    loaded = true;
  } catch {
    // Biarkan default renderer (box) bila pengaturan tidak terbaca.
  }
}

/** Terapkan pilihan stempel tanpa menunggu fetch berikutnya. */
export function setPaperStamp(mode: string, customUrl?: string | null) {
  paperState.mode = mode || "box";
  paperState.customUrl = customUrl || null;
  loaded = true;
}
