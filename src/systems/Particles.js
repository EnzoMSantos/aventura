import { reducedMotion } from '../core/util.js';

const PRESETS = {
  vagalumes: { n: 24, color: '255,224,130', size: [3, 8], vx: [-10, 10], vy: [-9, 9], pulse: true, wander: 14 },
  folhas: { n: 9, color: '222,150,70', size: [5, 8], vx: [-34, -12], vy: [18, 36], leaf: true, wander: 22 },
  brasas: { n: 20, color: '255,160,70', size: [3, 7], vx: [-8, 8], vy: [-34, -14], pulse: true, wander: 16 },
  poeira: { n: 34, color: '255,226,170', size: [2, 7], vx: [-6, 8], vy: [-6, 5], pulse: true, wander: 6 },
  cinzas: { n: 22, color: '190,180,235', size: [2, 6], vx: [-8, 5], vy: [-5, 8], pulse: true, wander: 9 },
  ouro: { n: 42, color: '255,214,110', size: [3, 10], vx: [-7, 7], vy: [-24, -7], pulse: true, wander: 10 },
};

/** Partículas ambientais num único canvas de baixa resolução, com brilho pré-desenhado. */
export class Particles {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.items = [];
    this.sprites = new Map();
  }
  #sprite(color) {
    if (!this.sprites.has(color)) {
      const c = document.createElement('canvas');
      c.width = c.height = 48;
      const x = c.getContext('2d');
      const g = x.createRadialGradient(24, 24, 0, 24, 24, 24);
      g.addColorStop(0, `rgba(${color},1)`);
      g.addColorStop(0.25, `rgba(${color},.55)`);
      g.addColorStop(1, `rgba(${color},0)`);
      x.fillStyle = g;
      x.fillRect(0, 0, 48, 48);
      this.sprites.set(color, c);
    }
    return this.sprites.get(color);
  }
  resize(w, h) {
    this.w = w;
    this.h = h;
    this.canvas.width = w;
    this.canvas.height = h;
  }
  start(names) {
    const k = reducedMotion() ? 0.35 : Math.min(1.7, Math.max(1, this.w / 700));
    const rnd = ([a, b]) => a + Math.random() * (b - a);
    this.items = names.flatMap((name) => {
      const p = PRESETS[name];
      return Array.from({ length: Math.round(p.n * k) }, () => ({ p, x: Math.random() * this.w, y: Math.random() * this.h, s: rnd(p.size), vx: rnd(p.vx), vy: rnd(p.vy), t: Math.random() * 9, d: 0.5 + Math.random() * 0.9 }));
    });
  }
  /** Explosão pontual de brilhos (x, y em pixels da tela). */
  burst(x, y, n = 24, colors = ['255,214,110', '245,154,176', '199,155,240'], power = 1) {
    if (reducedMotion()) n = Math.ceil(n / 4);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (60 + Math.random() * 210) * power;
      this.items.push({ p: { color: colors[i % colors.length], wander: 0 }, x, y, s: 5 + Math.random() * 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70 * power, t: 0, d: 1, life: 1 + Math.random() * 0.8 });
    }
  }
  tick(dt, camDx) {
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    const slow = reducedMotion() ? 0.25 : 1;
    this.items = this.items.filter((o) => {
      o.t += dt;
      o.x += (o.vx + Math.sin(o.t * 1.7) * o.p.wander) * dt * slow - camDx * o.d;
      o.y += (o.vy + Math.cos(o.t * 1.3) * o.p.wander * 0.5) * dt * slow;
      let a = o.p.pulse ? 0.35 + 0.45 * Math.sin(o.t * 1.9) : 0.8;
      if (o.life) {
        o.vy += 190 * dt;
        o.vx *= 0.985;
        a = 1 - o.t / o.life;
        if (a <= 0) return false;
      } else {
        if (o.x < -20) o.x += w + 40;
        else if (o.x > w + 20) o.x -= w + 40;
        if (o.y < -20) o.y += h + 40;
        else if (o.y > h + 20) o.y -= h + 40;
      }
      if (a <= 0) return true;
      ctx.globalAlpha = a;
      if (o.p.leaf) {
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.rotate(o.t * 1.4);
        ctx.fillStyle = `rgb(${o.p.color})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, o.s, o.s * 0.42 * Math.abs(Math.cos(o.t * 2)) + 1, 0, 0, 7);
        ctx.fill();
        ctx.restore();
      } else {
        const z = o.s * 2.2;
        ctx.drawImage(this.#sprite(o.p.color), o.x - z, o.y - z, z * 2, z * 2);
      }
      return true;
    });
    ctx.globalAlpha = 1;
  }
}
