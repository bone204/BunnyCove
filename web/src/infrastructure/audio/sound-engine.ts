import { StorageKeys } from "../constants/defaults";
import { SoundDefaults } from "../constants/game.constants";

type Waveform = OscillatorType;

interface ToneOptions {
  from: number;
  to?: number;
  duration: number;
  type?: Waveform;
  volume?: number;
  delay?: number;
}

/**
 * Lightweight Web Audio synthesizer producing cute tactile game sounds
 * without shipping any audio assets.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private initialized = false;
  private listeners = new Set<(muted: boolean) => void>();

  private ensureInit(): void {
    if (this.initialized || typeof window === "undefined") return;
    this.initialized = true;
    try {
      this.muted = localStorage.getItem(StorageKeys.soundMuted) === "1";
    } catch {
      this.muted = false;
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  isMuted(): boolean {
    this.ensureInit();
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.ensureInit();
    this.muted = muted;
    try {
      localStorage.setItem(StorageKeys.soundMuted, muted ? "1" : "0");
    } catch {
      // Ignore storage failures
    }
    this.listeners.forEach((listener) => listener(muted));
  }

  onMutedChange(listener: (muted: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private tone({ from, to, duration, type = "sine", volume = 1, delay = 0 }: ToneOptions): void {
    if (this.isMuted()) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const peak = SoundDefaults.masterVolume * volume;

    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    if (to) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.012, duration / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  /** Chunky wooden "pop" when a piece lands; Carrot X is warmer, Berry O is brighter. */
  playPlace(symbol: "X" | "O"): void {
    if (symbol === "X") {
      this.tone({ from: 540, to: 210, duration: 0.14, type: "triangle", volume: 1 });
      this.tone({ from: 1180, to: 880, duration: 0.06, type: "sine", volume: 0.35, delay: 0.015 });
    } else {
      this.tone({ from: 760, to: 300, duration: 0.13, type: "triangle", volume: 0.95 });
      this.tone({ from: 1560, to: 1960, duration: 0.09, type: "sine", volume: 0.3, delay: 0.04 });
    }
  }

  playHover(): void {
    this.tone({ from: 1400, to: 1500, duration: 0.03, type: "sine", volume: 0.08 });
  }

  playTick(): void {
    this.tone({ from: 1250, duration: 0.05, type: "sine", volume: 0.35 });
  }

  playStart(): void {
    [392, 523, 659].forEach((freq, idx) =>
      this.tone({ from: freq, to: freq * 1.02, duration: 0.16, type: "triangle", volume: 0.7, delay: idx * 0.08 })
    );
  }

  playWin(): void {
    [523, 659, 784, 1046, 1318].forEach((freq, idx) =>
      this.tone({ from: freq, duration: 0.22, type: "triangle", volume: 0.8, delay: idx * 0.09 })
    );
    this.tone({ from: 2093, to: 2637, duration: 0.4, type: "sine", volume: 0.25, delay: 0.48 });
  }

  playLose(): void {
    [523, 440, 349].forEach((freq, idx) =>
      this.tone({ from: freq, to: freq * 0.94, duration: 0.24, type: "sine", volume: 0.6, delay: idx * 0.14 })
    );
  }

  playMessage(): void {
    this.tone({ from: 880, duration: 0.07, type: "sine", volume: 0.45 });
    this.tone({ from: 1320, duration: 0.09, type: "sine", volume: 0.4, delay: 0.07 });
  }

  playSticker(): void {
    this.tone({ from: 260, to: 720, duration: 0.18, type: "sine", volume: 0.7 });
    this.tone({ from: 720, to: 480, duration: 0.12, type: "sine", volume: 0.45, delay: 0.17 });
  }

  playError(): void {
    this.tone({ from: 220, to: 170, duration: 0.16, type: "square", volume: 0.18 });
  }
}

export const soundEngine = new SoundEngine();
