import { rng, P, S, E, R, G, lin, smooth, blob, mix, pine, glow } from './kit.js';

/* Céu, montanhas e linhas de floresta, usados na capa, na floresta e em janelas. */

export const sky = (w, stops, { stars = 130, seed = 3, moon } = {}) => {
  const r = rng(seed);
  let s = `<defs>${lin('sky', stops)}</defs>` + R(0, 0, w, 1000, 'url(#sky)');
  for (let i = 0; i < stars; i++) {
    const y = r() ** 1.6 * 520;
    const z = r.range(0.8, 2.5);
    s += E(r() * w, y, z, z, r.pick(['#fff', '#ffeec4', '#d6cbff']), `opacity="${(r.range(0.35, 1) * (1 - y / 640)).toFixed(2)}"`);
  }
  if (moon) {
    const [x, y, m] = moon;
    s += glow(x, y, m * 4, '#cfc4ff', 0.4) + E(x, y, m, m, '#f2e9d8') + E(x + m * 0.25, y - m * 0.2, m * 0.2, m * 0.16, '#d8cdc4', 'opacity=".7"') + E(x - m * 0.3, y + m * 0.28, m * 0.26, m * 0.2, '#d8cdc4', 'opacity=".6"');
  }
  for (let i = 0; i < 9; i++) {
    const y = r.range(170, 470);
    const x = r() * w;
    const cw = r.range(170, 420);
    s += P(`M${x},${y}q${cw * 0.2},${-r.range(12, 26)} ${cw * 0.45},-6q${cw * 0.3},-14 ${cw * 0.55},6q-${cw * 0.4},16 -${cw},0Z`, '#e4a4b4', `opacity="${r.range(0.08, 0.24).toFixed(2)}"`);
  }
  return s;
};

export const mountains = (w, y, h, color, lite, seed) => {
  const r = rng(seed);
  const pts = [];
  for (let x = -60; x <= w + 120; x += r.range(75, 150)) pts.push([x, y - (pts.length % 2 ? r.range(0.45, 1) : r.range(0.05, 0.4)) * h]);
  let s = P(`M-60,1000L${pts.map((p) => p.map(Math.round).join(',')).join('L')}L${w + 120},1000Z`, color);
  for (let i = 1; i < pts.length - 1; i += 1) {
    const [x, yy] = pts[i];
    if (yy > pts[i - 1][1] || yy > pts[i + 1][1]) continue;
    s += P(`M${x},${yy}L${x - 30},${yy + 46}L${x - 13},${yy + 40}L${x - 22},${yy + 90}L${x + 4},${yy + 54}L${x + 14},${yy + 70}Z`, lite, 'opacity=".55"');
  }
  return s;
};

/** Castelinho distante com janelas acesas. */
export const keep = (x, y, k, color, light) =>
  G(
    P('M-60,0V-90H-44V-150L-30,-190L-16,-150V-104H4V-190L22,-246L40,-190V-80H54V-128L66,-160L78,-128V0Z', color) +
      P('M-46,-150L-30,-196L-14,-150ZM0,-190L22,-254L44,-190ZM50,-128L66,-166L82,-128Z', mix(color, '#7a3f72', 0.45)) +
      R(-34, -132, 8, 14, light, 4) + R(18, -166, 9, 17, light, 4) + R(18, -120, 9, 14, light, 4) + R(62, -106, 7, 12, light, 3) + R(-20, -62, 9, 14, light, 4) + S('M22,-254v-20', color, 3) + P('M22,-274l24,7l-24,7Z', '#c0567a'),
    `transform="translate(${x} ${y}) scale(${k})"`,
  );

export const treeLine = (w, y, h, color, lite, seed, step = 46) => {
  const r = rng(seed);
  let s = R(0, y - h * 0.18, w, 1000, color);
  for (let x = -30; x < w + 60; x += step * r.range(0.55, 1.25)) s += pine(r, x, y + r.range(-6, 26), h * r.range(0.55, 1.1), h * r.range(0.32, 0.46), mix(color, lite, r.range(0, 0.18)), lite);
  return s;
};

export const hill = (r, w, y, amp, color, step = 150) => {
  const pts = [];
  for (let x = -step; x <= w + step; x += step) pts.push([x, y + r.range(-amp, amp)]);
  return P(`${smooth(pts, false)}L${w + step},1000L${-step},1000Z`, color);
};

/** Pinceladas soltas no chão. */
export const groundDabs = (r, w, y0, y1, colors, n) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const t = r();
    const y = y0 + (y1 - y0) * t;
    s += E(r() * w, y, r.range(14, 46) * (0.6 + t), r.range(2, 6) * (0.6 + t), r.pick(colors), `opacity="${r.range(0.15, 0.5).toFixed(2)}"`);
  }
  return s;
};

export const rock = (r, x, y, w, h, [dark, mid, lite]) =>
  P(blob(r, x, y - h * 0.4, w / 2, h * 0.55, 8, 0.12), dark) + P(blob(r, x - w * 0.06, y - h * 0.5, w * 0.4, h * 0.4, 7, 0.14), mid) + P(blob(r, x - w * 0.12, y - h * 0.66, w * 0.24, h * 0.16, 7, 0.16), lite, 'opacity=".8"');

