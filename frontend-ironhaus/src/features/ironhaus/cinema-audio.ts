// Synthesized Cinema Web Audio Foley Engine (matches ironhaus-frontend/public/index.html)

class CinemaAudioEngine {
  private ctx: AudioContext | null = null;
  private droneGain: GainNode | null = null;
  private enabled = false;

  isEnabled(): boolean {
    return this.enabled;
  }

  private ensureCtx(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      this.droneGain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 58;
      filt.type = "lowpass";
      filt.frequency.value = 120;
      this.droneGain.gain.value = 0.0001;
      osc.connect(filt);
      filt.connect(this.droneGain);
      this.droneGain.connect(this.ctx.destination);
      osc.start();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      const c = this.ensureCtx();
      if (c && this.droneGain) {
        this.droneGain.gain.setTargetAtTime(0.025, c.currentTime, 0.35);
      }
      this.whoosh();
    } else if (this.ctx && this.droneGain) {
      this.droneGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    }
    return this.enabled;
  }

  whoosh(): void {
    if (!this.enabled) return;
    const c = this.ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.7), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filt = c.createBiquadFilter();
    filt.type = "bandpass";
    filt.Q.value = 1.8;
    filt.frequency.setValueAtTime(140, now);
    filt.frequency.exponentialRampToValueAtTime(520, now + 0.32);
    filt.frequency.exponentialRampToValueAtTime(110, now + 0.68);
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.22);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.68);
    src.connect(filt);
    filt.connect(g);
    g.connect(c.destination);
    src.start(now);
  }

  rackClick(): void {
    if (!this.enabled) return;
    const c = this.ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.11);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  plateThud(): void {
    if (!this.enabled) return;
    const c = this.ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  glassClink(): void {
    if (!this.enabled) return;
    const c = this.ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.09);
    g.gain.setValueAtTime(0.045, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }
}

export const cinemaAudio = new CinemaAudioEngine();
