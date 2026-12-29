import { gsap } from 'gsap';
import { clamp } from '../core/util.js';
import { dudaBody } from '../art/duda.js';
import { CONFIG } from '../config.js';
import { Actor } from './Actor.js';

/** A aventureira. Anda até onde a visitante toca. */
export class Duda extends Actor {
  constructor(scene, x, { lantern = false } = {}) {
    super(scene, { id: 'duda', x, html: dudaBody(), vb: [-90, -260, 180, 270], cls: `duda ${lantern ? 'has-lantern' : ''}`, z: scene.ground + 3 });
    this.el.setAttribute('aria-label', CONFIG.heroina);
    this.mood('irritada');
    this.steps = 0;
    scene.onTick((dt) => this.#tick(dt));
  }
  mood(m) {
    this.el.dataset.mood = m;
  }
  walkTo(x) {
    this.arrived?.();
    const [lo, hi] = this.scene.walk;
    this.goal = clamp(x, lo, hi);
    const dist = Math.abs(this.goal - this.x);
    if (dist < 6) {
      this.goal = null;
      return Promise.resolve();
    }
    this.speed = Math.max(400, dist / 1.5);
    this.face(this.goal - this.x);
    this.el.classList.add('walking');
    return new Promise((ok) => (this.arrived = ok));
  }
  #tick(dt) {
    if (this.goal === null || this.goal === undefined) return;
    const d = this.goal - this.x;
    const step = this.speed * dt;
    this.steps += step;
    if (this.steps > 105) {
      this.steps = 0;
      this.scene.onStep?.();
    }
    if (Math.abs(d) <= step) {
      this.x = this.goal;
      this.goal = null;
      this.el.classList.remove('walking');
      const ok = this.arrived;
      this.arrived = null;
      ok?.();
    } else this.x += Math.sign(d) * step;
    gsap.set(this.el, { x: this.x });
    this.scene.look(this.x + Math.sign(d) * 60);
  }
}
