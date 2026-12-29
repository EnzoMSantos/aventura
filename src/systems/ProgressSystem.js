import { SaveSystem } from './SaveSystem.js';
import { SECRETS } from '../data/secrets.js';
import { clamp } from '../core/util.js';

export const MOODS = ['Irritada', 'Irritada, mas com fome', 'Menos irritada', 'Suspeitosamente calma', 'Quase sorrindo', 'De bom humor (raro)'];

const fresh = () => ({ chapter: 0, reached: 0, flags: {}, secrets: [], seen: [], mood: 0, finished: false, sound: false });

/** Capítulo atual, objetos descobertos, interações e humor da Duda. */
export class ProgressSystem extends EventTarget {
  constructor() {
    super();
    const saved = SaveSystem.load() ?? {};
    const base = fresh();
    // Só aceita campos conhecidos e do tipo certo: um save corrompido não quebra o jogo.
    this.data = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Array.isArray(v) === Array.isArray(saved[k]) && typeof saved[k] === typeof v ? saved[k] : v]));
    this.data.chapter = clamp(Math.trunc(this.data.chapter) || 0, 0, 5);
    this.data.reached = clamp(Math.trunc(this.data.reached) || 0, this.data.chapter, 5);
    this.data.mood = clamp(Math.trunc(this.data.mood) || 0, 0, MOODS.length - 1);
    this.data.secrets = this.data.secrets.filter((s) => SECRETS[s]);
  }
  #commit(type) {
    SaveSystem.save(this.data);
    this.dispatchEvent(new Event(type));
  }
  get hasSave() {
    return this.data.reached > 0;
  }
  enter(chapter) {
    this.data.chapter = chapter;
    this.data.reached = Math.max(this.data.reached, chapter);
    this.#commit('chapter');
  }
  flag(name) {
    return this.data.flags[name] ?? 0;
  }
  set(name, value = 1) {
    this.data.flags[name] = value;
    this.#commit('flag');
  }
  count(name) {
    this.set(name, this.flag(name) + 1);
    return this.flag(name);
  }
  clearFlags(prefix) {
    for (const k of Object.keys(this.data.flags)) if (k.startsWith(prefix)) delete this.data.flags[k];
    this.#commit('flag');
  }
  see(id) {
    if (this.data.seen.includes(id)) return;
    this.data.seen.push(id);
    this.#commit('seen');
  }
  seen(id) {
    return this.data.seen.includes(id);
  }
  /** Devolve true só na primeira vez. */
  secret(id) {
    if (this.data.secrets.includes(id)) return false;
    this.data.secrets.push(id);
    this.#commit('secret');
    return true;
  }
  mood(delta) {
    this.data.mood = clamp(this.data.mood + delta, 0, MOODS.length - 1);
    this.#commit('mood');
  }
  finish() {
    this.data.finished = true;
    this.#commit('finish');
  }
  sound(on) {
    this.data.sound = on;
    this.#commit('sound');
  }
  reset() {
    const { sound } = this.data;
    SaveSystem.clear();
    this.data = { ...fresh(), sound };
    this.#commit('reset');
  }
}
