import * as art from './art.js';
import * as O from '../../art/objects.js';
import D from '../../data/dialogues/taverna.js';
import { Duda } from '../../characters/Duda.js';
import { Cat } from '../../characters/Cat.js';
import { toad, eyesInDark } from '../../art/people.js';
import { grandpa } from '../../art/grandpa.js';
import { reducedMotion } from '../../core/util.js';

const TABLE_Y = 622;
const FOODS = [
  ['pao', 'Pão quentinho', O.bread, 280, 0.72],
  ['torta', 'Torta inteira', O.pie, 384, 0.72],
  ['ensopado', 'Ensopado da casa', O.stew, 492, 0.72],
  ['uvas', 'Cacho de uvas', O.grapes, 582, 0.68],
];
const eaten = (g) => FOODS.filter(([id]) => g.progress.flag(`t.${id}`)).length;

export default {
  scene: { id: 'taverna', width: art.W, ground: 775, particles: ['brasas', 'poeira'], tint: '#1d1016', walk: [80, 1760] },

  hint: (s, g) => (g.progress.flag('t.mapa') ? D.dica.saida : eaten(g) < FOODS.length ? D.dica.comer : D.dica.mapa),

  async build(s, g) {
    await Promise.all([s.paint(0.3, art.outside(), { z: 0 }), s.paint(0.86, art.wall(), { z: 2 }), s.paint(1, art.main(), { z: 6 }), s.paint(1.3, art.front(), { z: 14, width: 2500 })]);
    s.stage(1, 8);
    s.light(905, 640, 460, '255,150,60', { alpha: 0.55 });
    s.light(460, 330, 330, '255,200,110', { alpha: 0.35 });
    s.light(1240, 330, 330, '255,200,110', { alpha: 0.3 });
    s.duda = new Duda(s, 110);
    s.exit = { x: 1770, y: 760 };

    s.actor({ id: 'lustre1', x: 460, y: 300, html: art.chandelier(), z: 990, cls: 'swing' });
    s.actor({ id: 'lustre2', x: 1150, y: 250, html: art.chandelier(), z: 990, cls: 'swing slow' });
    s.actor({ id: 'ervas', x: 700, y: 200, html: art.garlands(), z: 300 });
    s.actor({ id: 'fogo', x: 905, y: 728, html: art.hearth(), z: 500 });
    s.actor({ id: 'mesa', x: 432, y: 790, html: art.table(), z: 781 });

    // ── O Vô ──
    const vo = s.actor({
      id: 'vo', x: 712, y: 782, html: grandpa(), vb: [-130, -390, 260, 400], hit: [-90, -385, 180, 385], z: 760, scale: 0.94, reach: 140, label: 'O avô da Duda',
      onTap: async (a) => {
        a.el.classList.add('waving');
        const n = await g.sayNext('t.vo', D.vo);
        a.el.classList.remove('waving');
        if (n === 3) g.secret('balinha');
      },
    });

    // ── Comidas ──
    const map = s.actor({
      id: 'mapa', x: 430, y: TABLE_Y + 4, html: O.mapScroll(), z: 782, scale: 0.86, label: 'Mapa do tesouro', reach: 210,
      onTap: async (a) => {
        g.audio.sfx('page');
        g.burst(a, 24, 40);
        await a.show(false, 0.4);
        await g.say(D.mapa);
        g.progress.set('t.mapa');
        g.goal('Sair pela porta com o livro entalhado.');
        await s.pan(1700, 1.4);
        g.audio.sfx('chime');
      },
    });
    if (eaten(g) < FOODS.length || g.progress.flag('t.mapa')) map.hideNow();

    for (const [id, label, draw, x, scale] of FOODS) {
      if (g.progress.flag(`t.${id}`)) continue;
      s.actor({
        id, x, y: TABLE_Y, html: draw(), z: 783, scale, label, reach: 60, hit: [-62, -110, 124, 118],
        onTap: async (a) => {
          s.duda.mood('comida');
          g.audio.sfx('munch');
          for (const k of [0.75, 0.45, 0]) {
            await s.to(a.art, { scale: k, rotation: k * 12, duration: 0.17, ease: 'back.out(2)' });
            g.burst(a, 7, 40);
          }
          a.destroy();
          g.progress.set(`t.${id}`);
          await g.say(D.comidas[id]);
          const n = eaten(g);
          if (n === 1) {
            vo.el.classList.add('waving');
            await g.say(D.primeiraMordida);
            vo.el.classList.remove('waving');
          }
          if (n === 2) g.mood(1);
          if (n === FOODS.length) {
            g.mood(1);
            map.show();
            g.audio.sfx('chime');
            await g.say(D.mesaLimpa);
          }
          s.duda.mood('irritada');
          this.goal(g);
        },
      });
    }

    // ── Balcão ──
    s.actor({
      id: 'osvaldo', x: 1235, y: 660, html: toad(), vb: [-130, -260, 290, 270], hit: [-95, -240, 190, 140], z: 700, label: 'Seu Osvaldo, o taverneiro', reach: 60,
      onTap: () => (g.progress.flag('t.mapa') ? g.say(D.osvaldoDepois) : g.sayNext('t.osvaldo', D.osvaldo)),
    });
    s.actor({ id: 'balcao', x: 1240, y: 768, html: art.counter(), z: 720 });
    s.actor({
      id: 'bebida', x: 1096, y: 572, html: O.drink(), z: 721, scale: 0.72, label: 'Bebida misteriosa', reach: 40,
      onTap: async () => {
        const n = await g.sayNext('t.bebida', D.bebida);
        g.audio.sfx('gulp');
        if (n > 2) return;
        s.duda.mood('feliz');
        if (!reducedMotion()) s.el.classList.add('tonta');
        await s.wait(2.4);
        await g.say(D.bebidaDepois);
        s.el.classList.remove('tonta');
        if (n === 1) g.mood(1);
        s.duda.mood('irritada');
      },
    });
    s.actor({
      id: 'caldeirao', x: 905, y: 690, html: art.cauldron(), z: 520, scale: 0.72, label: 'Caldeirão borbulhante', reach: 120,
      onTap: async () => {
        const eye = s.actor({ id: 'olho', x: 905, y: 700, html: art.stalkEye(), z: 519, scale: 0.8 });
        await eye.move({ y: 636, duration: 0.7, ease: 'back.out(1.6)' });
        await g.sayNext('t.caldeirao', D.caldeirao);
        await eye.move({ y: 706, duration: 0.3 });
        eye.destroy();
      },
    });

    // ── Segredos e criatura ──
    s.actor({
      id: 'barril', x: 1610, y: 790, html: '', vb: [-60, -160, 120, 160], z: 792, hint: false, label: 'Barril suspeito',
      onTap: async (a) => {
        if (!g.progress.flag('t.queijo')) {
          const c = s.actor({ id: 'queijo', x: 1610, y: 700, html: O.cheese(), z: 791, scale: 0.7 });
          await c.move({ y: 632, duration: 0.6, ease: 'back.out(2)' });
          g.audio.sfx('munch');
          g.burst(a, 14, 170);
          g.progress.set('t.queijo');
          s.wait(4).then(() => c.show(false));
        }
        await g.say(D.barril);
        g.secret('queijo');
      },
    });
    const eyes = s.actor({
      id: 'olhos', x: 1502, y: 762, html: eyesInDark(), z: 779, scale: 0.55, label: 'Olhos entre os barris', hit: [-60, -110, 120, 120],
      onTap: async (a) => {
        await g.say(D.olhos);
        a.show(false, 0.3);
      },
    });
    eyes.touched();

    // ── As gatas ──
    const carente = (s.carente = new Cat(s, 'carente', {
      x: 990, y: 800, scale: 0.72, z: 801, pose: 'sleep',
      onTap: async (c) => {
        c.pose('belly');
        if (await g.pet(c)) await g.sayNext('t.pet', D.carente);
        c.pose('sleep');
      },
    }));
    carente.face(1);
    const arisca = new Cat(s, 'antissocial', {
      x: 1405, y: 300, scale: 0.6, z: 400, walk: false,
      onTap: async (c) => {
        const n = await g.bother();
        c.mood('annoyed');
        g.audio.sfx('hiss');
        if (n % 2 === 0) await g.swat();
        else {
          const cup = s.actor({ id: 'caneca', x: 1330, y: 300, html: O.mug(), z: 799, scale: 0.8 });
          await s.wait(0.25);
          s.to(cup.art, { rotation: 260, duration: 0.7, transformOrigin: '0 -30px' });
          await cup.move({ y: 760, x: 1300, duration: 0.7, ease: 'power2.in' });
          g.audio.sfx('crash');
          s.shake(5, 0.3);
          cup.show(false, 0.3).then(() => cup.destroy());
        }
        await g.sayNext('t.arisca', D.antissocial);
        s.wait(3).then(() => c.mood());
      },
    });
    arisca.face(-1);

    s.actor({
      id: 'saida', x: 1770, y: 768, html: art.exitDoor(), z: 690, reach: 30, label: 'Porta com um livro entalhado',
      onTap: () => (g.progress.flag('t.mapa') ? void g.goto(3, 'pagina') : g.say(D.portaFechada)),
    });
    s.snap(200);
  },

  goal(g) {
    const n = eaten(g);
    if (g.progress.flag('t.mapa')) g.goal('Sair pela porta com o livro entalhado.');
    else if (n === FOODS.length) g.goal('Pegar o mapa na mesa.');
    else g.goal(g.progress.flag('t.osvaldo') || n ? `Comer tudo o que está em cima do mapa (${n} de ${FOODS.length}).` : 'Conversar com o Seu Osvaldo, no balcão. Ou comer. Provavelmente comer.');
  },

  async enter(s, g) {
    if (!g.progress.flag('t.intro')) {
      await g.say(D.chegada.slice(0, 4));
      s.duda.mood('chocada');
      const vo = s.actors.get('vo');
      vo.el.classList.add('waving');
      await s.pan(560, 1);
      await g.say(D.chegada.slice(4));
      vo.el.classList.remove('waving');
      s.duda.mood('irritada');
      g.progress.set('t.intro');
    }
    this.goal(g);
  },
};
