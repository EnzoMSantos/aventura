import { gsap } from 'gsap';
import { fill } from '../config.js';
import { CHAPTERS } from '../data/chapters.js';
import { SECRETS } from '../data/secrets.js';
import { MOODS } from '../systems/ProgressSystem.js';
import { openModal } from './Modal.js';

const PAW = '<svg viewBox="0 0 24 24" width="22" height="22"><ellipse cx="12" cy="16" rx="6" ry="5"/><ellipse cx="4.6" cy="10.5" rx="2.2" ry="3"/><ellipse cx="9.2" cy="6" rx="2.3" ry="3.2"/><ellipse cx="14.8" cy="6" rx="2.3" ry="3.2"/><ellipse cx="19.4" cy="10.5" rx="2.2" ry="3"/></svg>';

/** Diário: objetivo, humor, achados, capítulos visitados e reinício. */
export class Journal {
  constructor(root, game) {
    this.root = root;
    this.game = game;
  }
  open() {
    const { game } = this;
    if (this.modal || game.moving) return;
    const d = game.progress.data;
    const total = Object.keys(SECRETS).length;
    const secrets = Object.entries(SECRETS)
      .map(([id, s]) => {
        const got = d.secrets.includes(id);
        return `<li class="${got ? 'got' : ''}">${PAW}<div><b>${got ? s.nome : '???'}</b><span>${fill(got ? s.texto : s.dica)}</span></div></li>`;
      })
      .join('');
    const chapters = CHAPTERS.map((c, i) => `<button type="button" class="chip" data-goto="${i}" ${i > d.reached || i === game.index ? 'disabled' : ''} ${i === game.index ? 'aria-current="true"' : ''}>${i <= d.reached ? c.nome : '???'}</button>`).join('');
    const m = (this.modal = openModal(
      this.root,
      'journal',
      `<div class="paper">
        <button type="button" class="close" data-close aria-label="Fechar o diário">×</button>
        <h2>Diário de Bordo</h2>
        ${game.objective ? `<h3>Objetivo</h3><p>${fill(game.objective)}</p>` : ''}
        <h3>Humor da ${fill('{duda}')}</h3><p>${MOODS[d.mood]}</p>
        <h3>Achados <em>${d.secrets.length} de ${total}</em></h3>
        <ul class="secrets">${secrets}</ul>
        <h3>Revisitar capítulos</h3><div class="chips">${chapters}</div>
        <div class="journal-end"><button type="button" class="btn btn-quiet" data-restart>Recomeçar do zero</button></div>
      </div>`,
      { label: 'Diário de Bordo', onClose: () => (this.modal = null) },
    ));
    game.audio.sfx('page');
    gsap.from(m.q('.paper'), { y: 60, rotation: -2, duration: 0.5, ease: 'back.out(1.3)' });
    m.el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (e.target === m.el || b?.dataset.close !== undefined) return m.close();
      if (b?.dataset.goto) {
        m.close();
        game.goto(+b.dataset.goto, 'pagina').catch(() => {});
      }
      if (b?.dataset.restart !== undefined) {
        if (b.dataset.sure) return game.restart();
        b.dataset.sure = 1;
        b.textContent = 'Tem certeza? As gatas vão fingir que não te conhecem.';
      }
    });
  }
}
