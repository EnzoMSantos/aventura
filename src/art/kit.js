/**
 * Kit de ilustração: funções puras que devolvem strings SVG.
 * Todos os cenários e personagens usam estas mesmas ferramentas,
 * e é isso que mantém o traço consistente.
 */
export const rng = (seed) => {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (lo, hi) => lo + (hi - lo) * next();
  next.pick = (arr) => arr[Math.floor(next() * arr.length)];
  return next;
};

const n1 = (n) => Math.round(n * 10) / 10;

let uidCount = 0;
/** Id único para gradientes/clips de SVGs embutidos na mesma página. */
export const uid = (p = 'g') => `${p}${++uidCount}`;

export const mix = (a, b, t) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

/** Curva suave (Catmull-Rom → Bézier) passando pelos pontos. */
export const smooth = (pts, closed = true) => {
  const n = pts.length;
  const at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${n1(pts[0][0])},${n1(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n1(p1[0] + (p2[0] - p0[0]) / 6)},${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)},${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])},${n1(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
};

export const blob = (r, cx, cy, rx, ry, n = 9, j = 0.13) =>
  smooth(
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const k = 1 + r.range(-j, j);
      return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
    }),
  );

export const P = (d, fill, x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
export const S = (d, stroke, w = 2, x = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
export const E = (cx, cy, rx, ry, fill, x = '') =>
  `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${fill}" ${x}/>`;
export const R = (x, y, w, h, fill, rx = 0, e = '') =>
  `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${rx}" fill="${fill}" ${e}/>`;
export const G = (inner, x = '') => `<g ${x}>${inner}</g>`;

const stopsOf = (stops) =>
  stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
export const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stopsOf(stops)}</linearGradient>`;
export const rad = (id, stops, x = '') => `<radialGradient id="${id}" ${x}>${stopsOf(stops)}</radialGradient>`;

export const svg = (w, h, body, { vb = `0 0 ${w} ${h}`, cls = '' } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" ${cls ? `class="${cls}"` : ''} aria-hidden="true">${body}</svg>`;

/** Halo de luz suave (sem filtros, que pesam no Safari). */
export const glow = (cx, cy, rr, color, a = 0.6) => {
  const id = uid('gl');
  return `<defs>${rad(id, [[0, color, a], [0.35, color, a * 0.4], [1, color, 0]])}</defs>${E(cx, cy, rr, rr, `url(#${id})`)}`;
};

// ───────────── Vegetação ─────────────

/** Massa de folhagem: base escura + pinceladas que clareiam em direção à luz. */
export const foliage = (r, cx, cy, rx, ry, [dark, mid, lite], count = 90, leaf = 11) => {
  let s = P(blob(r, cx, cy, rx, ry, 11, 0.16), dark);
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const k = Math.sqrt(r()) * 1.04;
    const x = Math.cos(a) * k;
    const y = Math.sin(a) * k;
    const light = (-y * 0.75 - x * 0.45 + 1) / 2 + r.range(-0.22, 0.22);
    const c = light > 0.5 ? mix(mid, lite, Math.min(1, (light - 0.5) * 2)) : mix(dark, mid, Math.max(0, light * 2));
    const z = leaf * r.range(0.6, 1.35);
    s += E(cx + x * rx, cy + y * ry, z, z * 0.48, c, `transform="rotate(${Math.round(r.range(-65, 40))} ${n1(cx + x * rx)} ${n1(cy + y * ry)})"`);
  }
  return s;
};

/** Tronco retorcido com raízes, galhos e casca. Devolve também onde ficam as copas. */
export const trunk = (r, x, base, h, w, [dark, mid, lite]) => {
  const lean = r.range(-0.12, 0.12) * h;
  const L = [];
  const Rr = [];
  const steps = 7;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const flare = t < 0.14 ? (1 - t / 0.14) * 0.9 : 0;
    const half = (w / 2) * (1 - t * 0.5 + flare);
    const cx = x + lean * t * t + Math.sin(t * 5 + x) * w * 0.13;
    L.push([cx - half * r.range(0.92, 1.08), base - h * t]);
    Rr.push([cx + half * r.range(0.92, 1.08), base - h * t]);
  }
  const id = uid('tr');
  let s = `<defs>${lin(id, [[0, lite], [0.35, mid], [1, dark]], [0, 0, 1, 0])}</defs>`;
  const top = x + lean;
  for (const side of [-1, 1]) {
    const y0 = base - h * r.range(0.6, 0.78);
    const cx = x + lean * 0.45;
    const ex = cx + side * w * r.range(1.6, 2.5);
    const ey = y0 - h * r.range(0.14, 0.24);
    s += P(`M${n1(cx)},${n1(y0 + w * 0.3)}Q${n1(cx + side * w)},${n1(y0)} ${n1(ex)},${n1(ey)}Q${n1(cx + side * w * 0.7)},${n1(y0 - w * 0.25)} ${n1(cx)},${n1(y0 - w * 0.3)}Z`, side < 0 ? mid : dark);
  }
  s += P(smooth([...L, ...Rr.reverse()]), `url(#${id})`);
  for (const side of [-1, 1])
    s += P(`M${n1(x + side * w * 0.4)},${n1(base - w * 0.55)}Q${n1(x + side * w * 0.9)},${n1(base - 4)} ${n1(x + side * w * 1.7)},${n1(base + 12)}Q${n1(x + side * w * 0.8)},${n1(base + 14)} ${n1(x)},${n1(base + 8)}Z`, side < 0 ? mid : dark);
  for (let i = 0; i < 16; i++) {
    const t = r.range(0.02, 0.9);
    const o = r.range(-0.36, 0.36) * w * (1 - t * 0.45);
    const cx = x + lean * t * t + Math.sin(t * 5 + x) * w * 0.13 + o;
    const len = h * r.range(0.04, 0.11);
    s += S(`M${n1(cx)},${n1(base - h * t)}q${n1(r.range(-5, 5))},${n1(-len / 2)} ${n1(r.range(-3, 3))},${n1(-len)}`, o < 0 ? mix(lite, '#ffffff', 0.08) : dark, r.range(1.5, 4), 'opacity=".55"');
  }
  return { s, top };
};

export const tree = (r, x, base, h, w, bark, leaves, { density = 1, spread = 1, leaf = 12 } = {}) => {
  const t = trunk(r, x, base, h, w, bark);
  const rr = w * 2.7 * spread;
  let back = '';
  let front = '';
  back += foliage(r, t.top - rr * 0.65, base - h * 0.93, rr * 0.75, rr * 0.5, leaves.map((c) => mix(c, '#0a0a20', 0.25)), 50 * density, leaf);
  back += foliage(r, t.top + rr * 0.7, base - h * 0.9, rr * 0.75, rr * 0.5, leaves.map((c) => mix(c, '#0a0a20', 0.3)), 50 * density, leaf);
  front += foliage(r, t.top - rr * 0.35, base - h * 1.08, rr * 0.75, rr * 0.55, leaves, 90 * density, leaf);
  front += foliage(r, t.top + rr * 0.4, base - h * 1.12, rr * 0.7, rr * 0.5, leaves, 80 * density, leaf);
  return back + t.s + front;
};

export const pine = (r, x, base, h, w, color, lite) => {
  let s = R(x - w * 0.05, base - h * 0.16, w * 0.1, h * 0.17, mix(color, '#000000', 0.35));
  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const y = base - h * (0.08 + t * 0.78);
    const hw = (w / 2) * (1 - t * 0.82);
    const th = h * 0.27;
    let d = `M${n1(x)},${n1(y - th)}`;
    d += `Q${n1(x + hw * 0.3)},${n1(y - th * 0.4)} ${n1(x + hw)},${n1(y)}`;
    for (let k = 1; k < 7; k++) d += `L${n1(x + hw - (hw * 2 * k) / 7)},${n1(y - (k % 2 ? th * 0.13 : -th * 0.05) + r.range(-3, 3))}`;
    d += `L${n1(x - hw)},${n1(y)}Q${n1(x - hw * 0.3)},${n1(y - th * 0.4)} ${n1(x)},${n1(y - th)}Z`;
    s += P(d, mix(color, lite, t * 0.35));
    s += S(`M${n1(x - hw * 0.8)},${n1(y - th * 0.12)}Q${n1(x - hw * 0.25)},${n1(y - th * 0.45)} ${n1(x)},${n1(y - th * 0.9)}`, lite, w * 0.02, 'opacity=".45"');
  }
  return s;
};

export const grass = (r, x, y, count, h, colors, spread = 60) => {
  let s = '';
  for (let i = 0; i < count; i++) {
    const gx = x + r.range(-spread, spread);
    const gh = h * r.range(0.5, 1.1);
    const b = r.range(-0.4, 0.4) * gh;
    s += P(`M${n1(gx - 2.4)},${n1(y)}Q${n1(gx + b * 0.2)},${n1(y - gh * 0.6)} ${n1(gx + b)},${n1(y - gh)}Q${n1(gx + b * 0.4 + 3)},${n1(y - gh * 0.5)} ${n1(gx + 2.8)},${n1(y)}Z`, r.pick(colors));
  }
  return s;
};

export const fern = (r, x, y, h, color, lean = 0) => {
  let s = '';
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
    const ex = x + Math.sin(a + lean) * h;
    const ey = y - Math.cos(a * 0.85) * h * r.range(0.8, 1);
    const cx = x + Math.sin(a + lean) * h * 0.35;
    const cy = y - h * 0.65;
    s += S(`M${x},${y}Q${n1(cx)},${n1(cy)} ${n1(ex)},${n1(ey)}`, color, 4);
    for (let k = 2; k < 13; k++) {
      const t = k / 13;
      const px = (1 - t) ** 2 * x + 2 * (1 - t) * t * cx + t * t * ex;
      const py = (1 - t) ** 2 * y + 2 * (1 - t) * t * cy + t * t * ey;
      const dir = (Math.atan2(2 * (1 - t) * (cy - y) + 2 * t * (ey - cy), 2 * (1 - t) * (cx - x) + 2 * t * (ex - cx)) * 180) / Math.PI;
      const len = h * 0.17 * (1 - t * 0.75);
      for (const sd of [-55, 55])
        s += `<ellipse cx="${n1(len)}" cy="0" rx="${n1(len)}" ry="${n1(len * 0.24)}" fill="${color}" transform="translate(${n1(px)} ${n1(py)}) rotate(${n1(dir + sd)})"/>`;
    }
  }
  return s;
};

export const mushroom = (x, y, h, cap, lite, stem = '#d9c9b8') => {
  const w = h * 0.62;
  return (
    P(`M${n1(x - h * 0.1)},${y}Q${n1(x - h * 0.03)},${n1(y - h * 0.4)} ${n1(x - h * 0.08)},${n1(y - h * 0.65)}L${n1(x + h * 0.1)},${n1(y - h * 0.65)}Q${n1(x + h * 0.06)},${n1(y - h * 0.3)} ${n1(x + h * 0.14)},${y}Z`, stem) +
    P(`M${n1(x - w)},${n1(y - h * 0.55)}C${n1(x - w * 0.95)},${n1(y - h * 1.12)} ${n1(x + w * 0.95)},${n1(y - h * 1.12)} ${n1(x + w)},${n1(y - h * 0.55)}Q${n1(x)},${n1(y - h * 0.42)} ${n1(x - w)},${n1(y - h * 0.55)}Z`, cap) +
    P(`M${n1(x - w * 0.8)},${n1(y - h * 0.65)}C${n1(x - w * 0.7)},${n1(y - h * 0.98)} ${n1(x - w * 0.1)},${n1(y - h * 1.02)} ${n1(x + w * 0.1)},${n1(y - h * 0.93)}C${n1(x - w * 0.3)},${n1(y - h * 0.92)} ${n1(x - w * 0.6)},${n1(y - h * 0.8)} ${n1(x - w * 0.8)},${n1(y - h * 0.65)}Z`, lite, 'opacity=".7"') +
    E(x + w * 0.35, y - h * 0.76, h * 0.07, h * 0.05, lite, 'opacity=".9"') +
    E(x + w * 0.02, y - h * 0.68, h * 0.05, h * 0.035, lite, 'opacity=".9"')
  );
};

// ───────────── Arquitetura e objetos ─────────────

export const stones = (r, x, y, w, h, [dark, mid, lite], rowH = 40) => {
  let s = R(x, y, w, h, dark);
  let row = 0;
  for (let yy = y; yy < y + h - 4; yy += rowH, row++) {
    let xx = x - (row % 2) * rowH * 0.8;
    while (xx < x + w) {
      const bw = rowH * r.range(1.3, 2.3);
      const a = Math.max(x, xx + 2);
      const b = Math.min(x + w, xx + bw - 2);
      const bh = Math.min(rowH - 4, y + h - yy - 2);
      if (b - a > 8) {
        s += R(a, yy + 2, b - a, bh, mix(dark, mid, r.range(0.35, 1)), 7);
        s += S(`M${n1(a + 7)},${n1(yy + 5)}H${n1(b - 8)}`, lite, 2.4, `opacity="${n1(r.range(0.1, 0.5))}"`);
        if (r() < 0.3) s += E(r.range(a + 6, b - 6), yy + bh * 0.6, 5, 2.5, dark, 'opacity=".5"');
      }
      xx += bw;
    }
  }
  return s;
};

export const planks = (r, x, y, w, h, [dark, mid, lite], size, vertical = false) => {
  let s = R(x, y, w, h, dark);
  const total = vertical ? w : h;
  for (let o = 0; o < total; o += size) {
    const z = Math.min(size, total - o) - 3;
    if (z < 2) break;
    const c = mix(dark, mid, r.range(0.45, 1));
    s += vertical ? R(x + o + 1.5, y, z, h, c) : R(x, y + o + 1.5, w, z, c);
    for (let k = 0; k < (vertical ? h : w) / 130; k++) {
      const a = r.range(0, vertical ? h : w);
      const len = r.range(40, 150);
      const off = o + r.range(6, Math.max(7, z - 3));
      s += vertical
        ? S(`M${n1(x + off)},${n1(y + a)}q${n1(r.range(-3, 3))},${n1(len / 2)} 0,${n1(Math.min(len, h - a))}`, r() < 0.5 ? lite : dark, 1.6, 'opacity=".4"')
        : S(`M${n1(x + a)},${n1(y + off)}q${n1(len / 2)},${n1(r.range(-3, 3))} ${n1(Math.min(len, w - a))},0`, r() < 0.5 ? lite : dark, 1.6, 'opacity=".4"');
    }
  }
  return s;
};

export const BOOK_COLORS = ['#6b2f3a', '#7f4a2c', '#33435e', '#4a3566', '#3f5548', '#8a6a36', '#5a2a4a', '#2d3550', '#925a3c', '#6d5a7e'];

/** Uma prateleira cheia de lombadas, algumas inclinadas. */
export const books = (r, x, y, w, h, shade = 0, colors = BOOK_COLORS) => {
  let s = '';
  let xx = x;
  while (xx < x + w - 9) {
    const bw = Math.min(r.range(11, 27), x + w - xx);
    const bh = h * r.range(0.66, 0.95);
    const c = mix(r.pick(colors), '#0d0a1c', shade);
    if (r() < 0.05 && x + w - xx > 60) {
      xx += r.range(16, 34);
      continue;
    }
    const tilt = r() < 0.07 ? r.range(4, 9) : 0;
    let b = R(xx, y - bh, bw - 1.5, bh, c, 2);
    b += R(xx + 1.5, y - bh + 2, 2.6, bh - 4, mix(c, '#ffe9c4', 0.25), 1, 'opacity=".7"');
    const gilt = mix('#c79b4b', '#0d0a1c', shade);
    if (r() < 0.75) b += R(xx + 1, y - bh * 0.86, bw - 3.5, 2.5, gilt) + R(xx + 1, y - bh * 0.18, bw - 3.5, 2.5, gilt);
    if (r() < 0.35) b += E(xx + bw / 2 - 0.7, y - bh * 0.52, bw * 0.2, bw * 0.3, gilt);
    s += tilt ? G(b, `transform="rotate(${n1(tilt)} ${n1(xx + bw)} ${n1(y)})"`) : b;
    xx += bw + (tilt ? bh * 0.13 : 0);
  }
  return s;
};

/** Chama animada (via CSS .flame). */
export const flame = (x, y, h) =>
  G(
    P(`M${x},${n1(y - h)}C${n1(x + h * 0.12)},${n1(y - h * 0.62)} ${n1(x + h * 0.34)},${n1(y - h * 0.45)} ${n1(x + h * 0.26)},${n1(y - h * 0.17)}C${n1(x + h * 0.2)},${n1(y + h * 0.05)} ${n1(x - h * 0.2)},${n1(y + h * 0.05)} ${n1(x - h * 0.26)},${n1(y - h * 0.17)}C${n1(x - h * 0.33)},${n1(y - h * 0.45)} ${n1(x - h * 0.05)},${n1(y - h * 0.6)} ${x},${n1(y - h)}Z`, '#f2963c') +
      P(`M${x},${n1(y - h * 0.68)}C${n1(x + h * 0.2)},${n1(y - h * 0.36)} ${n1(x + h * 0.17)},${n1(y - h * 0.02)} ${x},${n1(y)}C${n1(x - h * 0.17)},${n1(y - h * 0.02)} ${n1(x - h * 0.2)},${n1(y - h * 0.36)} ${x},${n1(y - h * 0.68)}Z`, '#ffe08a'),
    'class="flame"',
  );

export const candle = (x, y, h, { w = 15, lit = true, wax = '#eadcc0' } = {}) =>
  R(x - w / 2, y - h, w, h, wax, 3) +
  R(x + w * 0.12, y - h, w * 0.38, h, '#b79f7c', 3, 'opacity=".6"') +
  P(`M${x - w / 2},${y - h + 3}q-3,12 1,${h * 0.3}q4,-2 3,-${h * 0.25}Z`, '#f6ecd6') +
  S(`M${x},${y - h}v-6`, '#3a2a22', 2) +
  (lit ? flame(x, y - h - 4, w * 1.7) : '');

export const cobweb = (x, y, size, sx = 1, sy = 1, color = '#cfc6e6') => {
  let s = '';
  const spokes = 5;
  const pt = (i, k) => {
    const a = (i / (spokes - 1)) * (Math.PI / 2);
    return [n1(x + sx * Math.cos(a) * size * k), n1(y + sy * Math.sin(a) * size * k)];
  };
  for (let i = 0; i < spokes; i++) s += S(`M${x},${y}L${pt(i, 1)}`, color, 1.2);
  for (const k of [0.3, 0.52, 0.74, 0.92])
    for (let i = 0; i < spokes - 1; i++) {
      const [a, b] = [pt(i, k), pt(i + 1, k)];
      const m = [n1(((a[0] + b[0]) / 2) * 0.93 + x * 0.07), n1(((a[1] + b[1]) / 2) * 0.93 + y * 0.07)];
      s += S(`M${a}Q${m} ${b}`, color, 1.1);
    }
  return G(s, 'opacity=".35"');
};

/** Recorta janelas de verdade numa parede: o que está atrás aparece pelo vão. */
export const holed = (w, holes, content) => {
  const id = uid('hl');
  return `<defs><clipPath id="${id}"><path clip-rule="evenodd" d="M0,0H${w}V1000H0Z${holes.join('')}"/></clipPath></defs><g clip-path="url(#${id})">${content}</g>`;
};
export const archPath = (x, y, w, h) => `M${x - w / 2},${y}V${y - h + w / 2}A${w / 2},${w / 2} 0 0 1 ${x + w / 2},${y - h + w / 2}V${y}Z`;
export const gothicPath = (x, y, w, h) => `M${x - w / 2},${y}V${y - h + w * 0.75}Q${x - w / 2},${y - h + w * 0.2} ${x},${y - h}Q${x + w / 2},${y - h + w * 0.2} ${x + w / 2},${y - h + w * 0.75}V${y}Z`;

/** Assoalho em perspectiva. */
export const floor = (r, w, y, [dark, mid, lite], vanish = 0.35) => {
  let s = R(0, y, w, 1000 - y, dark);
  const step = 74;
  for (let x = -w * 0.4; x < w * 1.4; x += step) {
    const top = (v) => w / 2 + (v - w / 2) * (1 - vanish);
    s += P(`M${n1(top(x))},${y}L${n1(top(x + step))},${y}L${n1(x + step - 4)},1000L${n1(x)},1000Z`, mix(dark, mid, r.range(0.35, 1)));
    for (let k = 0; k < 3; k++) {
      const t = r();
      const o = r.range(8, step - 10);
      s += S(`M${n1(top(x + o) + (x + o - top(x + o)) * t)},${n1(y + (1000 - y) * t)}L${n1(top(x + o) + (x + o - top(x + o)) * Math.min(1, t + 0.3))},${n1(y + (1000 - y) * Math.min(1, t + 0.3))}`, r() < 0.5 ? lite : dark, 1.8, 'opacity=".35"');
    }
  }
  return s;
};
export const barrel = (x, y, h, [dark, mid, lite] = ['#3a2219', '#7d5030', '#b57c4d']) => {
  const w = h * 0.72;
  let s = P(`M${x - w * 0.42},${y}Q${x - w * 0.62},${y - h / 2} ${x - w * 0.42},${y - h}H${x + w * 0.42}Q${x + w * 0.62},${y - h / 2} ${x + w * 0.42},${y}Z`, mid);
  for (const k of [-0.28, -0.1, 0.1, 0.28]) s += S(`M${x + w * k},${y}Q${x + w * k * 1.5},${y - h / 2} ${x + w * k},${y - h}`, dark, 2.6);
  s += P(`M${x + w * 0.2},${y}Q${x + w * 0.34},${y - h / 2} ${x + w * 0.2},${y - h}H${x + w * 0.42}Q${x + w * 0.62},${y - h / 2} ${x + w * 0.42},${y}Z`, dark, 'opacity=".4"');
  for (const t of [0.12, 0.34, 0.66, 0.88]) { const b = w * (0.42 + 0.1 * Math.sin(t * Math.PI)); s += S(`M${x - b},${y - h * t}Q${x},${y - h * t + 7} ${x + b},${y - h * t}`, '#8d8296', 7) + S(`M${x - b + 3},${y - h * t - 2}Q${x - b * 0.4},${y - h * t + 3} ${x - b * 0.2},${y - h * t + 3}`, '#cfc6da', 2); }
  return s + E(x, y - h, w * 0.42, h * 0.07, lite) + E(x, y - h, w * 0.35, h * 0.05, mid);
};
