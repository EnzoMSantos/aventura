import { gsap } from 'gsap';
import { CONFIG, fill } from '../config.js';
import { candy } from '../art/objects.js';
import { catPortrait } from '../art/cat.js';
import { openModal } from './Modal.js';
import { reducedMotion } from '../core/util.js';

/** Cartão de resgate do docinho (que é real, e entregue pessoalmente). */
export const rewardCard = (game) =>
  new Promise((resolve) => {
    const { carente, antissocial } = CONFIG.personalidades;
    const m = openModal(
      document.getElementById('overlay'),
      'reward',
      `<div class="ticket">
        <div class="ticket-shine"></div>
        <small>Tesouro oficial do reino</small>
        <div class="ticket-candy">${candy()}</div>
        <h2>${CONFIG.premio.nome}</h2>
        <p>${CONFIG.premio.mensagem}</p>
        <div class="ticket-for"><span>Portadora</span><b>${CONFIG.heroina}</b></div>
        <div class="ticket-cats"><span class="is-needy happy">${catPortrait(carente)}</span><span class="is-loner annoyed">${catPortrait(antissocial, { sleepy: true })}</span></div>
        <div class="seal"><b>Prêmio</b><b>desbloqueado</b></div>
      </div>
      <button type="button" class="btn" data-close>Guardar o cartão</button>`,
      { label: 'Cartão de resgate do docinho', onClose: resolve },
    );
    gsap.from(m.q('.ticket'), { rotationY: reducedMotion() ? 0 : 200, scale: 0.4, duration: 1.1, ease: 'back.out(1.1)' });
    gsap.fromTo(m.q('.seal'), { scale: 3.4, opacity: 0, rotation: 30 }, { scale: 1, opacity: 1, rotation: -13, delay: 1.1, duration: 0.35, ease: 'power3.in', onComplete: () => { game.audio.sfx('thud'); game.particles.burst(innerWidth / 2, innerHeight / 2, 50, undefined, 1.5); } });
    m.q('[data-close]').addEventListener('click', m.close);
  });
