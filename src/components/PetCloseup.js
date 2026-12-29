import { gsap } from 'gsap';
import { el, clamp, wait } from '../core/util.js';
import { CONFIG } from '../config.js';
import { catPose } from '../art/cat.js';
import { openModal } from './Modal.js';

/** Close da gata pedindo carinho: passe o dedo até encher o coração. */
export const petCloseup = (game, coat) =>
  new Promise((resolve) => {
    const { nome } = CONFIG.gatas[coat];
    const { html, vb } = catPose(coat, 'belly');
    let level = 0;
    let finished = false;
    const m = openModal(
      document.getElementById('overlay'),
      'petting',
      `<p class="pet-title">${nome} exige carinho</p>
       <button type="button" class="pet-cat is-needy" aria-label="Fazer carinho em ${nome}">${html}</button>
       <div class="pet-heart" role="progressbar" aria-label="Felicidade" aria-valuemin="0" aria-valuemax="100"><svg viewBox="0 0 34 32"><defs><clipPath id="petfill"><rect x="0" y="32" width="34" height="32"/></clipPath></defs><path d="M17,30C-6,14 4,0 12,2Q16,3 17,8Q18,3 22,2C30,0 40,14 17,30Z" fill="#241a38" stroke="#f58ba5" stroke-width="1.6"/><path clip-path="url(#petfill)" d="M17,30C-6,14 4,0 12,2Q16,3 17,8Q18,3 22,2C30,0 40,14 17,30Z" fill="#f58ba5"/></svg></div>
       <p class="pet-tip">Passe o dedo na gata</p>
       <button type="button" class="btn btn-quiet pet-skip">Agora não</button>`,
      { label: `Carinho em ${nome}`, dismiss: false },
    );
    const cat = m.q('.pet-cat');
    const svg = cat.firstChild;
    svg.setAttribute('width', '100%');
    svg.removeAttribute('height');
    svg.style.aspectRatio = `${vb[2]} / ${vb[3]}`;
    const fillRect = m.q('#petfill rect');
    gsap.from(cat, { scale: 0.6, y: 60, duration: 0.6, ease: 'back.out(1.7)' });
    game.audio.sfx('meow');

    const finish = async (ok) => {
      if (finished) return;
      finished = true;
      if (ok) {
        cat.classList.add('happy');
        m.q('.pet-tip').textContent = 'Prrrrrrrrrrrrrr';
        const r = cat.getBoundingClientRect();
        for (let i = 0; i < 14; i++) heart(r.left + Math.random() * r.width, r.top + r.height * Math.random());
        await wait(1.7);
      }
      game.audio.purr(0);
      await m.close();
      resolve(ok);
    };
    const heart = (x, y) => {
      const h = el('span', 'heart-fly', '♥');
      h.style.left = `${x}px`;
      h.style.top = `${y}px`;
      m.el.append(h);
      gsap.to(h, { y: -110 - Math.random() * 60, x: (Math.random() - 0.5) * 80, opacity: 0, scale: 1.7, duration: 1.2, onComplete: () => h.remove() });
    };
    const add = (v, x, y) => {
      if (finished) return;
      level = clamp(level + v, 0, 100);
      fillRect.setAttribute('y', 32 - level * 0.32);
      m.q('.pet-heart').setAttribute('aria-valuenow', Math.round(level));
      game.audio.purr(0.15 + level / 130);
      cat.classList.toggle('happy', level > 45);
      if (Math.random() < v / 7) heart(x, y);
      if (level >= 100) finish(true);
    };
    let last = null;
    m.el.addEventListener('pointerdown', (e) => (last = [e.clientX, e.clientY]));
    m.el.addEventListener('pointermove', (e) => {
      if (!last || (e.pointerType === 'mouse' && !e.buttons)) return;
      const r = cat.getBoundingClientRect();
      const inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
      const d = Math.hypot(e.clientX - last[0], e.clientY - last[1]);
      last = [e.clientX, e.clientY];
      if (inside) add(Math.min(d, 40) * 0.075, e.clientX, e.clientY);
    });
    m.el.addEventListener('pointerup', () => (last = null));
    // Toques simples (e teclado) também contam.
    cat.addEventListener('click', (e) => {
      const r = cat.getBoundingClientRect();
      add(11, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
    });
    m.q('.pet-skip').addEventListener('click', () => finish(false));
  });
