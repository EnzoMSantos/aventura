import { gsap } from 'gsap';
import { CHAPTERS } from '../data/chapters.js';
import { done, reducedMotion } from '../core/util.js';
import { rng, stones, planks, svg, R, E } from '../art/kit.js';

const doorPanel = (side) => {
  const r = rng(side === 'l' ? 5 : 9);
  const x = side === 'l' ? 440 : 60;
  return svg(500, 1000, planks(r, 0, 0, 500, 1000, ['#1c1220', '#3d2430', '#5c3a3c'], 84, true) + [110, 480, 850].map((y) => R(0, y, 500, 40, '#15101c') + R(0, y, 500, 5, '#463c58') + [60, 180, 300, 420].map((k) => E(k, y + 20, 9, 9, '#5a4f6e')).join('')).join('') + `<circle cx="${x}" cy="560" r="34" fill="none" stroke="#a8813f" stroke-width="11"/>` + E(x, 526, 15, 15, '#d3a24a')).replace('<svg ', '<svg preserveAspectRatio="none" ');
};

/**
 * Cada passagem de capítulo tem a sua própria encenação.
 * cover() esconde a cena antiga; reveal() apresenta a nova.
 */
export class Transitions {
  constructor(root, stage, audio) {
    this.root = root;
    this.stage = stage;
    this.audio = audio;
  }
  get(name, info) {
    this.root.className = `on t-${name}`;
    this.root.innerHTML = '';
    const t = this[`_${reducedMotion() ? 'suave' : name}`](info);
    return {
      cover: t.cover,
      reveal: async (scene) => {
        await t.reveal(scene);
        this.root.className = '';
        this.root.innerHTML = '';
        gsap.set(this.stage, { clearProps: 'all' });
      },
    };
  }

  /** Movimento reduzido: um véu simples. */
  _suave() {
    this.root.innerHTML = '<div class="veil" style="background:#0d0a1c"></div>';
    const v = this.root.firstChild;
    return { cover: () => done(gsap.fromTo(v, { opacity: 0 }, { opacity: 1, duration: 0.4 })), reveal: () => done(gsap.to(v, { opacity: 0, duration: 0.5 })) };
  }

  /** I → II: a capa do livro se abre e entramos na página. */
  _capa({ scene }) {
    this.root.classList.add('behind');
    this.root.innerHTML = `<div class="first-page"><div><i>❦</i><p>Era uma vez uma pessoa<br>sem muita paciência</p><i>❦</i></div></div>`;
    const page = this.root.firstChild;
    return {
      cover: async () => {
        this.audio.sfx('page');
        gsap.set(this.stage, { perspective: 1500 });
        gsap.set(scene.el, { transformOrigin: '0% 50%' });
        await done(gsap.timeline().fromTo(page, { scale: 0.94 }, { scale: 1, duration: 1.7, ease: 'none' }).to(scene.el, { rotationY: -104, duration: 1.7, ease: 'power2.inOut' }, 0));
        gsap.set(scene.el, { autoAlpha: 0 });
        await done(gsap.to(page.firstChild, { scale: 1.12, duration: 0.8, ease: 'none' }));
      },
      reveal: async (next) => {
        gsap.set(this.stage, { perspective: 'none' });
        gsap.to(page.firstChild, { scale: 3, opacity: 0, duration: 1.3, ease: 'power2.in' });
        await done(gsap.fromTo(next.el, { clipPath: 'circle(0% at 50% 50%)', scale: 1.25 }, { clipPath: 'circle(85% at 50% 50%)', scale: 1, duration: 1.7, ease: 'power2.inOut' }));
        gsap.set(next.el, { clearProps: 'clipPath,transform,scale' });
      },
    };
  }

  /** II → III: a câmera segue até a porta e mergulha na luz da taverna. */
  _porta({ scene }) {
    this.root.innerHTML = '<div class="veil" style="background:radial-gradient(circle,#ffe2a0,#f0a24a 45%,#6b2f1c)"></div>';
    const v = this.root.firstChild;
    const p = scene.toScreen(scene.exit.x, scene.exit.y - 90);
    return {
      cover: () => done(gsap.timeline().to(scene.el, { scale: 7, transformOrigin: `${p.x}px ${p.y}px`, duration: 1.7, ease: 'power3.in' }).fromTo(v, { opacity: 0 }, { opacity: 1, duration: 0.7 }, 1)),
      reveal: (next) => done(gsap.timeline().to(v, { opacity: 0, duration: 1.2 }).fromTo(next.el, { scale: 1.35 }, { scale: 1, duration: 1.7, ease: 'power3.out', clearProps: 'transform' }, 0)),
    };
  }

  /** III → IV: uma página cobre a tela e vira. */
  _pagina({ index }) {
    const c = CHAPTERS[index];
    this.root.innerHTML = `<div class="big-page"><div><i>❦</i><small>${c.numero}</small><strong>${c.nome}</strong><i>❦</i></div></div>`;
    const page = this.root.firstChild;
    return {
      cover: async () => {
        this.audio.sfx('page');
        await done(gsap.fromTo(page, { rotationY: 100, transformOrigin: '100% 50%' }, { rotationY: 0, duration: 0.95, ease: 'power2.out' }));
      },
      reveal: async () => {
        await done(gsap.to(page, { duration: 0.55 }));
        this.audio.sfx('page');
        gsap.set(page, { transformOrigin: '0% 50%' });
        await done(gsap.to(page, { rotationY: -100, duration: 1.05, ease: 'power2.inOut' }));
      },
    };
  }

  /** IV → V: a luz morre, a porta da mansão se fecha e depois range. */
  _escuridao({ scene }) {
    this.root.innerHTML = `<div class="veil" style="background:#060410"></div><div class="door l">${doorPanel('l')}</div><div class="door r">${doorPanel('r')}</div>`;
    const [v, l, r] = this.root.children;
    return {
      cover: async () => {
        await done(gsap.timeline().fromTo(v, { opacity: 0 }, { opacity: 0.86, duration: 1.1 }).to(scene.el, { scale: 1.3, duration: 1.4, ease: 'power1.in' }, 0).fromTo(l, { xPercent: -101 }, { xPercent: 0, duration: 0.5, ease: 'power3.in' }, 1).fromTo(r, { xPercent: 101 }, { xPercent: 0, duration: 0.5, ease: 'power3.in' }, 1));
        this.audio.sfx('thud');
        await done(gsap.fromTo([l, r], { y: -5 }, { y: 0, duration: 0.35, ease: 'elastic.out(2,.2)' }));
      },
      reveal: (next) => {
        gsap.set(v, { opacity: 0 });
        this.audio.sfx('creak');
        return done(gsap.timeline({ delay: 0.4 }).to(l, { rotationY: -96, transformOrigin: '0% 50%', duration: 1.9, ease: 'power2.inOut' }).to(r, { rotationY: 96, transformOrigin: '100% 50%', duration: 1.9, ease: 'power2.inOut' }, 0).fromTo(next.el, { scale: 1.3 }, { scale: 1, duration: 2.2, ease: 'power2.out', clearProps: 'transform' }, 0.2));
      },
    };
  }

  /** V → VI: as pedras da passagem secreta deslizam. */
  _passagem({ scene }) {
    const rows = 6;
    this.root.innerHTML = '<div class="veil gold"></div>' + Array.from({ length: rows }, (_, i) => `<div class="slab" style="top:${(i * 100) / rows}%;height:${100 / rows + 0.6}%">${svg(1400, 170, stones(rng(30 + i), 0, 0, 1400, 170, ['#171226', '#3a3152', '#7a6b9c'], 85)).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ')}</div>`).join('');
    const [v, ...slabs] = this.root.children;
    const side = (i) => (i % 2 ? 101 : -101);
    return {
      cover: async () => {
        this.audio.sfx('rumble');
        scene.shake(12, 1.4);
        gsap.set(v, { opacity: 0 });
        await done(gsap.fromTo(slabs, { xPercent: side }, { xPercent: 0, duration: 0.8, stagger: 0.09, ease: 'power3.in' }));
        this.audio.sfx('thud');
      },
      reveal: async (next) => {
        gsap.set(v, { opacity: 0.9 });
        this.audio.sfx('rumble');
        await done(gsap.timeline().to(slabs, { x: 5, duration: 0.05, repeat: 9, yoyo: true }).to(slabs, { xPercent: (i) => -side(i), duration: 1.4, stagger: 0.12, ease: 'power2.inOut' }).to(v, { opacity: 0, duration: 1.4 }, 1).fromTo(next.el, { scale: 1.2 }, { scale: 1, duration: 2, ease: 'power2.out', clearProps: 'transform' }, 0.6));
      },
    };
  }
}
