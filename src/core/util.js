export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export const el = (tag, cls = '', html = '') => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html) node.innerHTML = html;
  if (tag === 'button') node.type = 'button';
  return node;
};

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Transforma um tween/timeline do GSAP em Promise. */
export const done = (tween) => new Promise((ok) => tween.eventCallback('onComplete', ok));

export const wait = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
