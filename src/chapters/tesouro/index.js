import { gsap } from 'gsap';
import * as art from './art.js';
import D from '../../data/dialogues/tesouro.js';
import { Duda } from '../../characters/Duda.js';
import { Cat } from '../../characters/Cat.js';
import { chest, candy } from '../../art/objects.js';
import { beast } from '../../art/people.js';
import { grandpa } from '../../art/grandpa.js';
import { rewardCard } from '../../components/RewardCard.js';
import { el, done, reducedMotion } from '../../core/util.js';

const CX = art.W / 2;

export default {
  scene: { id: 'tesouro', width: art.W, ground: 800, particles: ['ouro'], tint: '#1e1738', walk: [120, art.W - 120] },

  hint: (s, g) => (g.progress.flag('x.aberto') ? D.dica.fim : g.progress.flag('x.livre') ? D.dica.bau : D.dica.gata),

  async build(s, g) {
    const f = (k) => g.progress.flag(`x.${k}`);
    await Promise.all([s.paint(0.3, art.back(), { z: 0 }), s.paint(1, art.main(), { z: 6 }), s.paint(1.3, art.front(), { z: 14, width: 2350 })]);
    s.centered = true;
    s.stage(1, 8);
    s.light(CX, 560, 520, '255,214,120', { alpha: 0.4, flicker: false });
    s.duda = new Duda(s, 250);

    s.rays = s.actor({ id: 'raios', x: CX, y: 560, html: art.rays(), vb: [-640, -640, 1280, 1280], z: 700 });
    s.rays.hideNow();
    s.chest = s.actor({
      id: 'bau', x: CX, y: 776, html: chest(), vb: [-180, -330, 360, 330], hit: [-165, -300, 330, 300], z: 770, scale: 0.86, reach: 200, label: 'Baú do tesouro',
      onTap: () => this.knock(s, g),
    });
    s.candy = s.actor({ id: 'docinho', x: CX, y: 640, html: candy(), z: 769, scale: 0.4 });
    s.candy.hideNow();

    const arisca = (s.arisca = new Cat(s, 'antissocial', {
      x: CX, y: 536, scale: 0.72, z: 772, pose: f('livre') ? 'sit' : 'sleep', reach: 200,
      onTap: async (c) => {
        if (!f('livre')) return this.move(s, g);
        await g.bother();
        await g.sayNext('x.arisca', D.antissocial);
        c.mood('happy');
        s.wait(1.2).then(() => c.mood());
      },
    }));
    if (f('livre')) {
      arisca.x = 1180;
      arisca.y = 812;
      gsap.set(arisca.el, { x: 1180, y: 812, zIndex: 812 });
    }

    s.carente = new Cat(s, 'carente', { x: 150, y: 818, scale: 0.74, z: 819, onTap: async (c) => { c.busy = true; c.pose('belly'); if (await g.pet(c)) await g.sayNext('x.pet', D.carente); c.pose('sit'); c.busy = false; } });
    s.carente.follow(s.duda, 140);

    s.actor({ id: 'moeda', x: 1490, y: 730, html: art.catCoin(), z: 775, scale: 0.8, hint: false, label: 'Moeda diferente das outras', onTap: async (a) => { g.burst(a, 14, 30); if (!g.secret('moeda')) await g.say(D.moeda); } });

    s.vo = s.actor({ id: 'vo', x: 420, y: 806, html: grandpa(), vb: [-130, -390, 260, 400], hit: [-90, -385, 180, 385], z: 790, scale: 0.94, reach: 140, label: 'O avô da Duda', onTap: async (a) => { a.el.classList.add('waving'); await g.sayNext('x.vo', D.vo); a.el.classList.remove('waving'); } });
    s.beast = s.actor({ id: 'gervasio', x: 1300, y: 822, html: beast(true), vb: [-130, -175, 260, 190], hit: [-75, -165, 180, 165], z: 822, scale: 0.86, label: 'Gervásio, entregas', onTap: () => g.say(D.gervasioDepois) });

    if (f('aberto')) {
      this.opened(s, 0);
      s.duda.mood('feliz');
      s.duda.x = 640;
      gsap.set(s.duda.el, { x: 640 });
    } else {
      s.vo.hideNow();
      s.beast.hideNow();
    }
    s.snap(CX);
  },

  async enter(s, g) {
    if (g.progress.flag('x.aberto')) return g.goal('Passear, fazer carinho e buscar o docinho de verdade.');
    if (!g.progress.flag('x.intro')) {
      s.duda.walkTo(560);
      await g.say(D.chegada);
      g.progress.set('x.intro');
    }
    g.goal(g.progress.flag('x.livre') ? 'Abrir o baú!' : 'Convencer a {antissocial} a sair do baú.');
  },

  async move(s, g) {
    const c = s.arisca;
    c.pose('sit');
    c.mood('annoyed');
    await g.say(D.sai);
    c.el.style.zIndex = 812;
    await c.jump(1130, 812, 90);
    c.mood();
    c.face(-1);
    g.progress.set('x.livre');
    g.goal('Abrir o baú!');
  },

  async knock(s, g) {
    const f = (k) => g.progress.flag(`x.${k}`);
    if (f('aberto')) {
      if ((await g.choose(D.bauPergunta, D.bauDepois)) === 0) await rewardCard(g);
      return;
    }
    if (!f('livre')) return this.move(s, g);
    s.knocks = (s.knocks ?? 0) + 1;
    const lock = s.chest.el.querySelector('.chest-lock');
    const power = s.knocks * 5;
    g.audio.sfx('thud');
    s.shake(power, 0.5);
    await s.to(s.chest.art, { keyframes: { rotation: [0, -power / 5, power / 5, -power / 6, power / 7, 0] }, duration: 0.6 });
    if (s.knocks < 3) {
      s.to(lock, { rotation: s.knocks * 13, transformOrigin: '50% 0%', duration: 0.5, ease: 'elastic.out(1.4,.3)' });
      return g.say(D.batidas[s.knocks - 1]);
    }
    await this.reveal(s, g, lock);
  },

  opened(s, dur = 1) {
    const q = (x) => s.chest.el.querySelector(x);
    s.to(q('.chest-lid'), { y: -74, scaleY: 0.42, transformOrigin: '50% 100%', duration: dur, ease: 'back.out(1.2)' });
    s.to(q('.chest-lock'), { opacity: 0, duration: dur / 3 });
    s.to(q('.chest-glow'), { opacity: 1, duration: dur });
    s.rays.show(true, dur);
  },

  async reveal(s, g, lock) {
    const calm = reducedMotion();
    g.hud.goalBox.classList.remove('on');
    // 1. a trava se solta
    g.audio.sfx('crash');
    await s.to(lock, { y: 170, rotation: 80, opacity: 0, duration: 0.55, ease: 'power2.in' });
    // 2. a câmera se aproxima
    s.cam.target = null;
    s.cam.vel = 0;
    await s.pan(CX, 0.7);
    const p = s.toScreen(CX, 600);
    if (!calm) s.to(s.el, { scale: 1.16, transformOrigin: `${p.x}px ${p.y}px`, duration: 2.6, ease: 'power2.inOut' });
    g.audio.sfx('creak');
    await s.to(s.chest.art, { keyframes: { x: [0, -4, 4, -3, 3, 0] }, duration: 0.8 });
    // 3. luz, partículas e o prêmio
    g.audio.sfx('treasure');
    this.opened(s, 1.2);
    g.particles.burst(p.x, p.y, 70, undefined, 1.7);
    s.candy.show(true, 0.2);
    gsap.set(s.candy.el, { zIndex: 771 });
    await s.candy.move({ y: 596, scale: 0.95, duration: 1.6, ease: 'back.out(1.3)' });
    s.candy.el.classList.add('floaty');
    s.duda.mood('chocada');
    g.progress.set('x.aberto');
    g.mood(5);
    await g.say(D.parabens);
    // 4. anúncio
    const a = el('div', 'prize', `<strong>${D.anuncio}</strong>`);
    s.el.parentElement.append(a);
    g.audio.sfx('treasure');
    for (const k of [0.12, 0.88]) g.particles.burst(innerWidth * k, innerHeight * 0.3, 30, undefined, 1.2);
    await done(gsap.fromTo(a.firstChild, { scale: 0.2, rotation: -8, opacity: 0 }, { scale: 1, rotation: -2, opacity: 1, duration: 0.8, ease: 'back.out(2)' }));
    await g.say(D.reacao);
    await done(gsap.to(a, { opacity: 0, duration: 0.3 }));
    a.remove();
    s.duda.mood('comida');
    await s.to(s.el, { scale: 1, duration: 1.1, ease: 'power2.inOut', clearProps: 'transform' });
    // 5. a criatura suspeita se explica
    s.beast.x = 1640;
    gsap.set(s.beast.el, { x: 1640 });
    s.beast.show(true, 0.1);
    s.look(1130);
    g.audio.sfx('step');
    await s.beast.move({ x: 1300, duration: 1.1, ease: 'none', keyframes: { y: [822, 790, 822, 790, 822, 790, 822] } });
    await g.say(D.gervasio);
    g.progress.finish();
    await rewardCard(g);
    await this.finale(s, g);
  },

  /** As duas gatas, o Vô e a despedida. */
  async finale(s, g) {
    s.candy.show(false, 0.4);
    s.duda.mood('feliz');
    s.duda.walkTo(700);
    s.vo.show(true, 0.6);
    s.vo.el.classList.add('waving');
    s.carente.busy = true;
    await s.pan(590, 1.4);
    await g.say(D.cena.slice(0, 5));
    s.vo.el.classList.remove('waving');
    s.carente.walkTo(830, { speed: 360 });
    s.arisca.walkTo(1010, { speed: 200 });
    await s.pan(CX, 1.2);
    s.carente.mood('happy');
    s.carente.hearts(6);
    g.audio.sfx('meow');
    await g.say(D.cena.slice(5));
    // Um instante só delas: a arisca chega mais perto e as duas deitam.
    await s.arisca.walkTo(975, { speed: 90, then: 'sleep' });
    s.carente.face(1);
    s.carente.pose('sleep');
    s.carente.mood();
    g.audio.purr(0.4);
    s.arisca.hearts(2);
    await s.wait(1.6);
    g.audio.purr(0);

    const { titulo, linhas } = D.final;
    const box = el('div', 'finale', `<div><h2>${titulo}</h2>${linhas.map((l) => `<p>${l}</p>`).join('')}</div><div class="finale-buttons"><button type="button" class="btn" data-a="cartao">Ver meu cartão</button><button type="button" class="btn btn-choice" data-a="ficar">Continuar passeando</button><button type="button" class="btn btn-quiet" data-a="diario">Achados: ${g.progress.data.secrets.length} de 12</button></div>`);
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', titulo);
    document.getElementById('overlay').append(box);
    gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.8 });
    gsap.from(box.querySelectorAll('h2, p, .btn'), { y: 24, opacity: 0, stagger: 0.35, duration: 0.7, delay: 0.3 });
    await new Promise((ok) => {
      box.addEventListener('click', async (e) => {
        const a = e.target.closest('button')?.dataset.a;
        if (a === 'cartao') await rewardCard(g);
        if (a === 'diario') g.journal.open();
        if (a === 'ficar') {
          await done(gsap.to(box, { opacity: 0, duration: 0.4 }));
          box.remove();
          ok();
        }
      });
    });
    s.carente.pose('sit');
    s.arisca.pose('sit');
    s.carente.busy = false;
    g.goal('Passear, fazer carinho e buscar o docinho de verdade.');
  },
};
