import { gsap } from 'gsap';
import * as art from './art.js';
import D from '../../data/dialogues/convite.js';
import { done, el, reducedMotion } from '../../core/util.js';
import { catPose } from '../../art/cat.js';
import { CONFIG } from '../../config.js';
import { ICONS } from '../../art/objects.js';

export default {
  scene: { id: 'convite', width: art.W, ground: 905, particles: ['vagalumes'], tint: '#0b0e2e' },
  hint: () => ['narrador', 'É só começar.'],

  async build(s) {
    await Promise.all([s.paint(0.05, art.back(), { z: 0 }), s.paint(0.3, art.hills(), { z: 1 }), s.paint(0.55, art.woods(), { z: 3 }), s.paint(1, art.close(), { z: 6, above: art.ABOVE })]);
    s.noDrag = true;
    s.centered = true;
    s.stage(1, 8);
    s.fog(720, 200, 'rgba(230,170,200,.3)', { z: 2, dur: 60 });
    s.fog(800, 190, 'rgba(150,150,220,.32)', { z: 5, dur: 46 });
    // A câmera abre no céu e desce até o título.
    s.cam.y = reducedMotion() ? 0 : 420;
    const center = () => { s.cam.x = s.clampCam(art.W / 2 - s.view / 2); };
    center();
    s.onTick(center);
  },

  async enter(s, g) {
    const saved = g.progress.hasSave;
    const ui = el(
      'div',
      'cover',
      `<div class="cover-frame">${['tl', 'tr', 'bl', 'br'].map((c) => `<span class="corner ${c}">${art.corner()}</span>`).join('')}</div>
       <div class="cover-title"><h1><span>The Curious</span><span class="big">Little</span><span>Adventure</span></h1><p>${D.subtitulo}</p></div>
       <div class="cover-text">${D.texto.map((t) => `<p>${t}</p>`).join('')}<p class="ask">${D.pergunta}</p></div>
       <div class="cover-buttons"><span class="cover-cat l is-needy">${catPose(CONFIG.personalidades.carente, 'sit').html}</span><span class="cover-cat r is-loner annoyed">${catPose(CONFIG.personalidades.antissocial, 'sit', { sleepy: true }).html}</span></div>
       <button type="button" class="cover-sound"></button>`,
    );
    s.el.append(ui);
    const q = (x) => ui.querySelector(x);
    const buttons = q('.cover-buttons');
    const sound = q('.cover-sound');
    const paintSound = () => {
      sound.innerHTML = `${g.audio.on ? ICONS.on : ICONS.off}<span>${g.audio.on ? 'Som ligado' : 'Ligar o som (recomendado)'}</span>`;
      sound.setAttribute('aria-pressed', g.audio.on);
    };
    paintSound();
    sound.addEventListener('click', () => { g.hud.toggleSound(); paintSound(); });

    const add = (label, cls, fn) => {
      const b = el('button', `btn ${cls}`);
      b.textContent = label;
      b.addEventListener('click', () => fn(b));
      buttons.append(b);
      return b;
    };
    let going = false;
    const go = async (to) => {
      if (going) return;
      going = true;
      // Se ela preferiu som na visita anterior, este toque já pode ligá-lo.
      if (g.progress.data.sound && !g.audio.on) g.hud.toggleSound();
      g.audio.sfx('chime');
      await done(gsap.to([buttons, sound, q('.cover-text')], { opacity: 0, duration: 0.35 }));
      if (to === 1 && g.progress.data.chapter === 0) g.progress.enter(1);
      await g.goto(to, 'capa').catch(() => { going = false; });
    };

    if (saved) {
      add(D.continuar, '', () => go(Math.max(1, g.progress.data.chapter)));
      add(D.recomecar, 'btn-quiet', (b) => {
        if (!b.dataset.sure) {
          b.dataset.sure = 1;
          b.textContent = D.confirmar;
          return;
        }
        g.progress.reset();
        go(1);
      });
    } else {
      add(D.sim, '', () => go(1));
      let n = 0;
      add(D.naoSequencia[0], 'btn-quiet', (b) => {
        n++;
        b.textContent = D.naoSequencia[n];
        gsap.fromTo(b, { x: -9 }, { x: 0, duration: 0.6, ease: 'elastic.out(2,.2)' });
        g.audio.sfx('meh');
        if (n === 2) q('.cover-cat.l').classList.add('meow');
        if (n === D.naoSequencia.length - 1) s.wait(0.9).then(() => go(1));
      });
    }

    const t = gsap.timeline();
    s.tweens.add(t);
    t.to(s.cam, { y: 0, duration: reducedMotion() ? 0.01 : 3.4, ease: 'power2.inOut' })
      .from(q('.cover-frame'), { opacity: 0, scale: 1.05, duration: 1.2 }, '-=1.6')
      .from(ui.querySelectorAll('h1 span'), { y: 40, opacity: 0, stagger: 0.16, duration: 0.8, ease: 'back.out(1.4)' }, '-=1.3')
      .from(q('.cover-title p'), { opacity: 0, duration: 0.7 }, '-=.3')
      .from(ui.querySelectorAll('.cover-text p'), { opacity: 0, y: 12, stagger: 0.75, duration: 0.7 })
      .from([buttons, sound], { opacity: 0, y: 20, stagger: 0.15, duration: 0.5 }, '-=.2');
    // Quem tem pressa (ela terá) toca em qualquer lugar e pula a abertura.
    ui.addEventListener('pointerdown', () => { if (t.progress() < 1 && t.time() > 0.4) t.timeScale(7); });
  },
};

