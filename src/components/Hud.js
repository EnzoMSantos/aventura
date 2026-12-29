import { gsap } from 'gsap';
import { el } from '../core/util.js';
import { fill } from '../config.js';
import { ICONS } from '../art/objects.js';
import { CHAPTERS } from '../data/chapters.js';
import { MOODS } from '../systems/ProgressSystem.js';

const FACES = ['irritada', 'tedio', 'neutra', 'neutra', 'feliz', 'comida'];

export class Hud {
  constructor(root, game) {
    this.game = game;
    this.root = root;
    root.innerHTML = `
      <button type="button" class="hud-btn" data-ui="journal" aria-label="Abrir o diário">${ICONS.journal}</button>
      <div class="hud-mood" role="status"><small>Humor da ${fill('{duda}')}</small><b></b><i><s></s></i></div>
      <button type="button" class="hud-btn" data-ui="hint" aria-label="Pedir uma dica">${ICONS.hint}</button>
      <button type="button" class="hud-btn" data-ui="sound"></button>
      <p class="hud-goal" role="status"></p>`;
    const q = (s) => root.querySelector(s);
    this.moodBox = q('.hud-mood');
    this.goalBox = q('.hud-goal');
    this.soundBtn = q('[data-ui=sound]');
    q('[data-ui=journal]').addEventListener('click', () => game.journal.open());
    q('[data-ui=hint]').addEventListener('click', () => this.#hint());
    this.soundBtn.addEventListener('click', () => this.toggleSound());
    this.#sound();
    this.#mood();
    game.progress.addEventListener('mood', () => this.#mood());
  }
  toggleSound() {
    const { audio, progress } = this.game;
    progress.sound(audio.toggle());
    audio.sfx('chime');
    this.#sound();
  }
  #sound() {
    const { on } = this.game.audio;
    this.soundBtn.innerHTML = on ? ICONS.on : ICONS.off;
    this.soundBtn.setAttribute('aria-label', on ? 'Desligar o som' : 'Ligar o som');
    this.soundBtn.setAttribute('aria-pressed', on);
  }
  #mood() {
    const m = this.game.progress.data.mood;
    this.moodBox.querySelector('b').textContent = MOODS[m];
    this.moodBox.querySelector('s').style.transform = `scaleX(${(m + 0.5) / (MOODS.length - 0.5)})`;
    this.moodBox.dataset.mood = FACES[m];
  }
  moodPulse(delta) {
    gsap.fromTo(this.moodBox, { scale: delta < 0 ? 0.9 : 1.14, rotation: delta < 0 ? -4 : 0 }, { scale: 1, rotation: 0, duration: 0.8, ease: 'elastic.out(1.1,.4)' });
  }
  async #hint() {
    const { scene, chapter, dialogue } = this.game;
    if (!scene || scene.locked || dialogue.active) return;
    scene.locked = true;
    await this.game.say(chapter.hint(scene, this.game));
    if (!scene.dead) scene.locked = false;
  }
  chapter(i) {
    this.root.classList.toggle('hidden', i === 0);
    this.goalBox.classList.remove('on');
  }
  goal(text) {
    this.goalBox.textContent = fill(text);
    this.goalBox.classList.add('on');
    gsap.fromTo(this.goalBox, { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 });
  }
  title(i) {
    const c = CHAPTERS[i];
    const t = el('div', 'chapter-title', `<small>${c.numero}</small><strong>${c.nome}</strong><i></i>`);
    document.getElementById('overlay').append(t);
    gsap
      .timeline({ onComplete: () => t.remove() })
      .fromTo(t, { opacity: 0 }, { opacity: 1, duration: 0.5 })
      .fromTo(t.children, { y: 26, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.7, ease: 'power3.out' }, 0)
      .to(t, { opacity: 0, duration: 0.6, delay: 0.9 });
  }
  toast(text, secs = 3.2) {
    const t = el('div', 'toast');
    t.setAttribute('role', 'status');
    t.textContent = fill(text);
    document.getElementById('overlay').append(t);
    gsap.timeline({ onComplete: () => t.remove() }).from(t, { y: -30, opacity: 0, duration: 0.4 }).to(t, { opacity: 0, delay: secs, duration: 0.4 });
  }
  secret({ nome, texto }) {
    const t = el('div', 'toast toast-secret', '<small>Achado secreto</small><b></b><span></span>');
    t.setAttribute('role', 'status');
    t.querySelector('b').textContent = nome;
    t.querySelector('span').textContent = fill(texto);
    document.getElementById('overlay').append(t);
    gsap.timeline({ onComplete: () => t.remove() }).from(t, { y: -70, scale: 0.7, opacity: 0, duration: 0.6, ease: 'back.out(1.8)' }).to(t, { y: -40, opacity: 0, delay: 3.8, duration: 0.4 });
  }
  /** O diário fica pendurado depois da patada. */
  swat() {
    const b = this.root.querySelector('[data-ui=journal]');
    gsap.timeline().to(b, { rotation: 62, y: 10, transformOrigin: '10% 10%', duration: 0.12 }).to(b, { rotation: 38, duration: 1.4, ease: 'elastic.out(1.4,.2)' }).to(b, { rotation: 0, y: 0, duration: 0.7, delay: 2, ease: 'back.out(2)' });
  }
}
