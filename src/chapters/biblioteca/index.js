import * as art from './art.js';
import D from '../../data/dialogues/biblioteca.js';
import { Duda } from '../../characters/Duda.js';
import { Cat } from '../../characters/Cat.js';
import { eyesInDark } from '../../art/people.js';
import { grandpaChair } from '../../art/grandpa.js';
import { specialBook } from '../../art/objects.js';
import { readBook } from '../../components/BookReader.js';

const LADDER_X = [1120, 1440];
const TOP = art.SHELF_TOP - 24;

export default {
  scene: { id: 'biblioteca', width: art.W, ground: 780, particles: ['poeira'], tint: '#14102c', walk: [90, 1950] },

  hint(s, g) {
    const f = (k) => g.progress.flag(`b.${k}`);
    if (f('lido')) return D.dica.saida;
    if (f('caiu')) return D.dica.livro;
    if (f('patada')) return D.dica.ronronar;
    if (f('escada')) return D.dica.gata;
    if (f('viu')) return D.dica.escada;
    return f('catalogo') ? D.dica.gata : D.dica.catalogo;
  },

  goal(g) {
    const f = (k) => g.progress.flag(`b.${k}`);
    g.goal(f('lido') ? 'Atravessar a passagem atrás da estante.' : f('caiu') ? 'Pegar o livro que caiu.' : f('patada') ? 'Incomodar a {antissocial} com um ronronar bem alto.' : f('viu') || f('escada') ? 'Alcançar o livro no alto da estante.' : 'Encontrar o livro especial.');
  },

  async build(s, g) {
    const f = (k) => g.progress.flag(`b.${k}`);
    await Promise.all([s.paint(0.12, art.outside(), { z: 0 }), s.paint(0.55, art.back(), { z: 2 }), s.paint(1, art.main(), { z: 6 }), s.paint(1.3, art.front(), { z: 14, width: 2760 })]);
    const beams = s.stage(0.55, 3);
    s.main = null;
    s.stage(1, 8);
    for (const x of [330, 860, 1390]) s.actor({ id: `raio${x}`, x: x + 210, y: 900, html: art.beam(), layer: beams, cls: 'beam' });
    s.light(1290, 640, 190, '255,196,110', { alpha: 0.5 });
    s.light(930, 660, 170, '255,196,110', { alpha: 0.45 });
    s.light(1800, 650, 180, '255,196,110', { alpha: 0.45 });
    s.duda = new Duda(s, 130);
    s.exit = { x: 1960, y: 760 };

    s.actor({
      id: 'vo', x: 400, y: 786, html: grandpaChair(), vb: [-150, -325, 300, 330], hit: [-110, -315, 220, 310], z: 770, reach: 170, scale: 0.94, label: 'O avô da Duda, descansando os olhos',
      onTap: async (a) => {
        const n = (g.progress.flag('b.vo') || 0) + 1;
        if (n === 2) return void (await g.sayNext('b.vo', D.vo));
        a.el.querySelector('.asleep')?.classList.remove('asleep');
        await g.sayNext('b.vo', D.vo);
        s.wait(1.5).then(() => a.art.firstElementChild.classList.add('asleep'));
      },
    });
    s.actor({
      id: 'globo', x: 640, y: 782, html: art.globe(), z: 765, label: 'Globo de um mundo inventado',
      onTap: async (a) => {
        a.el.classList.add('spin');
        g.audio.sfx('creak');
        await g.sayNext('b.globo', D.globo);
        a.el.classList.remove('spin');
      },
    });
    s.actor({
      id: 'catalogo', x: 820, y: 786, html: art.desk(), z: 768, label: 'Mesa com o catálogo da biblioteca', reach: 160,
      onTap: async () => {
        g.audio.sfx('page');
        await g.say(f('catalogo') ? D.catalogoDepois : D.catalogo);
        g.progress.set('b.catalogo');
        this.goal(g);
      },
    });
    s.actor({
      id: 'volume', x: 1010, y: 788, html: art.lectern(), z: 772, label: 'Livro aberto num atril', scale: 0.95,
      onTap: async () => {
        await g.say(D.volume);
        g.secret('marcador');
      },
    });
    const ladder = s.actor({
      id: 'escada', x: LADDER_X[f('escada')], y: 762, html: art.ladder(), z: 757, label: 'Escada com rodinhas', reach: 60,
      onTap: async (a) => {
        if (f('escada')) return g.say(D.escadaDepois);
        g.audio.sfx('creak');
        s.look(1330);
        s.duda.walkTo(LADDER_X[1] - 110);
        await a.move({ x: LADDER_X[1], duration: 1.4, ease: 'power2.inOut' });
        s.shake(4, 0.3);
        g.progress.set('b.escada');
        await g.say(D.escada);
        this.goal(g);
      },
    });

    // ── Livro e gatas ──
    const book = s.actor({
      id: 'livro', x: 1550, y: TOP + 6, html: specialBook(), z: 758, scale: 0.6, label: 'Livro brilhante', reach: 95,
      onTap: async (a) => {
        g.burst(a, 26, 60);
        g.audio.sfx('treasure');
        await a.show(false, 0.4);
        await readBook(g, D.paginas.map((text, i) => ({ text, art: art.plates[i]() })));
        g.progress.set('b.lido');
        g.mood(1);
        await g.say(D.depoisLivro.slice(0, 3));
        await s.pan(1920, 1.3);
        this.open(s, g);
        await g.say(D.depoisLivro.slice(3));
        this.goal(g);
      },
    });
    if (f('lido')) book.hideNow();
    else if (f('caiu')) this.dropBook(s, book, 0);
    else {
      book.enable(false);
      s.to(book.art, { rotation: 90, duration: 0 });
    }

    if (!f('caiu') && !f('lido')) {
      const arisca = (s.arisca = new Cat(s, 'antissocial', {
        x: 1550, y: TOP - 30, scale: 0.72, pose: 'sleep', z: 759, walk: false, hint: true,
        onTap: (c) => this.climb(s, g, c, ladder),
      }));
      arisca.face(1);
    }
    const carente = (s.carente = new Cat(s, 'carente', { x: 250, y: 800, scale: 0.72, z: 801, onTap: (c) => this.purr(s, g, c, book) }));
    carente.follow(s.duda, 135);

    // ── Segredos e extras ──
    s.actor({ id: 'telescopio', x: 1690, y: 800, html: art.telescope(), z: 780, scale: 0.95, label: 'Telescópio', onTap: async () => { await g.say(D.telescopio); g.secret('telescopio'); } });
    s.actor({
      id: 'grito', x: 160, y: 612, html: art.angryBook(), z: 759, scale: 0.7, hint: false, label: 'Livro que rosna', reach: 60,
      onTap: async (a) => {
        s.to(a.art, { rotation: 7, duration: 0.05, yoyo: true, repeat: 15 });
        s.duda.mood('chocada');
        g.audio.sfx('scream');
        s.shake(9, 0.6);
        await s.wait(0.6);
        await g.say(D.grito);
        s.duda.mood('irritada');
        g.secret('grito');
      },
    });
    s.actor({ id: 'olhos', x: 1215, y: 560, html: eyesInDark(), z: 300, scale: 0.55, hint: false, label: 'Olhos na sombra', onTap: async (a) => { await g.say(D.olhos); a.show(false, 0.3); } });

    s.door = s.actor({ id: 'passagem', x: 1945, y: 766, html: art.secretDoor(), z: 756, reach: 30, hint: false, label: 'Última estante', onTap: () => (f('lido') ? void g.goto(4, 'escuridao') : g.say(D.portaFechada)) });
    if (f('lido')) this.open(s, g, true);
    s.snap(200);
  },

  open(s, g, instant) {
    if (!instant) {
      g.audio.sfx('rumble');
      s.shake(8, 0.8);
    }
    s.to(s.door.el.querySelector('.book-door'), { scaleX: 0.14, duration: instant ? 0 : 1.5, ease: 'power2.inOut' });
  },

  dropBook(s, book, dur = 0.6) {
    book.enable(true);
    s.to(book.art, { rotation: 0, duration: dur });
    return book.move({ x: 1590, y: 800, scale: 0.85, duration: dur, ease: 'bounce.out' });
  },

  async climb(s, g, cat, ladder) {
    const f = (k) => g.progress.flag(`b.${k}`);
    if (!f('escada')) {
      s.duda.walkTo(1400);
      await g.say(D.altaDemais);
      g.progress.set('b.viu');
      return this.goal(g);
    }
    const d = s.duda;
    await d.walkTo(ladder.x);
    d.el.style.zIndex = 758;
    d.el.classList.add('walking');
    await d.move({ y: 560, duration: 1.1, ease: 'none' });
    d.el.classList.remove('walking');
    cat.pose('sit');
    cat.face(-1);
    cat.mood('annoyed');
    if (f('patada')) {
      cat.pose('sleep');
      await g.say(D.tentativaDepois);
    } else {
      await g.say(D.tentativa, true);
      g.audio.sfx('hiss');
      await g.swat('dialogue');
      await g.bother();
      d.mood('chocada');
      await g.say(D.patada);
      d.mood('irritada');
      g.progress.set('b.patada');
    }
    d.el.classList.add('walking');
    await d.move({ y: s.ground, duration: 0.7, ease: 'none' });
    d.el.classList.remove('walking');
    d.el.style.zIndex = s.ground + 3;
    cat.pose('sleep');
    this.goal(g);
  },

  async purr(s, g, cat, book) {
    const f = (k) => g.progress.flag(`b.${k}`);
    cat.busy = true;
    cat.pose('belly');
    const plan = f('patada') && !f('caiu');
    if (await g.pet(cat, { closeup: plan })) {
      if (!plan) await g.sayNext('b.pet', D.carenteAntes);
      else {
        g.audio.purr(1);
        cat.mood('happy');
        s.shake(7, 1.6);
        await g.say(D.ronronar.slice(0, 2));
        await s.pan(1520, 1.1);
        const a = s.arisca;
        a.pose('sit');
        a.mood('annoyed');
        a.enable(false);
        await g.say(D.ronronar.slice(2));
        g.audio.purr(0);
        await a.jump(1760, 800, 60);
        a.walkTo(2120, { speed: 420 }).then(() => a.show(false, 0.1));
        await this.dropBook(s, book);
        g.audio.sfx('thud');
        g.progress.set('b.caiu');
        await g.say(D.conflito);
        this.goal(g);
      }
    }
    cat.mood();
    cat.pose('sit');
    cat.busy = false;
  },

  async enter(s, g) {
    if (!g.progress.flag('b.intro')) {
      s.duda.mood('chocada');
      await g.say(D.chegada);
      s.duda.mood('irritada');
      g.progress.set('b.intro');
    }
    this.goal(g);
  },
};
