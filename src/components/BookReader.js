import { gsap } from 'gsap';
import { openModal } from './Modal.js';

/** Livro aberto em tela cheia; cada toque vira uma página. pages: [{ art, text }] */
export const readBook = (game, pages) =>
  new Promise((resolve) => {
    let i = 0;
    let busy = false;
    const page = (p, n) => `<div class="page-art">${p.art}</div><p>${p.text}</p><small>${n + 1}</small>`;
    const m = openModal(document.getElementById('overlay'), 'reader', `<div class="open-book"><div class="page under"></div><div class="page top"></div></div><button type="button" class="btn reader-next">Virar a página</button>`, { label: 'Livro especial', dismiss: false });
    const [under, top, next] = ['.under', '.top', '.reader-next'].map(m.q);
    top.innerHTML = page(pages[0], 0);
    game.audio.sfx('page');
    gsap.from(m.q('.open-book'), { scale: 0.25, rotation: -14, y: 120, duration: 0.8, ease: 'back.out(1.2)' });
    next.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      i++;
      if (i >= pages.length) {
        game.audio.sfx('page');
        await m.close();
        return resolve();
      }
      under.innerHTML = page(pages[i], i);
      game.audio.sfx('page');
      await gsap.to(top, { rotationY: -118, opacity: 0.2, duration: 0.75, ease: 'power2.in' });
      top.innerHTML = under.innerHTML;
      gsap.set(top, { rotationY: 0, opacity: 1 });
      if (i === pages.length - 1) next.textContent = 'Fechar o livro';
      busy = false;
    });
  });
