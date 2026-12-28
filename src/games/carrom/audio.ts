/**
 * Synthesized Web Audio API Sound Engine for TrueDeal Royal Carrom Pro
 * Zero external audio files — every clack, flick, thud, rattle, and fanfare
 * is generated procedurally in real time with dynamic velocity scaling.
 */

class CarromAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted: boolean = false;
  private lastClackAt: number = 0;
  private lastWallAt: number = 0;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.buildNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * 0.5);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  /** Wooden coin-to-coin clack scaled by collision velocity (0..1) */
  public playCoinClack(intensity: number, isHeavyStriker = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - this.lastClackAt < 0.018) return;
    this.lastClackAt = now;

    const v = Math.max(0.08, Math.min(1, intensity));
    const gainMaster = ctx.createGain();
    gainMaster.gain.setValueAtTime(v * (isHeavyStriker ? 0.36 : 0.28), now);
    gainMaster.gain.exponentialRampToValueAtTime(0.0008, now + 0.065);
    gainMaster.connect(ctx.destination);

    // Hardwood body resonance
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const baseFreq = isHeavyStriker ? 620 + Math.random() * 90 : 980 + Math.random() * 190;
    osc.frequency.setValueAtTime(baseFreq * (0.9 + v * 0.25), now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.42, now + 0.048);
    osc.connect(gainMaster);
    osc.start(now);
    osc.stop(now + 0.065);

    // Crisp transient click
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(isHeavyStriker ? 1850 : 2850, now);
      bp.Q.setValueAtTime(3.2, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(v * 0.22, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.028);
    }
  }

  /** Striker finger-flick + boric-powder glide whoosh */
  public playStrikerFlick(power: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const p = Math.max(0.15, Math.min(1, power));

    // Flick pop
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240 + p * 180, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24 * p, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);

    // Soft glide whoosh
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900 + p * 1400, now);
      filter.frequency.exponentialRampToValueAtTime(400, now + 0.16);
      filter.Q.setValueAtTime(1.8, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.12 * p, now + 0.02);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      src.connect(filter);
      filter.connect(ng);
      ng.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.18);
    }
  }

  /** Deep rubberized rosewood rail cushion thud */
  public playCushionThud(intensity: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - this.lastWallAt < 0.024) return;
    this.lastWallAt = now;

    const v = Math.max(0.1, Math.min(1, intensity));
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165 + v * 45, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.09);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28 * v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.105);

    // Subtle hardwood knock
    const knock = ctx.createOscillator();
    knock.type = 'triangle';
    knock.frequency.setValueAtTime(410, now);
    knock.frequency.exponentialRampToValueAtTime(190, now + 0.032);
    const kg = ctx.createGain();
    kg.gain.setValueAtTime(0.12 * v, now);
    kg.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    knock.connect(kg);
    kg.connect(ctx.destination);
    knock.start(now);
    knock.stop(now + 0.04);
  }

  /** Wooden rim drop + woven net rattle (+ royal chime for Queen) */
  public playPocketDrop(isQueen = false, isStriker = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Initial rim clack
    const rim = ctx.createOscillator();
    rim.type = 'triangle';
    rim.frequency.setValueAtTime(isStriker ? 320 : 520, now);
    rim.frequency.exponentialRampToValueAtTime(135, now + 0.08);
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.24, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    rim.connect(rg);
    rg.connect(ctx.destination);
    rim.start(now);
    rim.stop(now + 0.095);

    // Net pocket thump & soft rattle
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(680, now + 0.04);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.setValueAtTime(0.16, now + 0.045);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(ctx.destination);
      src.start(now + 0.04);
      src.stop(now + 0.23);
    }

    if (isQueen) {
      this.playHarmonicChime([523.25, 659.25, 783.99, 1046.5], 0.075, 0.14);
    } else if (!isStriker) {
      this.playHarmonicChime([587.33, 880], 0.055, 0.075);
    }
  }

  public playQueenCovered(): void {
    this.playHarmonicChime([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.08, 0.16);
  }

  public playFoulBuzzer(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [196, 185];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.09 : 0.07, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    });
  }

  public playReturnCoin(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.09);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playVictoryFanfare(): void {
    this.playHarmonicChime([392.0, 523.25, 659.25, 783.99, 1046.5], 0.1, 0.18, 0.52);
  }

  private playHarmonicChime(
    notes: number[],
    stepSec: number,
    volume: number,
    sustainSec = 0.38
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const start = now + i * stepSec;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(volume, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, start + sustainSec);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + sustainSec + 0.02);
    });
  }
}

export const carromAudio = new CarromAudioEngine();
