/**
 * Synthesized Web Audio Holiday Engine:
 * - 3 Switchable Christmas Music-Box Melodies
 * - Subtle Hearth Crackle Ambience
 * - Realistic Oak-Floor & Wool-Rug Footsteps synced to first-person walking stride
 * - Porcelain Cocoa Clink, Champagne Pop, Grandfather Clock Chime, & Rapid Bell Combo Scale
 */
const TRACKS = [
  {
    name: '平安夜 · Silent Night',
    tempoMs: 430,
    notes: [
      [392.0, 1.5], [440.0, 0.5], [392.0, 1.0], [329.63, 2.5],
      [392.0, 1.5], [440.0, 0.5], [392.0, 1.0], [329.63, 2.5],
      [587.33, 2.0], [587.33, 1.0], [493.88, 2.5],
      [523.25, 2.0], [523.25, 1.0], [392.0, 2.5],
    ],
  },
  {
    name: '铃儿响叮当 · Jingle Bells',
    tempoMs: 260,
    notes: [
      [659.25, 1], [659.25, 1], [659.25, 2],
      [659.25, 1], [659.25, 1], [659.25, 2],
      [659.25, 1], [783.99, 1], [523.25, 1.5], [587.33, 0.5], [659.25, 3],
      [698.46, 1], [698.46, 1], [698.46, 1.5], [698.46, 0.5],
      [698.46, 1], [659.25, 1], [659.25, 1], [659.25, 1],
      [587.33, 1], [587.33, 1], [659.25, 1], [587.33, 2], [783.99, 2],
    ],
  },
  {
    name: '圣诞祝福 · We Wish You',
    tempoMs: 300,
    notes: [
      [392.0, 1], [523.25, 1], [523.25, 0.5], [587.33, 0.5], [523.25, 0.5], [493.88, 0.5],
      [440.0, 1], [440.0, 1], [440.0, 1],
      [587.33, 1], [587.33, 0.5], [659.25, 0.5], [587.33, 0.5], [523.25, 0.5],
      [493.88, 1], [392.0, 1], [392.0, 1],
      [659.25, 1], [659.25, 0.5], [698.46, 0.5], [659.25, 0.5], [587.33, 0.5],
      [523.25, 1], [440.0, 1], [392.0, 0.5], [392.0, 0.5],
      [440.0, 1], [587.33, 1], [493.88, 1], [523.25, 2.5],
    ],
  },
];

const COMBO_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];

export class HolidayAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.sfxUnlocked = false;
    this.musicTimer = null;
    this.crackleNode = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.trackIdx = 0;
    this.noteIdx = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.35;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.45;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.sfxUnlocked = true;
    return true;
  }

  // Allow subtle footsteps & click SFX once user interacts even if BGM is off
  unlockSfx() {
    if (!this.sfxUnlocked) {
      try {
        this.ensureContext();
      } catch (_) {}
    }
  }

  toggle() {
    if (this.enabled) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  cycleTrack() {
    this.trackIdx = (this.trackIdx + 1) % TRACKS.length;
    this.noteIdx = 0;
    if (!this.enabled) {
      this.start();
    } else {
      if (this.musicTimer) clearTimeout(this.musicTimer);
      this.scheduleNextNote();
    }
    return TRACKS[this.trackIdx].name;
  }

  start() {
    if (!this.ensureContext()) return;
    this.enabled = true;
    this.startHearthAmbience();
    this.scheduleNextNote();
  }

  stop() {
    this.enabled = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.crackleNode) {
      try {
        this.crackleNode.stop();
      } catch (_) {}
      this.crackleNode = null;
    }
  }

  startHearthAmbience() {
    if (!this.ctx || this.crackleNode) return;
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      let sample = last * 1.4;
      if (Math.random() < 0.0005) sample += (Math.random() - 0.5) * 0.45;
      data[i] = sample;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.16;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start();
    this.crackleNode = src;
  }

  playCelestaTone(freq, durSec = 1.6, volume = 0.14, forceSfx = false) {
    if (!this.ctx) return;
    if (!this.enabled && !forceSfx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const oscHarm = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    oscHarm.type = 'triangle';
    oscHarm.frequency.setValueAtTime(freq * 2, now);

    const harmGain = this.ctx.createGain();
    harmGain.gain.value = 0.16;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durSec);

    osc.connect(gain);
    oscHarm.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(forceSfx ? this.sfxGain : this.masterGain);

    osc.start(now);
    oscHarm.start(now);
    osc.stop(now + durSec + 0.05);
    oscHarm.stop(now + durSec + 0.05);
  }

  /**
   * Realistic synthesized footstep on French Oak hardwood vs. Plush Persian Wool Rug!
   */
  playFootstep(onRug = false) {
    if (!this.ctx || !this.sfxUnlocked) return;
    const now = this.ctx.currentTime;

    // 1. Low heel thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const startFreq = onRug ? 88 + Math.random() * 14 : 138 + Math.random() * 22;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.085);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(onRug ? 0.11 : 0.18, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.12);

    // 2. Short filtered noise tap for hardwood shoe-sole crispness or soft rug brush
    const len = Math.floor(this.ctx.sampleRate * 0.06);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (onRug ? 950 : 480));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = onRug ? 520 : 1250;
    filter.Q.value = onRug ? 0.9 : 1.8;

    const nGain = this.ctx.createGain();
    nGain.gain.value = onRug ? 0.07 : 0.14;

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.sfxGain);
    noise.start(now);
  }

  playPorcelainClink() {
    this.unlockSfx();
    this.playCelestaTone(1960, 0.38, 0.14, true);
    setTimeout(() => this.playCelestaTone(2480, 0.45, 0.11, true), 45);
  }

  playChampagnePop() {
    this.unlockSfx();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Cork pop
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.055);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
    // Sparkling fizz shimmer
    setTimeout(() => this.playMagicSparkle(true), 80);
  }

  playClockChime() {
    this.unlockSfx();
    // Westminster estate grandfather clock chime motif
    [659.25, 523.25, 587.33, 392.0].forEach((f, idx) => {
      setTimeout(() => this.playCelestaTone(f, 2.1, 0.18, true), idx * 420);
    });
  }

  /**
   * Warm vintage steam-train twin-tone whistle ("Toot-toot!")
   */
  playTrainWhistle() {
    this.unlockSfx();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const blow = (startOffset, dur) => {
      [587.33, 739.99, 880.0].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + startOffset);
        g.gain.setValueAtTime(0.001, now + startOffset);
        g.gain.linearRampToValueAtTime(0.065 / (i + 1), now + startOffset + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + startOffset + dur);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + dur + 0.04);
      });
    };
    blow(0, 0.28);
    blow(0.36, 0.55);
  }

  /**
   * Dreamy ascending shimmer when toggling Magic Zero-Gravity Float
   */
  playZeroGravityWhoosh(entering = true) {
    this.unlockSfx();
    const notes = entering
      ? [392, 493.88, 587.33, 783.99, 987.77, 1174.66]
      : [1174.66, 987.77, 783.99, 587.33, 493.88, 392];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playCelestaTone(f, 1.3, 0.1, true), idx * 65);
    });
  }

  scheduleNextNote() {
    if (!this.enabled) return;
    const track = TRACKS[this.trackIdx];
    const [freq, beats] = track.notes[this.noteIdx % track.notes.length];
    this.playCelestaTone(freq, beats * 0.55 + 0.75, 0.12);
    this.noteIdx++;
    this.musicTimer = setTimeout(() => this.scheduleNextNote(), beats * track.tempoMs);
  }

  playBellJingle(combo = 1) {
    this.unlockSfx();
    const base = COMBO_SCALE[Math.min(combo, COMBO_SCALE.length - 1)];
    [base, base * 1.25, base * 1.5].forEach((f, idx) => {
      setTimeout(() => this.playCelestaTone(f, 0.8, 0.13, true), idx * 55);
    });
  }

  playMagicSparkle(forceSfx = true) {
    this.unlockSfx();
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      setTimeout(() => this.playCelestaTone(f, 1.2, 0.11, forceSfx), idx * 60);
    });
  }
}
