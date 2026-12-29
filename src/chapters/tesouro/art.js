import { rng, svg, P, S, E, R, G, stones, mix, lin, rad, uid, glow, candle } from '../../art/kit.js';

export const W = 1700;
const STONE = ['#1e1738', '#514474', '#a38ec0'];

export const back = () => {
  const r = rng(3);
  let s = `<defs>${rad('tb', [[0, '#c98a4a'], [0.4, '#6a4470'], [1, '#1e1738']], 'cx=".5" cy=".46" r=".62"')}</defs>` + R(0, 0, W, 1000, 'url(#tb)');
  for (let k = 0; k < 6; k++) {
    const w = 1480 - k * 200;
    const y = 740;
    s += S(`M${W / 2 - w / 2},${y}V${330 - k * 6}Q${W / 2 - w / 2},${-60 + k * 34} ${W / 2},${-90 + k * 44}Q${W / 2 + w / 2},${-60 + k * 34} ${W / 2 + w / 2},${330 - k * 6}V${y}`, mix('#2a2048', '#a87a72', k / 6), 44 - k * 4) + S(`M${W / 2 - w / 2 + 14},${y}V${330 - k * 6}Q${W / 2 - w / 2 + 14},${-46 + k * 34} ${W / 2},${-76 + k * 44}`, '#e8c08a', 2.4, 'opacity=".3"');
  }
  // rosácea
  s += glow(W / 2, 330, 330, '#ffe2a0', 0.75) + E(W / 2, 330, 118, 118, '#3a2a54');
  for (let i = 0; i < 10; i++) s += `<g transform="rotate(${i * 36} ${W / 2} 330)">${P(`M${W / 2 - 10},296Q${W / 2 - 34},244 ${W / 2},226Q${W / 2 + 34},244 ${W / 2 + 10},296Z`, ['#ffd886', '#e58aa2', '#c79bf0', '#8fc0d8', '#ffeec0'][i % 5])}</g>`;
  s += E(W / 2, 330, 28, 28, '#fff3c8') + S(`M${W / 2 - 118},330a118,118 0 1 0 236,0a118,118 0 1 0 -236,0`, '#d8a650', 10);
  for (let i = 0; i < 40; i++) s += E(r() * W, r.range(660, 760), r.range(30, 90), r.range(6, 16), '#c98a4a', 'opacity=".14"');
  return svg(W, 1000, s);
};

const coins = (r, cx, y, w, h) => {
  let s = P(`M${cx - w / 2},${y}Q${cx - w * 0.22},${y - h * 0.9} ${cx},${y - h}Q${cx + w * 0.26},${y - h * 0.85} ${cx + w / 2},${y}Z`, '#8a5a1e');
  for (let i = 0; i < w * 0.62; i++) {
    const t = r();
    const yy = y - h * t * 0.96;
    const half = (w / 2) * Math.sqrt(1 - t) * 0.96;
    const x = cx + r.range(-half, half);
    const c = r.pick(['#e2b659', '#f0cf7e', '#c08a35', '#ffe3a3', '#b0782a']);
    s += E(x, yy, 12, 6.4, mix(c, '#5a3a14', 0.45)) + E(x, yy - 2.6, 12, 6.4, c) + E(x, yy - 2.6, 7, 3.4, 'none', `stroke="${mix(c, '#5a3a14', 0.3)}" stroke-width="1.3"`);
  }
  for (let i = 0; i < w / 70; i++) { const x = cx + r.range(-w * 0.3, w * 0.3); const yy = y - r.range(0.1, 0.55) * h; const c = r.pick(['#d9566f', '#6fc0b0', '#8a7ae0', '#e58aa2']); s += P(`M${x - 13},${yy}L${x - 7},${yy - 9}H${x + 7}L${x + 13},${yy}L${x},${yy + 15}Z`, c) + P(`M${x - 7},${yy - 9}L${x},${yy}L${x + 7},${yy - 9}Z`, '#ffffff', 'opacity=".5"'); }
  return s;
};

export const main = () => {
  const r = rng(27);
  let s = `<defs>${lin('fl', [[0, '#8a6478'], [0.3, '#5a4470'], [1, '#1e1738']])}</defs>`;
  s += stones(r, 0, 0, 190, 760, STONE, 46) + stones(r, W - 190, 0, 190, 760, STONE, 46) + R(190, 0, 12, 760, '#a38ec0', 0, 'opacity=".5"') + R(W - 202, 0, 12, 760, '#1e1738');
  s += R(0, 736, W, 264, 'url(#fl)');
  for (let i = 0; i < 6; i++) s += S(`M0,${748 + i * i * 9 + i * 12}H${W}`, '#2a2048', 3, 'opacity=".5"');
  for (let x = -600; x < W + 700; x += 130) s += S(`M${W / 2 + (x - W / 2) * 0.62},736L${x},1000`, '#2a2048', 3, 'opacity=".45"');
  for (const x of [330, W - 330]) s += R(x - 34, 60, 68, 690, '#6a5890') + R(x - 24, 60, 12, 690, '#a896cc') + R(x + 16, 60, 18, 690, '#3a2f5c') + R(x - 52, 690, 104, 60, '#514474', 5) + R(x - 52, 690, 104, 9, '#a896cc', 4) + R(x - 52, 40, 104, 40, '#514474', 5);
  s += coins(r, 250, 800, 460, 170) + coins(r, W - 250, 800, 460, 190) + coins(r, 560, 768, 220, 64) + coins(r, 1145, 768, 230, 70);
  // pedestal
  s += E(W / 2, 852, 290, 34, '#2a2048') + P(`M${W / 2 - 280},846L${W / 2 - 250},800H${W / 2 + 250}L${W / 2 + 280},846Z`, '#6a5890') + P(`M${W / 2 - 230},804L${W / 2 - 205},762H${W / 2 + 205}L${W / 2 + 230},804Z`, '#8d7ab4') + E(W / 2, 764, 205, 20, '#b4a0d8') + S(`M${W / 2 - 250},801H${W / 2 + 250}`, '#d8c8f0', 4) + S(`M${W / 2 - 280},846H${W / 2 + 280}`, '#a896cc', 4);
  for (const [x, y, h] of [[200, 640, 60], [440, 790, 46], [1270, 792, 52], [W - 210, 620, 64], [90, 770, 40], [W - 90, 770, 46]]) s += candle(x, y, h, { w: 17 });
  return svg(W, 1000, s);
};

export const front = () => { const r = rng(5); const w = 2350; return svg(w, 1000, coins(r, 60, 1040, 560, 150).replaceAll('#e2b659', '#a87a35') + coins(r, w - 60, 1040, 600, 170) + coins(r, w / 2 + 560, 1050, 340, 90) + coins(r, w / 2 - 560, 1050, 340, 90)); };
export const catCoin = () => svg(80, 80, glow(40, 40, 40, '#ffe9a8', 0.7) + E(40, 42, 28, 28, '#8a5a1e') + E(40, 39, 28, 28, '#ffe3a3') + E(40, 39, 22, 22, '#e2b659') + P('M26,46C24,34 26,28 28,22L35,29H45L52,22C54,28 56,34 54,46C50,54 30,54 26,46Z', '#8a5a1e') + E(35, 38, 2.4, 3, '#ffe3a3') + E(45, 38, 2.4, 3, '#ffe3a3'));
export const rays = () => { let d = ''; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const b = a + 0.17; d += `M0,0L${(Math.cos(a) * 640).toFixed(0)},${(Math.sin(a) * 640).toFixed(0)}L${(Math.cos(b) * 640).toFixed(0)},${(Math.sin(b) * 640).toFixed(0)}Z`; } const g = uid('ry'); return svg(1280, 1280, `<defs>${rad(g, [[0, '#fff3c0', 0.85], [0.5, '#ffd886', 0.35], [1, '#ffd886', 0]], 'gradientUnits="userSpaceOnUse" cx="0" cy="0" r="640"')}</defs>` + G(P(d, `url(#${g})`), 'class="rays"'), { vb: '-640 -640 1280 1280' }); };
