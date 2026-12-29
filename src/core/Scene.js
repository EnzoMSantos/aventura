import { gsap } from 'gsap';
import { clamp, el, reducedMotion } from './util.js';
import { Actor } from '../characters/Actor.js';

/** Altura fixa do mundo, em unidades. A largura visível varia com a tela. */
export const WORLD_H = 1000;

let grain;
/** Textura de papel aplicada uma única vez em cada camada pintada. */
const grainPattern = (ctx) => {
  if (!grain) {
    grain = document.createElement('canvas');
    grain.width = grain.height = 220;
    const x = grain.getContext('2d');
    const img = x.createImageData(220, 220);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random();
      const c = v > 0.5 ? 255 : 0;
      img.data[i] = c;
      img.data[i + 1] = v > 0.5 ? 236 : 0;
      img.data[i + 2] = v > 0.5 ? 205 : 25;
      img.data[i + 3] = Math.random() * (v > 0.5 ? 13 : 24);
    }
    x.putImageData(img, 0, 0);
  }
  return ctx.createPattern(grain, 'repeat');
};

/**
 * Uma cena: camadas com profundidade, atores, câmera e luz.
 * O cenário (milhares de formas vetoriais) é pintado uma vez em canvas; depois só se move.
 */
export class Scene {
  constructor(root, { id, width, ground = 740, particles = [], tint = '#0d0a1c', walk }) {
    Object.assign(this, { id, width, ground, particleSet: particles });
    this.walk = walk ?? [90, width - 90];
    this.el = el('div', `scene scene-${id}`);
    this.el.style.background = tint;
    this.rig = el('div', 'rig');
    this.world = el('div', 'world');
    this.rig.append(this.world);
    this.el.append(this.rig);
    root.append(this.el);
    this.layers = [];
    this.actors = new Map();
    this.tweens = new Set();
    this.timers = new Set();
    this.ticks = new Set();
    this.cam = { x: 0, y: 0, target: null, vel: 0 };
    this.lift = 0;
    this.locked = false;
    this.resize();
  }

  // ───── Camadas ─────
  /** Camada pintada. depth 0 = horizonte, 1 = plano da ação, >1 = primeiro plano. */
  async paint(depth, svgText, { z = Math.round(depth * 10), width = this.width, above = 0 } = {}) {
    const layer = el('div', 'layer');
    layer.style.zIndex = z;
    layer.style.width = `${width}px`;
    this.world.append(layer);
    this.layers.push({ el: layer, depth });
    const scale = clamp(this.scale * Math.min(window.devicePixelRatio || 1, 2), 0.6, 1.6);
    const url = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }));
    try {
      const img = new Image();
      await new Promise((ok, fail) => {
        img.onload = ok;
        img.onerror = () => fail(new Error('camada não pôde ser pintada'));
        img.src = url;
      });
      if (this.dead) return layer;
      const c = document.createElement('canvas');
      c.width = Math.round(width * scale);
      c.height = Math.round((WORLD_H + above) * scale);
      // `above`: faixa extra desenhada acima do topo, para câmeras que sobem.
      if (above) Object.assign(c.style, { position: 'absolute', top: `${-above}px`, height: `${WORLD_H + above}px` });
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('sem canvas 2D');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = grainPattern(ctx);
      ctx.fillRect(0, 0, c.width, c.height);
      layer.prepend(c);
    } catch (e) {
      // Plano B: o próprio SVG na página. Mais pesado, mas o cenário aparece.
      console.warn(e.message);
      layer.insertAdjacentHTML('afterbegin', svgText);
    } finally {
      URL.revokeObjectURL(url);
    }
    return layer;
  }
  /** Camada vazia em que os atores vivem. */
  stage(depth = 1, z = Math.round(depth * 10) + 1) {
    const layer = el('div', 'layer actors');
    layer.style.zIndex = z;
    layer.style.width = `${this.width}px`;
    this.world.append(layer);
    this.layers.push({ el: layer, depth });
    this.main ??= layer;
    return layer;
  }
  /** Luz suave e tremulante. */
  light(x, y, r, color, { depth = 1, flicker = true, alpha = 0.5, z = 0 } = {}) {
    const layer = this.layers.findLast((l) => l.depth === depth && l.el.classList.contains('actors'))?.el ?? this.main;
    const d = el('div', `light ${flicker ? 'flicker' : 'glowing'}`);
    d.style.cssText = `left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;z-index:${z};--a:${alpha};background:radial-gradient(closest-side,rgba(${color},.85),rgba(${color},.3) 45%,rgba(${color},0));animation-delay:${-(x % 7) / 3}s`;
    layer.append(d);
    return d;
  }
  fog(y, h, color, { z = 12, dur = 40, alpha = 0.5 } = {}) {
    const f = el('div', 'fog');
    f.style.cssText = `top:${y}px;height:${h}px;z-index:${z};opacity:${alpha};animation-duration:${dur}s;--c:${color}`;
    this.world.append(f);
    return f;
  }
  actor(opts) {
    const a = new Actor(this, opts);
    return a;
  }

  // ───── Tempo ─────
  to(target, vars) {
    const t = gsap.to(target, vars);
    this.tweens.add(t);
    return new Promise((ok) =>
      t.eventCallback('onComplete', () => {
        this.tweens.delete(t);
        ok();
      }),
    );
  }
  wait(s) {
    return new Promise((ok) => {
      const id = setTimeout(() => {
        this.timers.delete(id);
        ok();
      }, s * 1000);
      this.timers.add(id);
    });
  }
  onTick(fn) {
    this.ticks.add(fn);
  }

  // ───── Câmera ─────
  resize() {
    const vw = window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    this.vw = vw;
    this.vh = vh;
    this.scale = Math.max(vh / WORLD_H, vw / this.width);
    this.view = vw / this.scale;
    this.offsetY = vh - WORLD_H * this.scale;
    this.world.style.transform = `translate3d(0,${this.offsetY}px,0) scale(${this.scale})`;
    this.cam.x = this.clampCam(this.cam.x);
  }
  clampCam(x) {
    return clamp(x, 0, Math.max(0, this.width - this.view));
  }
  snap(x) {
    this.cam.x = this.clampCam(x - this.view / 2);
    this.cam.target = null;
    this.cam.vel = 0;
  }
  /** Aponta a câmera para um x do mundo. */
  look(x) {
    this.cam.target = this.clampCam(x - this.view / 2);
    this.cam.vel = 0;
  }
  async pan(x, dur = 1.3) {
    this.cam.target = null;
    this.cam.vel = 0;
    await this.to(this.cam, { x: this.clampCam(x - this.view / 2), duration: dur, ease: 'sine.inOut' });
  }
  drag(dxPx) {
    this.cam.target = null;
    this.cam.x = this.clampCam(this.cam.x - dxPx / this.scale);
  }
  toScreen(x, y) {
    return { x: (x - this.cam.x) * this.scale, y: y * this.scale + this.offsetY - this.liftNow };
  }
  toWorldX(px) {
    return px / this.scale + this.cam.x;
  }
  visible(x, margin = 0) {
    return x > this.cam.x - margin && x < this.cam.x + this.view + margin;
  }
  /** Sobe o cenário quando a caixa de diálogo cobriria os personagens. */
  setLift(boxH) {
    const feet = (this.ground + 25) * this.scale + this.offsetY;
    this.lift = boxH ? Math.max(0, feet - (this.vh - boxH - 26)) : 0;
  }
  liftNow = 0;

  tick(dt, time) {
    const c = this.cam;
    const before = c.x;
    if (c.target !== null) {
      c.x += (c.target - c.x) * Math.min(1, dt * 3.4);
      if (Math.abs(c.target - c.x) < 0.4) c.target = null;
    } else if (Math.abs(c.vel) > 4) {
      c.x = this.clampCam(c.x - (c.vel * dt) / this.scale);
      c.vel *= 0.93;
    }
    this.liftNow += (this.lift - this.liftNow) * Math.min(1, dt * 7);
    this.rig.style.transform = this.liftNow > 0.3 ? `translate3d(0,${-this.liftNow}px,0)` : '';
    const sway = reducedMotion() ? 0 : Math.sin(time * 0.45) * 7;
    // Cenas simétricas alinham todas as profundidades quando a câmera está no centro.
    const mid = this.centered ? Math.max(0, this.width - this.view) / 2 : 0;
    for (const l of this.layers) {
      const x = -c.x * l.depth - mid * (1 - l.depth) + sway * (l.depth - 1);
      const y = c.y * l.depth;
      if (l.x === x && l.y === y) continue;
      l.x = x;
      l.y = y;
      l.el.style.transform = `translate3d(${x}px,${y}px,0)`;
    }
    for (const fn of this.ticks) fn(dt, time);
    return (c.x - before) * this.scale;
  }

  shake(power = 10, dur = 0.5) {
    if (reducedMotion()) return;
    const t = gsap.fromTo(this.el, { x: -power }, { x: 0, duration: dur, ease: `elastic.out(2.4,.12)` });
    this.tweens.add(t);
  }

  destroy() {
    this.dead = true;
    for (const t of this.tweens) t.kill();
    for (const id of this.timers) clearTimeout(id);
    for (const a of this.actors.values()) a.destroy();
    this.ticks.clear();
    // Zerar os canvas devolve a memória imediatamente no Safari.
    for (const c of this.el.querySelectorAll('canvas')) c.width = c.height = 0;
    this.el.remove();
  }
}
