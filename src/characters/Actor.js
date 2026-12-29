import { gsap } from 'gsap';
import { el } from '../core/util.js';

/**
 * Qualquer coisa viva ou tocável no cenário.
 * A origem do ator é o ponto do chão embaixo dele; o desenho fica em volta.
 */
export class Actor {
  constructor(scene, { id, x, y = scene.ground, html = '', vb, hit, label, onTap, reach = 90, walk = true, hint = Boolean(onTap), z, scale = 1, cls = '', layer }) {
    Object.assign(this, { scene, id, x, y, onTap, reach, walk, scale });
    const tappable = Boolean(onTap);
    this.el = el(tappable ? 'button' : 'div', `actor ${tappable ? 'hot' : ''} ${cls}`);
    this.el.dataset.id = id;
    this.el.style.zIndex = z ?? Math.round(y);
    if (label) this.el.setAttribute('aria-label', label);
    this.flip = el('span', 'flip');
    this.art = el('span', 'art', html);
    this.flip.append(this.art);
    this.el.append(this.flip);
    const s = this.art.querySelector('svg');
    if (s && !vb) vb = [-s.width.baseVal.value / 2, -s.height.baseVal.value, s.width.baseVal.value, s.height.baseVal.value];
    this.vb = vb;
    if (vb && s) Object.assign(s.style, { position: 'absolute', left: `${vb[0]}px`, top: `${vb[1]}px` });
    if (tappable) this.#hitArea(hit ?? vb, hint);
    gsap.set(this.el, { x, y, scale });
    (layer ?? scene.main).append(this.el);
    scene.actors.get(id)?.destroy();
    scene.actors.set(id, this);
    this.el.addEventListener('click', () => scene.onInteract?.(this));
  }
  #hitArea([x, y, w, h], hint) {
    // Área de toque nunca menor que ~44px na tela do iPhone.
    const min = 76 / this.scale;
    const W = Math.max(w, min);
    const H = Math.max(h, min);
    this.hit = el('span', 'hit');
    this.hit.style.cssText = `left:${x - (W - w) / 2}px;top:${y - (H - h) / 2}px;width:${W}px;height:${H}px`;
    this.el.append(this.hit);
    if (hint) {
      this.spark = el('span', 'spark', '<svg width="34" height="34" viewBox="-17 -17 34 34"><path d="M0,-16Q2,-2 16,0Q2,2 0,16Q-2,2 -16,0Q-2,-2 0,-16Z" fill="#fff3c4"/></svg>');
      this.spark.style.cssText = `left:${x + w * 0.72}px;top:${y + h * 0.16}px;animation-delay:${-(Math.abs(this.x) % 31) / 10}s`;
      this.el.append(this.spark);
    }
  }
  /** Some com o brilho de "nunca tocado". */
  touched() {
    this.spark?.remove();
    this.spark = null;
  }
  async pop() {
    await this.scene.to(this.art, { scaleY: 0.92, scaleX: 1.06, duration: 0.08, yoyo: true, repeat: 1, transformOrigin: '0 0' });
  }
  set(html) {
    this.art.innerHTML = html;
    const s = this.art.querySelector('svg');
    if (s) Object.assign(s.style, { position: 'absolute', left: `${this.vb[0]}px`, top: `${this.vb[1]}px` });
  }
  move(vars) {
    if (vars.x !== undefined) this.x = vars.x;
    if (vars.y !== undefined) this.y = vars.y;
    return this.scene.to(this.el, vars);
  }
  face(dir) {
    gsap.set(this.flip, { scaleX: dir < 0 ? -1 : 1 });
  }
  enable(on) {
    if ('disabled' in this.el) this.el.disabled = !on;
    this.el.classList.toggle('off', !on);
  }
  show(on = true, dur = 0.5) {
    this.hidden = !on;
    this.enable(on);
    return this.scene.to(this.el, { autoAlpha: on ? 1 : 0, duration: dur });
  }
  hideNow() {
    this.hidden = true;
    this.enable(false);
    gsap.set(this.el, { autoAlpha: 0 });
  }
  /** Balãozinho de fala no próprio cenário. */
  bubble(text, secs = 1.7) {
    this.balloon?.remove();
    const b = (this.balloon = el('span', 'balloon'));
    b.textContent = text;
    b.style.top = `${(this.vb?.[1] ?? -120) - 6}px`;
    this.el.append(b);
    this.scene.to(b, { opacity: 0, y: -16, delay: secs, duration: 0.4 }).then(() => b.remove());
  }
  destroy() {
    gsap.killTweensOf([this.el, this.flip, this.art]);
    this.el.remove();
    if (this.scene.actors.get(this.id) === this) this.scene.actors.delete(this.id);
  }
}
