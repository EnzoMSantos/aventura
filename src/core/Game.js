import { gsap } from 'gsap';
import { ProgressSystem } from '../systems/ProgressSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { DialogueSystem } from '../systems/DialogueSystem.js';
import { InteractionSystem } from '../systems/InteractionSystem.js';
import { Particles } from '../systems/Particles.js';
import { Hud } from '../components/Hud.js';
import { Journal } from '../components/Journal.js';
import { Transitions } from '../components/ChapterTransition.js';
import { petCloseup } from '../components/PetCloseup.js';
import { CHAPTERS } from '../data/chapters.js';
import { SECRETS } from '../data/secrets.js';
import { catPaw } from '../art/cat.js';
import { CONFIG, fill } from '../config.js';
import { Scene } from './Scene.js';
import { el, wait } from './util.js';

const $ = (id) => document.getElementById(id);

/** Maestro: carrega capítulos sob demanda e oferece a eles os sistemas compartilhados. */
export class Game {
  constructor(root) {
    this.root = root;
    this.progress = new ProgressSystem();
    this.audio = new AudioSystem();
    this.dialogue = new DialogueSystem($('dialogue'), this.audio);
    this.dialogue.onLift = (h) => this.scene?.setLift(h);
    this.interaction = new InteractionSystem($('stage'), this);
    this.particles = new Particles($('fx'));
    this.transitions = new Transitions($('transition'), $('stage'), this.audio);
    this.hud = new Hud($('hud'), this);
    this.journal = new Journal($('overlay'), this);
    this.scene = null;

    let raf;
    const resize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        this.scene?.resize();
        this.particles.resize(window.innerWidth, document.documentElement.clientHeight);
        if (this.dialogue.active) this.scene?.setLift(this.dialogue.box.offsetHeight);
      });
    };
    window.addEventListener('resize', resize);
    window.visualViewport?.addEventListener('resize', resize);
    resize();
    gsap.ticker.add((time, ms) => {
      const dt = Math.min(ms, 50) / 1000;
      const dx = this.scene?.tick(dt, time) ?? 0;
      this.particles.tick(dt, dx * 0.7);
      const locked = !this.scene || this.scene.locked;
      if (locked !== this.wasLocked) this.root.classList.toggle('locked', (this.wasLocked = locked));
    });
  }

  async start() {
    await this.#load(0);
    $('loading').classList.add('gone');
    wait(0.8).then(() => $('loading').remove());
    await this.chapter.enter?.(this.scene, this);
  }

  async #load(index) {
    const { default: chapter } = await CHAPTERS[index].load();
    this.dialogue.cancel();
    this.scene?.destroy();
    const scene = new Scene($('stage'), chapter.scene);
    scene.audio = this.audio;
    scene.onStep = () => this.audio.sfx('step');
    this.scene = scene;
    this.chapter = chapter;
    this.index = index;
    this.interaction.bind(scene);
    scene.locked = true;
    await chapter.build(scene, this);
    this.particles.start(chapter.scene.particles ?? []);
    this.audio.ambience(chapter.scene.id);
    this.hud.chapter(index);
    // Já deixa o próximo capítulo no cache enquanto ela joga este.
    if (CHAPTERS[index + 1]) wait(2.5).then(() => CHAPTERS[index + 1].load().catch(() => {}));
  }

  /** Troca de capítulo com a transição pedida. */
  async goto(index, transition = 'pagina') {
    if (this.moving) return;
    this.moving = true;
    this.root.classList.add('moving');
    const from = this.scene;
    from.locked = from.keepLocked = true;
    try {
      const t = this.transitions.get(transition, { index, scene: from });
      await t.cover();
      try {
        await this.#load(index);
      } catch (err) {
        // Falha de rede: uma segunda tentativa antes de pedir para recarregar.
        console.warn('Recarregando capítulo:', err.message);
        await wait(1.2);
        await this.#load(index);
      }
      this.progress.enter(index);
      await t.reveal(this.scene);
    } catch (err) {
      console.error(err);
      this.hud.toast('O caminho sumiu por um instante. Recarregue a página: seu progresso está salvo.', 9);
      throw err;
    } finally {
      this.moving = false;
      this.root.classList.remove('moving');
    }
    const scene = this.scene;
    if (index > 0) this.hud.title(index);
    this.#run(scene);
  }
  async #run(scene) {
    if (this.index > 0) await scene.wait(1.7);
    await this.chapter.enter?.(scene, this);
    if (!scene.dead && !scene.keepLocked) scene.locked = false;
  }

  // ───── Atalhos usados pelos capítulos ─────
  say(lines, keepOpen) {
    return this.dialogue.say(Array.isArray(lines[0]) ? lines : [lines], keepOpen);
  }
  choose(line, options) {
    return this.dialogue.choose(line, options);
  }
  /** Fala diferente a cada toque: percorre a lista e estaciona na última. */
  async sayNext(key, variants) {
    const n = this.progress.count(key);
    await this.say(variants[Math.min(n, variants.length) - 1]);
    return n;
  }
  mood(delta) {
    this.progress.mood(delta);
    this.hud.moodPulse(delta);
  }
  secret(id) {
    if (!this.progress.secret(id)) return false;
    this.audio.sfx('secret');
    this.hud.secret(SECRETS[id]);
    this.particles.burst(window.innerWidth / 2, 130, 26);
    return true;
  }
  goal(text) {
    this.objective = text;
    this.hud.goal(text);
  }
  burst(actor, n = 20, dy = 60) {
    const p = this.scene.toScreen(actor.x, actor.y - dy);
    this.particles.burst(p.x, p.y, n);
  }

  /** Carinho na gata carente: rápido no cenário, com contador para o segredo. */
  async pet(cat, { closeup = false } = {}) {
    let ok = true;
    if (closeup) ok = await petCloseup(this, cat.coat);
    if (!ok) {
      cat.mood('sad');
      await this.say([['carente', '...', 'sad'], ['carente', 'Entendi. Não sou importante.', 'sad'], ['narrador', 'Parabéns. Você magoou uma gata de três quilos.']]);
      return false;
    }
    cat.mood('happy');
    cat.hearts(6);
    this.audio.purr(0.35);
    await this.scene.wait(0.9);
    this.audio.purr(0);
    if (this.progress.count('g.carinhos') >= 7) this.secret('carinho');
    this.scene.wait(1.6).then(() => cat.mood());
    return true;
  }

  /** A gata antissocial dá uma patada na interface. */
  async swat(target = 'hud') {
    const paw = el('div', 'swat-paw', catPaw(CONFIG.personalidades.antissocial));
    $('overlay').append(paw);
    const low = target === 'dialogue';
    gsap.set(paw, low ? { right: '18%', bottom: '-420px', rotation: -8 } : { left: '4%', top: '-420px', rotation: 176 });
    await gsap.to(paw, { y: low ? -300 : 330, duration: 0.2, ease: 'power3.in' });
    this.audio.sfx('swat');
    if (low) this.dialogue.swat();
    else this.hud.swat();
    this.scene.shake(6, 0.4);
    await gsap.to(paw, { y: 0, duration: 0.45, delay: 0.12, ease: 'power2.in' });
    paw.remove();
  }

  /** Tentativas de carinho na antissocial, somadas na aventura inteira. */
  async bother() {
    const n = this.progress.count('g.patadas');
    if (n >= 5) this.secret('patada');
    return n;
  }

  restart() {
    this.progress.reset();
    location.reload();
  }
  text = fill;
}
