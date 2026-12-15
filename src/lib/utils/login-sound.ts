export type LoginSound = "tap" | "success" | "error";

export const LOGIN_SOUND_STORAGE_KEY = "sentra_login_sound";

let audioContext: AudioContext | null = null;

function getContext() {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    const AudioContextClass =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;
    try {
      audioContext = new AudioContextClass();
    } catch {
      return null;
    }
  }
  return audioContext;
}

function tone(
  context: AudioContext,
  options: {
    from: number;
    to?: number;
    start: number;
    duration: number;
    volume: number;
    type?: OscillatorType;
  },
) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const { from, to = from, start, duration, volume, type = "sine" } = options;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  if (to !== from) {
    oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

/**
 * Bunyi halaman login: klik lembut saat memverifikasi, arpeggio saat berhasil,
 * dan nada menurun saat gagal. Dibuat langsung lewat Web Audio API sehingga
 * tidak perlu berkas audio tambahan.
 */
export function playLoginSound(kind: LoginSound, enabled = true) {
  if (!enabled) return;

  const context = getContext();
  if (!context) return;

  const play = () => {
    const now = context.currentTime + 0.02;

    if (kind === "tap") {
      tone(context, {
        from: 620,
        to: 880,
        start: now,
        duration: 0.13,
        volume: 0.024,
        type: "triangle",
      });
      return;
    }

    if (kind === "success") {
      tone(context, {
        from: 261.63,
        start: now,
        duration: 0.6,
        volume: 0.018,
      });
      [523.25, 659.25, 783.99].forEach((frequency, index) => {
        tone(context, {
          from: frequency,
          start: now + index * 0.085,
          duration: 0.4,
          volume: 0.05,
        });
      });
      tone(context, {
        from: 1046.5,
        to: 1567.98,
        start: now + 0.27,
        duration: 0.38,
        volume: 0.017,
        type: "triangle",
      });
      return;
    }

    tone(context, {
      from: 320,
      to: 186,
      start: now,
      duration: 0.2,
      volume: 0.032,
      type: "sawtooth",
    });
    tone(context, {
      from: 176,
      to: 122,
      start: now + 0.13,
      duration: 0.24,
      volume: 0.026,
      type: "square",
    });
  };

  if (context.state === "suspended") {
    void context.resume().then(play).catch(() => {});
  } else {
    play();
  }
}
