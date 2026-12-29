import { gsap } from 'gsap';
import { el } from '../core/util.js';

/** Base das janelas: foco preso, Esc fecha, entrada e saída animadas. */
export const openModal = (root, cls, html, { label, onClose, dismiss = true } = {}) => {
  const m = el('div', `modal ${cls}`, html);
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-label', label);
  m.tabIndex = -1;
  const before = document.activeElement;
  root.append(m);
  m.focus({ preventScroll: true });
  gsap.fromTo(m, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  let closed = false;
  const close = async () => {
    if (closed) return;
    closed = true;
    await gsap.to(m, { opacity: 0, duration: 0.25 });
    m.remove();
    if (before?.isConnected) before.focus?.({ preventScroll: true });
    onClose?.();
  };
  m.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dismiss) close();
    if (e.key !== 'Tab') return;
    const f = [...m.querySelectorAll('button:not(:disabled)')];
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    e.preventDefault();
    f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  });
  return { el: m, close, q: (s) => m.querySelector(s) };
};
