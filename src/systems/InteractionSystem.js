/**
 * Liga toques do cenário às ações: arrastar olha em volta, tocar no chão anda,
 * tocar em algo caminha até lá e dispara a ação (uma de cada vez).
 */
export class InteractionSystem {
  constructor(stage, game) {
    this.stage = stage;
    this.game = game;
    this.pointer = null;
    stage.addEventListener('pointerdown', (e) => this.#down(e));
    window.addEventListener('pointermove', (e) => this.#move(e));
    window.addEventListener('pointerup', (e) => this.#up(e));
    window.addEventListener('pointercancel', () => (this.pointer = null));
    stage.addEventListener('click', (e) => this.#ground(e));
  }
  get scene() {
    return this.game.scene;
  }
  #down(e) {
    if (!e.isPrimary) return;
    this.dragged = false;
    this.pointer = { id: e.pointerId, x0: e.clientX, x: e.clientX, t: e.timeStamp, v: 0 };
    if (this.scene) this.scene.cam.vel = 0;
    this.at = { x: e.clientX, y: e.clientY };
  }
  #move(e) {
    this.at = { x: e.clientX, y: e.clientY };
    const p = this.pointer;
    if (!p || p.id !== e.pointerId) return;
    if (!this.dragged && Math.abs(e.clientX - p.x0) < 11) return;
    this.dragged = true;
    const s = this.scene;
    const dx = e.clientX - p.x;
    const dt = Math.max(1, e.timeStamp - p.t);
    p.v = p.v * 0.6 + ((dx / dt) * 1000) * 0.4;
    p.x = e.clientX;
    p.t = e.timeStamp;
    if (s && !s.locked && !s.noDrag) s.drag(dx);
  }
  #up(e) {
    const p = this.pointer;
    this.pointer = null;
    if (!p || !this.dragged || !this.scene || this.scene.locked || this.scene.noDrag) return;
    if (e.timeStamp - p.t < 60) this.scene.cam.vel = Math.max(-1800, Math.min(1800, p.v));
  }
  #ground(e) {
    const s = this.scene;
    if (this.dragged || !s || s.locked || !s.duda || e.target.closest('.hot')) return;
    s.duda.walkTo(s.toWorldX(e.clientX));
  }

  bind(scene) {
    scene.onInteract = (actor) => this.#interact(scene, actor);
  }
  async #interact(scene, actor) {
    if (this.dragged || scene.locked || scene.dead || !actor.onTap) return;
    scene.locked = true;
    this.game.root.classList.add('busy');
    try {
      this.game.audio.sfx('tap');
      actor.pop();
      actor.touched();
      this.game.progress.see(`${scene.id}.${actor.id}`);
      if (actor.walk && scene.duda) {
        const side = scene.duda.x < actor.x ? -1 : 1;
        if (Math.abs(scene.duda.x - actor.x) > actor.reach + 25) await scene.duda.walkTo(actor.x + side * actor.reach);
        scene.duda.face(actor.x - scene.duda.x);
      }
      await actor.onTap(actor);
    } catch (err) {
      console.error('Falha em uma interação:', err);
      this.game.dialogue.cancel();
    } finally {
      if (!scene.dead && !scene.keepLocked) scene.locked = false;
      this.game.root.classList.remove('busy');
    }
  }
}
