const MUTE_STORAGE_KEY = 'ctd2_sound_muted_v1';

type MuteListener = (muted: boolean) => void;

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

function loadInitialMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function saveMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = loadInitialMuted();
  private listeners = new Set<MuteListener>();

  // Gentle lo-fi Duel BGM scheduler state
  private bgmRequested = false;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmMasterGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {
          // Will resume automatically on next user gesture
        });
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    ctx: AudioContext,
    options: {
      freq: number;
      endFreq?: number;
      type?: OscillatorType;
      startOffset?: number;
      duration: number;
      peakGain: number;
      attack?: number;
      filterFreq?: number;
      destination?: AudioNode;
    }
  ): void {
    const now = ctx.currentTime + (options.startOffset ?? 0);
    const attack = Math.min(options.attack ?? 0.012, options.duration * 0.4);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = options.type ?? 'sine';
    osc.frequency.setValueAtTime(options.freq, now);
    if (options.endFreq && options.endFreq !== options.freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.endFreq), now + options.duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(options.peakGain, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + options.duration);

    const dest = options.destination ?? ctx.destination;

    if (options.filterFreq) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(options.filterFreq, now);
      filter.Q.setValueAtTime(0.7, now);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(dest);
    osc.start(now);
    osc.stop(now + options.duration + 0.03);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(nextMuted: boolean): void {
    const clean = Boolean(nextMuted);
    if (this.muted === clean) return;
    this.muted = clean;
    saveMuted(clean);

    if (clean) {
      this.teardownBgmLoop();
    } else if (this.bgmRequested) {
      this.launchBgmLoop();
    }

    this.listeners.forEach((fn) => {
      try {
        fn(this.muted);
      } catch {
        // Ignore subscriber errors
      }
    });
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  public subscribe(listener: MuteListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Ultra-soft subtle pop/tick (~35ms, gentle gain) */
  public playClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(ctx, {
      freq: 520,
      endFreq: 680,
      type: 'sine',
      duration: 0.038,
      peakGain: 0.055,
      attack: 0.005,
      filterFreq: 1800,
    });
  }

  /** Bright, pleasant warm 2-note chime bell, gently stepping pitch up per combo (1..6) */
  public playCorrect(combo = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const clamped = Math.max(1, Math.min(6, Math.round(combo || 1)));
    // Gentle pentatonic upward step per combo so it stays musical and exciting
    const semitoneOffsets = [0, 2, 4, 5, 7, 9];
    const ratio = Math.pow(2, semitoneOffsets[clamped - 1] / 12);
    const root = 523.25 * ratio; // C5 base
    const fifth = 659.25 * ratio; // E5 base

    this.playTone(ctx, {
      freq: root,
      type: 'triangle',
      startOffset: 0,
      duration: 0.19,
      peakGain: 0.095,
      attack: 0.01,
      filterFreq: 2400,
    });
    this.playTone(ctx, {
      freq: fifth,
      type: 'sine',
      startOffset: 0.085,
      duration: 0.28,
      peakGain: 0.105,
      attack: 0.01,
      filterFreq: 2800,
    });
  }

  /** Soft, warm low "bụp" thud (never harsh) */
  public playWrong(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(ctx, {
      freq: 185,
      endFreq: 112,
      type: 'sine',
      duration: 0.2,
      peakGain: 0.095,
      attack: 0.008,
      filterFreq: 650,
    });
    this.playTone(ctx, {
      freq: 138,
      endFreq: 96,
      type: 'triangle',
      startOffset: 0.04,
      duration: 0.18,
      peakGain: 0.05,
      attack: 0.01,
      filterFreq: 480,
    });
  }

  /** Uplifting major-7th arpeggio fanfare (~0.8s) for winning a PvP Duel */
  public playVictory(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    // C5 - E5 - G5 - B5 - C6 warm bell arpeggio
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(ctx, {
        freq,
        type: i === notes.length - 1 ? 'sine' : 'triangle',
        startOffset: i * 0.11,
        duration: i === notes.length - 1 ? 0.42 : 0.24,
        peakGain: i === notes.length - 1 ? 0.11 : 0.085,
        attack: 0.012,
        filterFreq: 2800,
      });
    });
  }

  /** Gentle, soft descending 3-note cadence (~0.65s) for losing a duel */
  public playDefeat(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [392.0, 349.23, 293.66]; // G4 -> F4 -> D4
    notes.forEach((freq, i) => {
      this.playTone(ctx, {
        freq,
        type: 'sine',
        startOffset: i * 0.18,
        duration: i === notes.length - 1 ? 0.38 : 0.22,
        peakGain: 0.075,
        attack: 0.015,
        filterFreq: 1200,
      });
    });
  }

  /** Warm triumphant celebratory chord/arpeggio (~1.1s) for stage completion, rank-up, chest, or Promo Outro */
  public playGlory(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Warm Fmaj9 -> Cmaj9 sparkle chime
    const arp = [392.0, 523.25, 659.25, 783.99, 1046.5];
    arp.forEach((freq, i) => {
      this.playTone(ctx, {
        freq,
        type: 'triangle',
        startOffset: i * 0.095,
        duration: 0.45,
        peakGain: 0.075,
        attack: 0.015,
        filterFreq: 2600,
      });
    });
    // Soft warm sustained chord tail
    const chord = [523.25, 659.25, 783.99];
    chord.forEach((freq) => {
      this.playTone(ctx, {
        freq,
        type: 'sine',
        startOffset: 0.42,
        duration: 0.68,
        peakGain: 0.055,
        attack: 0.04,
        filterFreq: 2000,
      });
    });
  }

  /** Smooth filtered air-sweep (~0.28s) for Promo Video scene transitions */
  public playWhoosh(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const duration = 0.28;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i += 1) {
        data[i] = (Math.random() * 2 - 1) * 0.45;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.4, ctx.currentTime);
      filter.frequency.setValueAtTime(320, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1650, ctx.currentTime + duration * 0.55);
      filter.frequency.exponentialRampToValueAtTime(480, ctx.currentTime + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(ctx.currentTime);
      noise.stop(ctx.currentTime + duration + 0.02);
    } catch {
      // Ignore if buffer creation fails
    }
  }

  /** Gentle lo-fi/ambient rhythmic background loop (~15% volume so SFX cut through cleanly) */
  public startDuelBGM(): void {
    this.bgmRequested = true;
    if (this.muted) return;
    if (this.bgmTimer !== null) return;
    this.launchBgmLoop();
  }

  public stopDuelBGM(): void {
    this.bgmRequested = false;
    this.teardownBgmLoop();
  }

  private launchBgmLoop(): void {
    if (typeof window === 'undefined' || this.bgmTimer !== null || this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.16, ctx.currentTime);
    master.connect(ctx.destination);
    this.bgmMasterGain = master;

    // 4-bar gentle lo-fi chord progression (Cmaj7 -> Am7 -> Fmaj7 -> G6)
    const progression: number[][] = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63],
    ];
    const melodyNotes = [523.25, 659.25, 587.33, 493.88, 440.0, 523.25, 392.0, 440.0];

    const playStep = () => {
      if (!this.bgmRequested || this.muted) {
        this.teardownBgmLoop();
        return;
      }
      const activeCtx = this.ensureContext();
      if (!activeCtx || !this.bgmMasterGain) return;

      const step = this.bgmStep;
      const chordIdx = Math.floor(step / 4) % progression.length;
      const beatInBar = step % 4;

      // Soft warm electric-piano pad on beat 0 of each bar
      if (beatInBar === 0) {
        const chord = progression[chordIdx];
        chord.forEach((freq, idx) => {
          this.playTone(activeCtx, {
            freq,
            type: 'sine',
            startOffset: idx * 0.02,
            duration: 1.85,
            peakGain: 0.075,
            attack: 0.08,
            filterFreq: 1100,
            destination: this.bgmMasterGain!,
          });
        });
      }

      // Gentle soft sub-pulse on beats 0 and 2
      if (beatInBar === 0 || beatInBar === 2) {
        this.playTone(activeCtx, {
          freq: 110,
          endFreq: 58,
          type: 'sine',
          duration: 0.14,
          peakGain: 0.11,
          attack: 0.006,
          filterFreq: 260,
          destination: this.bgmMasterGain,
        });
      }

      // Light lo-fi pluck accent on off-beats
      if (beatInBar === 1 || beatInBar === 3) {
        const note = melodyNotes[step % melodyNotes.length];
        this.playTone(activeCtx, {
          freq: note,
          type: 'triangle',
          duration: 0.28,
          peakGain: 0.055,
          attack: 0.015,
          filterFreq: 1500,
          destination: this.bgmMasterGain,
        });
      }

      this.bgmStep += 1;
    };

    playStep();
    this.bgmTimer = window.setInterval(playStep, 520);
  }

  private teardownBgmLoop(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.bgmMasterGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.bgmMasterGain.gain.cancelScheduledValues(now);
        this.bgmMasterGain.gain.setTargetAtTime(0.0001, now, 0.05);
      } catch {
        // Ignore teardown errors
      }
      this.bgmMasterGain = null;
    }
  }
}

export const soundEngine = new SoundEngine();
