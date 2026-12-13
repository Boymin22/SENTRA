type SaveSound = "saving" | "success" | "error";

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

/** Bunyi pendek untuk umpan balik simpan; dibuat dengan Web Audio API. */
export function playSaveSound(kind: SaveSound) {
  const context = getContext();
  if (!context) return;

  const play = () => {
    const now = context.currentTime + 0.02;

    if (kind === "saving") {
      tone(context, {
        from: 520,
        to: 760,
        start: now,
        duration: 0.22,
        volume: 0.035,
      });
      tone(context, {
        from: 780,
        to: 920,
        start: now + 0.1,
        duration: 0.2,
        volume: 0.022,
        type: "triangle",
      });
      return;
    }

    if (kind === "success") {
      [659.25, 783.99, 1046.5].forEach((frequency, index) => {
        tone(context, {
          from: frequency,
          start: now + index * 0.08,
          duration: 0.32,
          volume: 0.055,
        });
      });
      tone(context, {
        from: 1568,
        start: now + 0.16,
        duration: 0.45,
        volume: 0.02,
        type: "triangle",
      });
      return;
    }

    tone(context, {
      from: 300,
      to: 190,
      start: now,
      duration: 0.3,
      volume: 0.03,
      type: "sawtooth",
    });
  };

  if (context.state === "suspended") {
    void context.resume().then(play).catch(() => {});
  } else {
    play();
  }
}
