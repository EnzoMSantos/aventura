import { gsap } from 'gsap';
import { el, reducedMotion } from '../core/util.js';
import { CONFIG, fill } from '../config.js';
import { catPortrait } from '../art/cat.js';
import { dudaPortrait } from '../art/duda.js';
import { narratorPortrait, toadPortrait, ghostPortrait, beastPortrait } from '../art/people.js';
import { grandpaPortrait } from '../art/grandpa.js';

const { carente, antissocial } = CONFIG.personalidades;

/** Quem fala: nome, retrato e "tom" do bip de voz. */
const SPEAKERS = {
  narrador: { nome: 'Narrador', art: narratorPortrait, voice: 0 },
  duda: { nome: CONFIG.heroina, art: dudaPortrait, voice: 4 },
  carente: { nome: CONFIG.gatas[carente].nome, art: () => catPortrait(carente), cls: 'is-needy', voice: 9 },
  antissocial: { nome: CONFIG.gatas[antissocial].nome, art: () => catPortrait(antissocial, { sleepy: true }), cls: 'is-loner annoyed', voice: 6 },
  osvaldo: { nome: 'Seu Osvaldo', art: toadPortrait, voice: -2 },
  vo: { nome: CONFIG.avo, art: grandpaPortrait, voice: -1 },
  fantasma: { nome: 'Fantasma', art: ghostPortrait, voice: 3 },
  gervasio: { nome: 'Gervásio', art: beastPortrait, voice: 7 },
  misterio: { nome: '???', art: beastPortrait, cls: 'in-shadow', voice: 7 },
};

/**
 * Diálogos reutilizáveis.
 * Uma fala é [quem, texto, expressão?]. `say` recebe uma lista de falas; `choose`, opções.
 */
export class DialogueSystem {
  constructor(root, audio) {
    this.audio = audio;
    this.root = root;
    this.root.innerHTML = `
      <div class="dlg-catch"></div>
      <div class="dlg-choices"></div>
      <div class="dlg-box" role="dialog" aria-live="polite">
        <div class="dlg-portrait"></div>
        <p class="dlg-name"></p>
        <p class="dlg-text"></p>
        <button type="button" class="dlg-next" aria-label="Continuar"><i></i></button>
      </div>`;
    const q = (s) => this.root.querySelector(s);
    [this.catch, this.choices, this.box, this.portrait, this.name, this.text] = ['.dlg-catch', '.dlg-choices', '.dlg-box', '.dlg-portrait', '.dlg-name', '.dlg-text'].map(q);
    this.catch.addEventListener('click', () => this.#advance());
    this.box.addEventListener('click', () => this.#advance());
    this.onLift = () => {};
    this.token = 0;
  }

  get active() {
    return this.root.classList.contains('open');
  }

  async #open() {
    if (this.active) return;
    this.root.classList.add('open');
    gsap.killTweensOf(this.box);
    gsap.fromTo(this.box, { y: 46, autoAlpha: 0, rotation: 0 }, { y: 0, autoAlpha: 1, duration: 0.38, ease: 'back.out(1.5)' });
  }
  close() {
    if (!this.active) return;
    this.root.classList.remove('open');
    this.onLift(0);
    gsap.killTweensOf(this.box);
    gsap.to(this.box, { y: 30, autoAlpha: 0, duration: 0.2 });
  }
  /** Descarta qualquer conversa pendente (troca de cena). */
  cancel() {
    this.token++;
    clearInterval(this.typing);
    this.resolve = null;
    this.choices.innerHTML = '';
    this.close();
  }

  #advance() {
    if (performance.now() - this.shownAt < 160) return;
    if (this.typing) return this.#finishTyping();
    if (this.choices.childElementCount) return;
    const go = this.resolve;
    this.resolve = null;
    if (go) {
      this.audio.sfx('tap');
      go();
    }
  }
  #finishTyping() {
    clearInterval(this.typing);
    this.typing = null;
    this.text.innerHTML = '';
    this.text.textContent = this.full;
    this.box.classList.add('ready');
    this.portrait.classList.remove('talking');
  }

  #line([who, raw, mood]) {
    const sp = SPEAKERS[who];
    const text = fill(raw);
    this.full = text;
    if (this.who !== who || !this.active) {
      this.portrait.className = `dlg-portrait ${sp.cls ?? ''}`;
      this.portrait.innerHTML = sp.art();
      gsap.fromTo(this.portrait, { scale: 0.7, rotation: -8 }, { scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(2.4)' });
    }
    this.who = who;
    this.box.dataset.who = who;
    this.portrait.dataset.mood = mood ?? (who === 'duda' ? 'irritada' : '');
    for (const c of ['happy', 'sad', 'meow']) this.portrait.classList.toggle(c, mood === c);
    this.name.textContent = sp.nome;
    this.box.classList.remove('ready');
    this.shownAt = performance.now();
    this.#open();
    // O texto inteiro ocupa o espaço desde o início, para a caixa não pular.
    const shown = el('span');
    const rest = el('span', 'ghosted');
    this.text.replaceChildren(shown, rest);
    rest.textContent = text;
    requestAnimationFrame(() => this.onLift(this.box.offsetHeight));
    clearInterval(this.typing);
    if (reducedMotion()) return this.#finishTyping();
    this.portrait.classList.add('talking');
    let i = 0;
    this.typing = setInterval(() => {
      i += 1;
      shown.textContent = text.slice(0, i);
      rest.textContent = text.slice(i);
      if (i % 3 === 0) this.audio.sfx('blip', sp.voice);
      if (i >= text.length) this.#finishTyping();
    }, 21);
  }

  async say(lines, keepOpen = false) {
    const mine = this.token;
    for (const line of lines) {
      this.#line(line);
      await new Promise((ok) => (this.resolve = ok));
      if (mine !== this.token) return new Promise(() => {});
    }
    if (!keepOpen) this.close();
  }

  /** Mostra uma fala com opções; devolve o índice escolhido. */
  async choose(line, options) {
    const mine = this.token;
    this.#line(line);
    const picked = await new Promise((ok) => {
      this.choices.replaceChildren(
        ...options.map((label, i) => {
          const b = el('button', 'btn btn-choice');
          b.textContent = fill(label);
          b.addEventListener('click', () => ok(i));
          return b;
        }),
      );
      gsap.fromTo([...this.choices.children], { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, delay: 0.25, duration: 0.3 });
    });
    if (mine !== this.token) return new Promise(() => {});
    this.audio.sfx('tap');
    this.choices.innerHTML = '';
    if (this.typing) this.#finishTyping();
    this.close();
    return picked;
  }

  /** A caixa leva uma patada. */
  swat() {
    gsap.timeline().to(this.box, { rotation: -7, x: -14, duration: 0.09 }).to(this.box, { rotation: 0, x: 0, duration: 1.1, ease: 'elastic.out(1.2,.3)' });
  }
}
