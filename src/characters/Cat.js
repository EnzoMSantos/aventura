import { gsap } from 'gsap';
import { el } from '../core/util.js';
import { catPose } from '../art/cat.js';
import { CONFIG } from '../config.js';
import { Actor } from './Actor.js';

/**
 * Uma gata com poses, humores e vontade própria.
 * `role` é a personalidade ('carente' | 'antissocial'); qual gata a tem vem de config.js.
 */
export class Cat extends Actor {
  constructor(scene, role, { id = role, x, y, pose = 'sit', scale = 1, onTap, z, hint, walk = true, reach = 130 }) {
    const coat = CONFIG.personalidades[role];
    super(scene, {
      id, x, y, scale, onTap, z, hint, walk, reach,
      vb: [-90, -190, 180, 195], hit: [-88, -165, 176, 175],
      label: `${CONFIG.gatas[coat].nome}, a gata ${role}`,
      cls: `cat ${role === 'carente' ? 'is-needy' : 'is-loner'}`,
    });
    this.role = role;
    this.coat = coat;
    this.poses = {};
    this.pose(pose);
  }
  pose(name) {
    if (this.current === name) return;
    this.current = name;
    if (!this.poses[name]) {
      const { html, vb } = catPose(this.coat, name, { sleepy: this.role === 'antissocial' });
      const wrap = el('span', '', html);
      Object.assign(wrap.firstChild.style, { position: 'absolute', left: `${vb[0]}px`, top: `${vb[1]}px` });
      this.poses[name] = wrap;
    }
    this.art.replaceChildren(this.poses[name]);
    if (name !== 'walk') this.el.classList.remove('walking');
  }
  mood(m = '') {
    for (const c of ['happy', 'sad', 'annoyed', 'shut']) this.el.classList.toggle(c, c === m);
  }
  async meow(text) {
    this.bubble(text);
    this.scene.audio.sfx(this.role === 'carente' ? 'meow' : 'meh');
    this.el.classList.add('meow');
    await this.scene.wait(0.6);
    this.el.classList.remove('meow');
  }
  /** Anda até um ponto e senta (ou assume outra pose). */
  async walkTo(x, { speed = 300, then = 'sit', y } = {}) {
    const dist = Math.abs(x - this.x);
    const ticket = (this.ticket = {});
    if (dist > 8 || y !== undefined) {
      this.pose('walk');
      this.el.classList.add('walking');
      this.face(x - this.x);
      gsap.killTweensOf(this.el, 'x,y');
      this.x = gsap.getProperty(this.el, 'x');
      const tw = { x, duration: Math.max(0.35, dist / speed), ease: 'none' };
      if (y !== undefined) tw.y = y;
      await this.move(tw);
    }
    if (this.ticket !== ticket) return;
    this.pose(then);
  }
  async jump(x, y, h = 130) {
    this.ticket = {};
    this.pose('walk');
    this.face(x - this.x);
    const y0 = this.y;
    this.x = x;
    this.y = y;
    this.scene.to(this.el, { x, duration: 0.62, ease: 'none' });
    await this.scene.to(this.el, { y: Math.min(y0, y) - h, duration: 0.31, ease: 'power2.out' });
    await this.scene.to(this.el, { y, duration: 0.31, ease: 'power2.in' });
    this.pose('sit');
  }
  hearts(n = 5) {
    for (let i = 0; i < n; i++) {
      const h = el('span', 'heart', '<svg width="34" height="32" viewBox="0 0 34 32"><path d="M17,30C-6,14 4,0 12,2Q16,3 17,8Q18,3 22,2C30,0 40,14 17,30Z" fill="#f58ba5"/></svg>');
      h.style.left = `${-20 + (Math.random() - 0.5) * 110}px`;
      h.style.top = `${-120 - Math.random() * 40}px`;
      this.el.append(h);
      this.scene.to(h, { y: -120, x: (Math.random() - 0.5) * 70, opacity: 0, scale: 1.4, delay: i * 0.11, duration: 1.3, ease: 'sine.out' }).then(() => h.remove());
    }
  }
  /** Segue alguém, mantendo certa distância. */
  follow(target, gap = 130) {
    this.following = target;
    if (this.followHooked) return;
    this.followHooked = true;
    this.scene.onTick(() => {
      const t = this.following;
      if (!t || this.busy) return;
      const cur = gsap.getProperty(this.el, 'x');
      const side = cur < t.x ? -1 : 1;
      const want = t.x + side * gap;
      const far = Math.abs(cur - t.x);
      if (!this.chasing && far > gap + 95) {
        this.chasing = true;
        this.walkTo(want, { speed: 430 }).then(() => {
          this.x = gsap.getProperty(this.el, 'x');
          this.chasing = false;
          this.face(t.x - this.x);
        });
      }
    });
  }
}
