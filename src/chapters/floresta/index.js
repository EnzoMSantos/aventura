import * as art from './art.js';
import D from '../../data/dialogues/floresta.js';
import { Duda } from '../../characters/Duda.js';
import { Cat } from '../../characters/Cat.js';
import { eyesInDark } from '../../art/people.js';
import { paws } from '../../art/objects.js';

const MUSHROOMS = [560, 1010, 1330];

const lit = (g) => MUSHROOMS.filter((_, i) => g.progress.flag(`f.cog${i}`)).length;

export default {
  scene: { id: 'floresta', width: art.W, ground: 770, particles: ['vagalumes', 'folhas'], tint: '#141638', walk: [90, 1730] },

  hint(s, g) {
    if (!g.progress.flag('f.amiga')) return D.dica.gata;
    return lit(g) < 3 ? D.dica.cogumelos : D.dica.saida;
  },

  async build(s, g) {
    await Promise.all([s.paint(0.06, art.back(), { z: 0 }), s.paint(0.28, art.far(), { z: 1 }), s.paint(0.6, art.mid(), { z: 3 })]);
    const midStage = s.stage(0.6, 4);
    await Promise.all([s.paint(1, art.main(), { z: 6 }), s.paint(1.35, art.front(), { z: 14, width: 2700 })]);
    s.main = null;
    s.stage(1, 8);
    s.fog(560, 220, 'rgba(178,160,220,.34)', { z: 2, dur: 60 });
    s.fog(660, 200, 'rgba(150,160,215,.26)', { z: 5, dur: 44 });

    s.duda = new Duda(s, 150);
    s.exit = { x: 1725, y: 750 };

    const carente = (s.carente = new Cat(s, 'carente', { x: 930, scale: 0.72, onTap: () => this.pet(s, g) }));
    if (g.progress.flag('f.amiga')) {
      carente.x = 320;
      s.to(carente.el, { x: 320, duration: 0 });
      carente.follow(s.duda);
    } else carente.hideNow();

    // A antissocial só aparece quando não quer ser vista.
    s.arisca = new Cat(s, 'antissocial', {
      x: 815, y: 752, scale: 0.6, z: 700, walk: false,
      onTap: async (c) => {
        c.mood('annoyed');
        c.bubble('Não.');
        g.audio.sfx('hiss');
        await g.sayNext('f.arisca', D.antissocial);
        await g.bother();
        await c.walkTo(1480, { speed: 520 });
        await c.show(false, 0.3);
        s.wait(9).then(() => { c.mood(); c.x = 815; s.to(c.el, { x: 815, duration: 0 }); c.pose('sit'); c.show(true); });
      },
    });

    const face = s.actor({
      id: 'arvore', x: 240, y: 600, html: art.treeFace(), hit: [-75, -230, 150, 330], z: 500, reach: 110, label: 'Árvore muito velha',
      onTap: async (a) => {
        s.to(a.art, { opacity: 1, duration: 0.6 });
        g.audio.sfx('creak');
        await g.sayNext('f.arvore', D.arvore);
        s.to(a.art, { opacity: 0, duration: 1 });
      },
    });
    face.art.style.opacity = 0;

    s.actor({
      id: 'arbusto', x: 410, y: 775, html: art.bush(), z: 765, label: 'Arbusto que se mexe', reach: 120,
      onTap: async (a) => {
        s.to(a.art, { x: 7, duration: 0.06, yoyo: true, repeat: 9 });
        const first = !g.progress.flag('f.arbusto');
        if (first) {
          const spy = new Cat(s, 'antissocial', { id: 'espia', x: 410, y: 775, scale: 0.6, z: 760 });
          spy.mood('annoyed');
          await spy.move({ y: 700, duration: 0.5, ease: 'back.out(2)' });
          await g.sayNext('f.arbusto', D.arbusto);
          await spy.move({ y: 800, duration: 0.25, ease: 'power2.in' });
          spy.destroy();
        } else await g.sayNext('f.arbusto', D.arbusto);
      },
    });

    const door = s.actor({
      id: 'taverna', x: 1725, y: 760, html: art.door(lit(g) === 3), hit: [-75, -240, 150, 240], z: 690, reach: 20, label: 'Porta da taverna',
      onTap: async () => {
        if (lit(g) < 3) return g.say(D.portaFechada);
        g.goto(2, 'porta');
      },
    });

    MUSHROOMS.forEach((x, i) => {
      const flag = `f.cog${i}`;
      const on = Boolean(g.progress.flag(flag));
      if (on) s.light(x, 700, 230, '120,240,220', { flicker: false, alpha: 0.5 });
      s.actor({
        id: `cogumelo${i + 1}`, x, y: 786, html: art.shroom(on), z: 780, scale: 0.95, hint: !on, label: on ? 'Cogumelo aceso' : 'Cogumelo apagado', reach: 105,
        onTap: async (a) => {
          if (g.progress.flag(flag)) return g.say(D.cogumeloAceso);
          g.progress.set(flag);
          const n = lit(g);
          a.set(art.shroom(true));
          a.el.setAttribute('aria-label', 'Cogumelo aceso');
          g.audio.sfx('mushroom', n - 1);
          g.burst(a, 16, 90);
          const l = s.light(x, 700, 230, '120,240,220', { flicker: false, alpha: 0.5 });
          s.to(l, { opacity: 0.5, startAt: { opacity: 0 }, duration: 0.8 });
          await s.wait(0.5);
          if (n === 3) {
            await s.pan(1660, 1.5);
            door.set(art.door(true));
            s.light(1725, 640, 330, '255,190,100');
            g.audio.sfx('chime');
            await s.wait(0.7);
            g.mood(1);
          }
          await g.say(D.cogumelos[n - 1]);
          g.goal(n === 3 ? 'Entrar na taverna.' : `Acordar os cogumelos (${n} de 3).`);
        },
      });
    });
    if (lit(g) === 3) s.light(1725, 640, 330, '255,190,100');

    s.actor({ id: 'placa', x: 1500, y: 772, html: art.sign(), z: 740, label: 'Placa de madeira', onTap: () => g.say(D.placa) });

    s.actor({
      id: 'coruja', x: 1255, y: 372, html: art.owl(), walk: false, scale: 0.85, z: 300, hint: false, label: 'Coruja',
      onTap: async (a) => {
        s.to(a.art, { rotation: 5, duration: 0.1, yoyo: true, repeat: 3 });
        const n = await g.sayNext('f.coruja', D.coruja);
        if (n === 3) g.secret('coruja');
      },
    });

    const eyes = s.actor({
      id: 'olhos', x: 925, y: 610, html: eyesInDark(), walk: false, scale: 0.8, layer: midStage, hint: false, label: 'Olhos na escuridão',
      onTap: async (a) => {
        g.audio.sfx('ooo');
        await g.sayNext('f.olhos', D.olhos);
        await s.to(a.art, { opacity: 0, duration: 0.3 });
        s.wait(8).then(() => s.to(a.art, { opacity: 1, duration: 1 }));
      },
    });
    eyes.el.style.zIndex = 3;

    s.actor({ id: 'pegadas', x: 720, y: 930, html: paws(), z: 900, hint: false, label: 'Pegadas', onTap: async (a) => { g.burst(a, 10, 30); if (!g.secret('pegadas')) await g.say(D.pegadas); } });

    s.snap(s.duda.x + 120);

    // O encontro com a carente acontece no caminho, sem depender de achar nada.
    s.onTick(() => {
      if (!g.progress.flag('f.amiga') && !s.meeting && !s.locked && s.duda.x > 500) this.meet(s, g);
    });
  },

  async enter(s, g) {
    if (!g.progress.flag('f.intro')) {
      await g.say(D.chegada);
      g.progress.set('f.intro');
    }
    const n = lit(g);
    g.goal(n === 3 ? 'Entrar na taverna.' : `Acordar os cogumelos (${n} de 3).`);
  },

  async meet(s, g) {
    s.meeting = true;
    s.locked = true;
    s.duda.walkTo(s.duda.x);
    const c = s.carente;
    await c.show(true, 0.01);
    s.look(s.duda.x + 100);
    await c.walkTo(s.duda.x + 135, { speed: 520 });
    c.face(-1);
    s.duda.face(1);
    s.duda.mood('chocada');
    c.meow('MIAAAAAU!');
    await g.say(D.chegaCarente);
    s.duda.mood('irritada');
    if ((await g.choose(D.carinhoOferta, D.carinhoOpcoes)) === 1) {
      c.mood('sad');
      await g.say(D.ignorada);
      c.mood();
    }
    c.pose('belly');
    await g.pet(c, { closeup: true });
    c.pose('sit');
    g.mood(1);
    await g.say(D.depoisCarinho);
    g.progress.set('f.amiga');
    c.follow(s.duda);
    s.locked = false;
  },

  async pet(s, g) {
    s.carente.busy = true;
    s.carente.pose('belly');
    if (await g.pet(s.carente)) await g.sayNext('f.pet', D.carentePet);
    s.carente.pose('sit');
    s.carente.busy = false;
  },
};
