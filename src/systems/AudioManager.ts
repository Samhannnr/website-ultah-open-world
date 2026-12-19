type AudioStateListener = (state: AudioState) => void;

export interface AudioState {
  started: boolean;
  muted: boolean;
  volume: number;
  duckedForVideo: boolean;
  cinematicCalm: boolean;
}

/**
 * Persistent Web Audio synthesizer & sound-effect engine.
 * - Starts background music only after first user interaction
 * - Continues seamlessly across React scene transitions
 * - Ducks/pauses background music automatically when birthday video plays
 */
class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private stepIndex = 0;

  private state: AudioState = {
    started: false,
    muted: false,
    volume: 0.45,
    duckedForVideo: false,
    cinematicCalm: false,
  };

  private listeners = new Set<AudioStateListener>();

  // Gentle pastel music-box melody (C major pentatonic / lullaby feel)
  private readonly melodyNotes = [
    523.25, // C5
    659.25, // E5
    783.99, // G5
    659.25, // E5
    587.33, // D5
    698.46, // F5
    659.25, // E5
    523.25, // C5
    440.0,  // A4
    523.25, // C5
    587.33, // D5
    659.25, // E5
    587.33, // D5
    523.25, // C5
    392.0,  // G4
    523.25, // C5
  ];

  getState(): AudioState {
    return this.state;
  }

  subscribe(listener: AudioStateListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  startOnFirstInteraction(): void {
    this.ensureContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (!this.state.started) {
      this.updateState({ ...this.state, started: true });
      this.startBgmLoop();
    }
    this.playClick();
  }

  toggleMute(): void {
    this.ensureContext();
    this.updateState({ ...this.state, muted: !this.state.muted });
    this.applyGainLevels();
  }

  setVolume(nextVolume: number): void {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    this.ensureContext();
    this.updateState({ ...this.state, volume: clamped });
    this.applyGainLevels();
  }

  setVideoPlaying(playing: boolean): void {
    if (this.state.duckedForVideo === playing) {
      return;
    }
    this.updateState({ ...this.state, duckedForVideo: playing });
    this.applyGainLevels();
  }

  setCinematicMode(calm: boolean): void {
    if (this.state.cinematicCalm === calm) {
      return;
    }
    this.updateState({ ...this.state, cinematicCalm: calm });
    this.applyGainLevels();
    if (this.state.started) {
      if (this.loopTimer !== null) {
        window.clearInterval(this.loopTimer);
        this.loopTimer = null;
      }
      this.startBgmLoop();
    }
  }

  playFootstepSeries(steps = 4, intervalMs = 240): void {
    for (let i = 0; i < steps; i += 1) {
      window.setTimeout(() => {
        this.playFootstep(false);
      }, i * intervalMs);
    }
  }

  playCameraShutter(): void {
    this.playTone(980, 0.04, 'square', 0.11);
    window.setTimeout(() => this.playTone(1320, 0.06, 'sine', 0.14), 45);
  }

  playClick(): void {
    this.playTone(720, 0.06, 'sine', 0.14);
  }

  playFootstep(onWood = false): void {
    this.playTone(onWood ? 210 : 165, 0.045, 'triangle', 0.07);
  }

  playWaterSplash(): void {
    this.playTone(540, 0.08, 'sine', 0.09);
    window.setTimeout(() => this.playTone(680, 0.09, 'sine', 0.07), 50);
  }

  playLocked(): void {
    this.playTone(280, 0.09, 'triangle', 0.14);
    window.setTimeout(() => this.playTone(230, 0.11, 'triangle', 0.12), 70);
  }

  playInteract(): void {
    this.playTone(660, 0.08, 'triangle', 0.18);
    window.setTimeout(() => this.playTone(880, 0.1, 'sine', 0.16), 55);
  }

  playAnimalChirp(): void {
    this.playTone(820, 0.07, 'sine', 0.16);
    window.setTimeout(() => this.playTone(1046, 0.09, 'sine', 0.14), 60);
  }

  playCelebration(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playTone(freq, 0.24, 'triangle', 0.22);
      }, idx * 95);
    });
  }

  private ensureContext(): void {
    if (this.ctx || typeof window === 'undefined') {
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.bgmGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();

    this.bgmGain.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    this.applyGainLevels();
  }

  private applyGainLevels(): void {
    if (!this.ctx || !this.masterGain || !this.bgmGain || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const master = this.state.muted ? 0 : this.state.volume;
    const bgmLevel = this.state.duckedForVideo
      ? 0.02
      : this.state.cinematicCalm
        ? 0.13
        : 0.24;

    this.masterGain.gain.setTargetAtTime(master, now, 0.06);
    this.bgmGain.gain.setTargetAtTime(bgmLevel, now, 0.12);
    this.sfxGain.gain.setTargetAtTime(0.45, now, 0.04);
  }

  private startBgmLoop(): void {
    if (this.loopTimer !== null) {
      return;
    }
    this.playNextMelodyNote();
    const interval = this.state.cinematicCalm ? 860 : 620;
    this.loopTimer = window.setInterval(() => {
      this.playNextMelodyNote();
    }, interval);
  }

  private playNextMelodyNote(): void {
    if (!this.ctx || !this.bgmGain || this.state.muted || this.state.duckedForVideo) {
      return;
    }
    if (this.ctx.state !== 'running') {
      return;
    }

    const freq = this.melodyNotes[this.stepIndex % this.melodyNotes.length];
    this.stepIndex += 1;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.001, now);
    env.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.56);

    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    peakGain: number,
  ): void {
    if (!this.state.started || this.state.muted) {
      return;
    }
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.001, now);
    env.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  private updateState(next: AudioState): void {
    this.state = next;
    for (const listener of this.listeners) {
      listener(next);
    }
  }
}

export const audioManager = new AudioManager();
