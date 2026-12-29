import { gsap } from 'gsap';
import * as art from './art.js';
import D from '../../data/dialogues/mansao.js';
import { Duda } from '../../characters/Duda.js';
import { Cat } from '../../characters/Cat.js';
import { ghost } from '../../art/people.js';
import { vase, gift } from '../../art/objects.js';
import { el } from '../../core/util.js';

const FRAMES = [
  { id: 'gata', x: 430, y: 480, tilt: -9, label: 'Quadro torto de uma gata com coroa', draw: art.portraitCat },
  { id: 'campo', x: 1010, y: 470, tilt: 8, label: 'Quadro torto de uma paisagem', draw: () => art.portraitField(0) },
  { id: 'navio', x: 1700, y: 440, tilt: -12, label: 'Quadro torto de um navio', draw: art.portraitShip },
];
const straight = (g) => FRAMES.filter((q) => g.progress.flag(`m.${q.id}`)).length;

export default {
  scene: { id: 'mansao', width: art.W, ground: 780, particles: ['cinzas'], tint: '#0a0816', walk: [100, 2080] },

  hint(s, g) {
    if (straight(g) === 3) return D.dica.saida;
    return g.progress.flag('m.fantasma') ? D.dica.quadros : D.dica.explorar;
  },
  goal(g) {
    const n = straight(g);
    g.goal(n === 3 ? 'Entrar na passagem da lareira.' : g.progress.flag('m.fantasma') || n ? `Endireitar os quadros tortos (${n} de 3).` : 'Explorar o corredor com a lanterna.');
  },

  async build(s, g) {
    const f = (k) => g.progress.flag(`m.${k}`);
    await Promise.all([s.paint(0.3, art.outside(), { z: 0 }), s.paint(0.9, art.wall(), { z: 2 }), s.paint(1, art.main(), { z: 6 }), s.paint(1.35, art.front(), { z: 14, width: 3000 })]);
    s.stage(1, 8);
    s.fog(800, 200, 'rgba(150,140,210,.34)', { z: 12, dur: 38 });
    s.duda = new Duda(s, 190, { lantern: true });
    s.exit = { x: 2010, y: 760 };
    this.darkness(s, g);

    const door = s.actor({ id: 'porta', x: 170, y: 768, html: art.doorSlam(), z: 690, scale: 0.95, label: 'Porta de entrada', reach: 40, hint: false, onTap: async () => { g.audio.sfx('creak'); await g.say(D.portaTranca); } });
    const leaf = door.el.querySelector('.slam');
    if (!f('intro')) gsap.set(leaf, { scaleX: 0.3 });
    s.leaf = leaf;

    // ── Quadros ──
    for (const q of FRAMES) {
      const fixed = Boolean(f(q.id));
      const a = s.actor({
        id: `quadro-${q.id}`, x: q.x, y: q.y, html: q.draw(), z: 300, hint: !fixed, label: q.label, reach: 80,
        onTap: async (a2) => {
          if (f(q.id)) return g.say(D.quadroReto);
          g.audio.sfx('creak');
          await s.to(a2.art, { rotation: 0, duration: 0.7, ease: 'back.out(3)' });
          g.audio.sfx('chime');
          g.burst(a2, 14, 90);
          g.progress.set(`m.${q.id}`);
          const end = q.id === 'campo' && s.fieldStage === 3;
          await g.say(end ? D.quadros.campoFim : D.quadros[q.id]);
          const n = straight(g);
          if (n < 3) await g.say(D.restam[n - 1]);
          else await this.open(s, g);
          this.goal(g);
        },
      });
      const box = a.art.querySelector('svg').getBBox();
      a.art.style.transformOrigin = `0 ${-box.height}px`;
      gsap.set(a.art, { rotation: fixed ? 0 : q.tilt });
      if (q.id === 'campo') s.field = a;
    }
    s.fieldStage = 0;

    const baron = s.actor({
      id: 'barao', x: 1255, y: 470, html: art.portraitBaron(false), z: 300, label: 'Retrato de um barão que encara', reach: 80,
      onTap: async () => {
        const n = f('barao') + 1;
        if (n === 3) {
          baron.set(art.portraitBaron(true));
          s.wait(4).then(() => baron.set(art.portraitBaron(false)));
        }
        await g.sayNext('m.barao', D.barao);
        if (n === 3) g.secret('quadro');
      },
    });

    // ── Mesa e vaso ──
    s.actor({ id: 'console', x: 760, y: 776, html: art.consoleTable(), z: 740 });
    s.vase = s.actor({ id: 'vaso', x: 800, y: 620, html: vase(), z: 741, scale: 0.85 });
    const shards = (s.shards = s.actor({ id: 'cacos', x: 880, y: 796, html: art.shards(), z: 790, hint: false, label: 'Cacos do vaso', onTap: () => g.say(D.cacos) }));
    if (f('vaso')) s.vase.hideNow();
    else shards.hideNow();

    // ── Relógio e fantasma ──
    s.ghost = s.actor({ id: 'fantasma', x: 1400, y: 720, html: ghost(), vb: [-130, -285, 260, 300], z: 700, cls: 'floaty' });
    s.ghost.hideNow();
    s.actor({
      id: 'relogio', x: 1400, y: 778, html: art.clock(), z: 735, label: 'Relógio de pêndulo', reach: 150,
      onTap: () => this.haunt(s, g),
    });

    s.actor({ id: 'presente', x: 1575, y: 800, html: gift(), z: 779, scale: 0.6, hint: false, label: 'Algo brilhando no canto', onTap: async (a) => { g.burst(a, 18, 30); if (!g.secret('presente')) await g.say(D.presente); } });

    s.shadow = s.actor({ id: 'vulto', x: 1330, y: 590, html: art.shadowFig(), z: 1, scale: 0.8, layer: s.layers[1].el });
    s.shadow.hideNow();

    // ── Lareira ──
    s.fire = s.actor({ id: 'lareira', x: 2010, y: 772, html: art.fireplace(), vb: [-165, -700, 330, 700], hit: [-110, -380, 220, 380], z: 690, hint: false, reach: 30, label: 'Lareira apagada', onTap: () => (straight(g) === 3 ? void g.goto(5, 'passagem') : g.say(D.lareiraFechada)) });
    gsap.set(s.fire.el.querySelector('.passage'), { opacity: straight(g) === 3 ? 1 : 0 });
    if (straight(g) === 3) this.glowOpen(s, 0);

    s.carente = new Cat(s, 'carente', { x: 90, y: 800, scale: 0.72, z: 801, onTap: async (c) => { c.busy = true; c.pose('belly'); if (await g.pet(c)) await g.sayNext('m.pet', D.carente); c.pose('sit'); c.busy = false; } });
    s.carente.follow(s.duda, 130);

    s.snap(260);
    this.events(s, g);
  },

  /** Escuridão com um furo de luz: segue o dedo e volta para a lanterna. */
  darkness(s, g) {
    const d = el('div', 'darkness');
    s.el.append(d);
    let x = null;
    let y = null;
    s.onTick((dt, t) => {
      const lamp = s.toScreen(s.duda.x + 10, s.duda.y - 130);
      const touching = g.interaction.pointer && g.interaction.at && !s.locked;
      const to = touching ? g.interaction.at : lamp;
      if (x === null) [x, y] = [lamp.x, lamp.y];
      const k = Math.min(1, dt * (touching ? 13 : 5));
      x += (to.x - x) * k;
      y += (to.y - y) * k;
      const pulse = 1 + Math.sin(t * 7) * 0.006;
      d.style.transform = `translate3d(${x}px,${y}px,0) scale(${pulse})`;
    });
    s.dark = d;
  },

  /** Pequenos acontecimentos que dependem de onde ela está (e de para onde não está olhando). */
  events(s, g) {
    const f = (k) => g.progress.flag(`m.${k}`);
    const run = async (fn) => {
      s.locked = true;
      s.duda.walkTo(s.duda.x);
      try {
        await fn();
      } finally {
        if (!s.dead) s.locked = false;
      }
    };
    let away = false;
    s.onTick(() => {
      // O vulto do quadro só anda quando a paisagem está fora da tela.
      const seen = s.visible(FRAMES[1].x, 120);
      if (!seen) away = true;
      else if (away) {
        away = false;
        if (s.fieldStage < 3) s.field.set(art.portraitField(++s.fieldStage));
      }
      if (s.locked || !f('intro')) return;
      if (!f('vaso') && s.duda.x > 640) {
        g.progress.set('m.vaso');
        run(async () => {
          s.to(s.vase.art, { rotation: 100, duration: 0.55, ease: 'power1.in' });
          await s.vase.move({ x: 880, y: 780, duration: 0.55, ease: 'power2.in' });
          g.audio.sfx('crash');
          s.shake(9, 0.5);
          s.vase.hideNow();
          s.shards.show(true, 0.1);
          s.duda.mood('chocada');
          g.mood(-1);
          await g.say(D.vaso);
          s.duda.mood('irritada');
        });
      } else if (!f('sombra') && s.duda.x > 1130) {
        g.progress.set('m.sombra');
        run(async () => {
          await s.pan(1470, 0.9);
          g.audio.sfx('ooo');
          s.shadow.show(true, 0.3);
          await s.shadow.move({ x: 1560, duration: 1.9, ease: 'sine.inOut' });
          s.shadow.show(false, 0.4);
          await g.say(D.sombra);
        });
      }
    });
  },

  async haunt(s, g) {
    const gh = s.ghost;
    const first = !g.progress.flag('m.fantasma');
    g.audio.sfx('thud');
    if (first) await g.say(D.relogio.slice(0, 1));
    gh.x = 1400;
    gsap.set(gh.el, { x: 1400, y: 740, scale: 0.6 });
    g.audio.sfx('ooo');
    gh.show(true, 0.3);
    await gh.move({ x: 1440, y: 660, scale: 1.05, duration: 0.8, ease: 'back.out(1.6)' });
    if (first) {
      s.shake(8, 0.5);
      await g.say(D.relogio.slice(1));
      const c = await g.choose(D.fantasmaPergunta, D.fantasmaOpcoes);
      await g.say(c === 0 ? D.fingir : D.comida);
      await g.say(D.segredo);
      g.progress.set('m.fantasma');
      g.mood(1);
      this.goal(g);
    } else await g.sayNext('m.relogio', D.relogioDepois);
    await gh.move({ y: 420, duration: 0.7, ease: 'power1.in' });
    gh.show(false, 0.3);
  },

  glowOpen(s, dur = 1.8) {
    s.to(s.fire.el.querySelector('.slab-door'), { y: -330, opacity: 0, duration: dur, ease: 'power2.inOut' });
    s.to(s.fire.el.querySelector('.passage'), { opacity: 1, duration: dur });
    s.light(2010, 610, 330, '255,205,120', { alpha: 0.6 });
    s.dark.classList.add('softer');
  },

  async open(s, g) {
    await s.pan(1960, 1.4);
    g.audio.sfx('rumble');
    s.shake(9, 1.4);
    this.glowOpen(s);
    await g.say(D.abre);
    const c = new Cat(s, 'antissocial', { x: 2010, y: 770, scale: 0.7, z: 795, onTap: undefined });
    c.mood('annoyed');
    g.audio.sfx('meh');
    await c.walkTo(1880, { speed: 210, y: 806 });
    await g.say(D.gataSai);
    c.walkTo(1500, { speed: 230 }).then(() => c.show(false, 0.4));
    g.mood(1);
    s.look(1990);
  },

  async enter(s, g) {
    if (!g.progress.flag('m.intro')) {
      await g.say(D.chegada.slice(0, 2));
      g.audio.sfx('creak');
      await s.to(s.leaf, { scaleX: 1, duration: 0.7, ease: 'power3.in' });
      g.audio.sfx('thud');
      s.shake(8, 0.5);
      await g.say(D.portaBate);
      await g.say(D.chegada.slice(2));
      g.progress.set('m.intro');
    }
    this.goal(g);
  },
};
