// Twin Postcards — tiny WebAudio synth. No audio files, everything is
// oscillators and filtered noise created on the first user gesture.
export class SoundBox {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, at, dur, type = 'sine', vol = 0.25) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t0 = ctx.currentTime + at;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  found(combo = 1) { // bright two-note chime, rises with the combo
    const base = 660 * Math.pow(1.059, Math.min(combo - 1, 7));
    this.tone(base, 0, 0.22, 'sine', 0.28);
    this.tone(base * 1.5, 0.07, 0.3, 'sine', 0.24);
    this.tone(base * 2, 0.14, 0.34, 'triangle', 0.14);
  }

  miss() { // low buzz
    this.tone(140, 0, 0.28, 'sawtooth', 0.16);
    this.tone(98, 0.02, 0.3, 'square', 0.1);
  }

  hint() { this.tone(1046, 0, 0.18, 'triangle', 0.18); this.tone(1568, 0.1, 0.24, 'triangle', 0.14); }
  click() { this.tone(520, 0, 0.07, 'triangle', 0.12); }

  win() { // little postcard-fanfare arpeggio
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
      this.tone(f, i * 0.11, 0.42, 'triangle', 0.22));
  }

  fail() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, i * 0.16, 0.4, 'triangle', 0.2));
  }
}
