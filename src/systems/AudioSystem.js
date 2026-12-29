/**
 * Áudio 100% sintetizado com WebAudio: nenhum arquivo para baixar e nenhum direito autoral.
 * O contexto só nasce depois de um toque, como o Safari exige.
 */
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

const MUSIC = {
  convite: { notes: [62, 65, 69, 72, 74, 77], beat: 0.62, type: 'sine' },
  floresta: { notes: [57, 60, 64, 67, 69, 72, 76], beat: 0.7, type: 'sine' },
  taverna: { notes: [60, 64, 67, 69, 72, 74, 76], beat: 0.34, type: 'triangle' },
  biblioteca: { notes: [60, 64, 67, 71, 74, 76], beat: 0.8, type: 'sine' },
  mansao: { notes: [57, 58, 62, 64, 68, 69], beat: 1.05, type: 'sine' },
  tesouro: { notes: [65, 69, 72, 76, 77, 81], beat: 0.5, type: 'sine' },
};

export class AudioSystem {
  ctx = null;
  on = false;
  scene = null;
  nodes = [];

  constructor() {
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend().catch(() => {});
      else if (this.on) this.ctx.resume().catch(() => {});
    });
    // iOS interrompe o áudio em ligações e trocas de app; o próximo toque o retoma.
    document.addEventListener('pointerup', () => {
      if (this.on && this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    });
  }

  /** Precisa ser chamado de dentro de um gesto da visitante. */
  toggle(on = !this.on) {
    if (on && !this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      try {
        this.ctx = new Ctx();
      } catch {
        return false;
      }
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 2;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    this.on = on;
    if (!this.ctx) return on;
    if (on) this.ctx.resume().catch(() => {});
    this.master.gain.setTargetAtTime(on ? 0.75 : 0, this.ctx.currentTime, 0.15);
    if (on) this.#startScene();
    else this.#stopScene();
    return on;
  }

  // ── blocos básicos ──
  #noise(freq, q, type = 'bandpass', loop = false) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = loop;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.value = 0;
    src.connect(f).connect(g).connect(this.master);
    return { src, f, g };
  }
  #burst(freq, q, vol, dur, { type, at = 0, to } = {}) {
    const t = this.ctx.currentTime + at;
    const n = this.#noise(freq, q, type);
    n.g.gain.setValueAtTime(0.0001, t);
    n.g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.15);
    n.g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (to) {
      n.f.frequency.setValueAtTime(freq, t);
      n.f.frequency.exponentialRampToValueAtTime(to, t + dur);
    }
    n.src.start(t, Math.random());
    n.src.stop(t + dur + 0.05);
  }
  #tone(freq, vol, dur, { type = 'sine', at = 0, to, attack = 0.01 } = {}) {
    const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  #meow(base, dur, vol) {
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(base * 0.8, t);
    o.frequency.linearRampToValueAtTime(base * 1.35, t + dur * 0.3);
    o.frequency.linearRampToValueAtTime(base * 0.75, t + dur);
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 3.5;
    f.frequency.setValueAtTime(700, t);
    f.frequency.linearRampToValueAtTime(1900, t + dur * 0.35);
    f.frequency.linearRampToValueAtTime(600, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  sfx(name, arg = 0) {
    if (!this.on || !this.ctx || this.ctx.state !== 'running') return;
    const chime = (notes, gap = 0.09, vol = 0.12) => notes.forEach((n, i) => this.#tone(midi(n), vol, 0.9, { at: i * gap }));
    const bank = {
      tap: () => this.#tone(520, 0.05, 0.09, { to: 700 }),
      blip: () => this.#tone(300 + arg * 60 + Math.random() * 40, 0.018, 0.05, { type: 'triangle' }),
      step: () => this.#burst(260, 1.2, 0.07, 0.09, { type: 'lowpass' }),
      page: () => this.#burst(1400, 0.8, 0.16, 0.38, { to: 4200 }),
      chime: () => chime([76, 79, 84]),
      secret: () => chime([72, 76, 79, 83, 88], 0.08),
      mushroom: () => { this.#tone(midi(67 + arg * 4), 0.16, 1.6); this.#tone(midi(79 + arg * 4), 0.05, 1.2); },
      munch: () => [0, 0.16, 0.33].forEach((at) => this.#burst(900, 1.4, 0.18, 0.1, { at, to: 400 })),
      gulp: () => [0, 0.2].forEach((at) => this.#tone(260, 0.12, 0.13, { at, to: 130 })),
      meow: () => this.#meow(520, 0.6, 0.16),
      meh: () => this.#meow(330, 0.3, 0.13),
      hiss: () => this.#burst(5200, 0.7, 0.12, 0.45, { type: 'highpass' }),
      swat: () => { this.#burst(2200, 0.9, 0.18, 0.13, { to: 500 }); this.#tone(130, 0.2, 0.16, { to: 60 }); },
      thud: () => { this.#tone(95, 0.4, 0.35, { to: 38 }); this.#burst(200, 0.8, 0.2, 0.2, { type: 'lowpass' }); },
      crash: () => { this.#burst(3400, 0.6, 0.22, 0.4); chime([91, 87, 94, 85], 0.05, 0.05); },
      creak: () => this.#tone(170, 0.05, 0.9, { type: 'sawtooth', to: 260, attack: 0.2 }),
      ooo: () => { this.#tone(290, 0.09, 1.6, { to: 220, attack: 0.4 }); this.#tone(293, 0.07, 1.6, { to: 210, attack: 0.4 }); },
      scream: () => this.#tone(900, 0.09, 0.7, { type: 'sawtooth', to: 1500, attack: 0.05 }),
      rumble: () => this.#burst(110, 0.6, 0.6, 1.8, { type: 'lowpass' }),
      treasure: () => { chime([65, 69, 72, 77, 81, 84, 89], 0.11, 0.14); this.#tone(midi(53), 0.12, 3, { attack: 0.3 }); },
    };
    bank[name]?.();
  }

  /** Ronronar contínuo; intensidade de 0 a 1. */
  purr(level) {
    if (!this.on || !this.ctx) return;
    if (!this.purrNode) {
      const n = this.#noise(170, 0.8, 'lowpass', true);
      const lfo = this.ctx.createOscillator();
      const depth = this.ctx.createGain();
      const am = this.ctx.createGain();
      lfo.frequency.value = 24;
      depth.gain.value = 0.5;
      am.gain.value = 0.5;
      lfo.connect(depth).connect(am.gain);
      n.g.disconnect();
      n.g.connect(am).connect(this.master);
      n.src.start();
      lfo.start();
      this.purrNode = n;
    }
    this.purrNode.g.gain.setTargetAtTime(level * 1.5, this.ctx.currentTime, 0.12);
  }

  ambience(name) {
    this.scene = name;
    if (this.on && this.ctx) this.#startScene();
  }
  #stopScene() {
    clearInterval(this.timer);
    this.purr(0);
    if (this.purrNode) this.purrNode.g.gain.value = 0;
    for (const n of this.nodes) {
      n.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
      n.src.stop(this.ctx.currentTime + 1.5);
    }
    this.nodes = [];
  }
  #bed(freq, q, vol, type) {
    const n = this.#noise(freq, q, type, true);
    n.src.start();
    n.g.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.8);
    this.nodes.push(n);
    return n;
  }
  #startScene() {
    this.#stopScene();
    const s = this.scene;
    const m = MUSIC[s];
    if (!m) return;
    const windy = { convite: 0.05, floresta: 0.06, mansao: 0.1, tesouro: 0.02 }[s];
    const wind = windy && this.#bed(420, 1.1, windy);
    if (s === 'taverna') this.#bed(320, 0.6, 0.05, 'lowpass');
    if (s === 'biblioteca') this.#bed(240, 0.5, 0.03, 'lowpass');
    let i = 0;
    let last = 2;
    this.timer = setInterval(() => {
      if (this.ctx.state !== 'running') return;
      i++;
      if (wind && i % 4 === 0) wind.f.frequency.setTargetAtTime(260 + Math.random() * 420, this.ctx.currentTime, 1.4);
      if (Math.random() < 0.62) {
        last = Math.max(0, Math.min(m.notes.length - 1, last + Math.round(Math.random() * 4 - 2)));
        this.#tone(midi(m.notes[last] + 12), 0.032, m.beat * 3.4, { type: m.type });
      }
      if (i % 8 === 1) this.#tone(midi(m.notes[0] - 12), 0.05, m.beat * 7, { attack: 0.4 });
      if (s === 'taverna' && Math.random() < 0.5) this.#burst(1800 + Math.random() * 2000, 3, 0.05, 0.04, { at: Math.random() * 0.3 });
      if (s === 'floresta' && i % 5 === 0) [0, 0.07, 0.14].forEach((at) => this.#tone(4300, 0.008, 0.04, { at }));
      if (s === 'mansao' && Math.random() < 0.05) this.sfx('creak');
    }, m.beat * 1000);
  }
}
