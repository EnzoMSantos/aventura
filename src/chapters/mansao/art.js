import { rng, svg, P, S, E, R, G, planks, stones, lin, uid, glow, holed, gothicPath, floor, candle, cobweb } from '../../art/kit.js';
import { sky, mountains } from '../../art/landscapes.js';
import { catHead } from '../../art/cat.js';
import { beast } from '../../art/people.js';
import { CONFIG } from '../../config.js';

export const W = 2200;
const WOOD = ['#1e1526', '#4a3042', '#80586a'];

const deadTree = (r, x, y, h, c) => {
  let s = P(`M${x - 16},${y}Q${x - 4},${y - h * 0.4} ${x - 8},${y - h * 0.6}H${x + 8}Q${x + 8},${y - h * 0.4} ${x + 20},${y}Z`, c);
  const br = (x0, y0, a, l, w) => {
    if (l < 14) return;
    const x1 = x0 + Math.cos(a) * l;
    const y1 = y0 - Math.sin(a) * l;
    s += S(`M${x0.toFixed(1)},${y0.toFixed(1)}Q${(x0 + x1) / 2 + r.range(-8, 8)},${(y0 + y1) / 2 + r.range(-8, 8)} ${x1.toFixed(1)},${y1.toFixed(1)}`, c, w);
    br(x1, y1, a + r.range(0.25, 0.7), l * 0.7, w * 0.65);
    br(x1, y1, a - r.range(0.25, 0.7), l * 0.68, w * 0.65);
  };
  for (const a of [1.1, 1.6, 2.1]) br(x, y - h * 0.55, a, h * 0.25, 9);
  return s;
};

export const outside = () => { const r = rng(6); return svg(W, 1000, sky(W, [[0, '#10122f'], [0.4, '#2f3566'], [0.66, '#6b6a9c']], { stars: 70, seed: 33, moon: [560, 300, 30] }) + mountains(W, 600, 120, '#2b2c56', '#5a5c8c', 14) + [330, 700, 1040, 1300].map((x) => deadTree(r, x, 640, 330, '#14142e')).join('') + R(0, 610, W, 400, '#14142e')); };

const HOLES = [gothicPath(620, 580, 170, 400), gothicPath(1480, 580, 170, 400)];
export const wall = () => {
  const r = rng(8);
  let c = `<defs>${lin('wp', [[0, '#2c2348'], [0.5, '#4a3568'], [1, '#33284f']])}</defs>` + R(0, 0, W, 740, 'url(#wp)');
  // papel de parede adamascado
  for (let y = 20; y < 540; y += 92)
    for (let x = (y / 92) % 2 < 1 ? 20 : 66; x < W; x += 92)
      c += G(P('M0,-30C14,-18 16,-6 0,6C-16,-6 -14,-18 0,-30Z') + P('M0,8C20,0 30,10 24,24C16,20 6,20 0,34C-6,20 -16,20 -24,24C-30,10 -20,0 0,8Z') + E(0, -36, 4, 4), `transform="translate(${x} ${y})" fill="#6a4f8c" opacity="${r.range(0.3, 0.55).toFixed(2)}"`).replace(/fill="undefined"/g, '');
  for (let i = 0; i < 9; i++) { const x = r() * W; const y = r.range(40, 460); c += P(`M${x},${y}q22,6 26,40q-6,34 -22,44q-14,-20 -10,-44Z`, '#5a4a6a') + S(`M${x},${y}q22,6 26,40`, '#8d7aa8', 2.5); }
  c += planks(r, 0, 560, W, 180, ['#20162c', '#4a3042', '#7a5264'], 60, true) + R(0, 546, W, 22, '#5d3d50') + R(0, 546, W, 5, '#96708a');
  for (let x = 20; x < W; x += 180) c += R(x, 590, 140, 122, '#2c1d34', 4) + R(x + 9, 599, 122, 104, '#432c3f', 3) + S(`M${x + 11},702V601H${x + 129}`, '#6d4a5e', 3);
  c += R(0, 40, W, 30, '#33233f') + R(0, 40, W, 6, '#7a5a80');
  let s = holed(W, HOLES, c);
  for (const x of [620, 1480]) {
    s += S(gothicPath(x, 580, 170, 400), '#1c1428', 16) + S(`M${x},180V580M${x - 85},330H${x + 85}M${x - 85},450H${x + 85}`, '#1c1428', 7) + R(x - 108, 576, 216, 18, '#5d3d50', 3);
    for (const k of [-1, 1]) s += P(`M${x + k * 126},150C${x + k * 60},190 ${x + k * 86},330 ${x + k * 96},400C${x + k * 80},500 ${x + k * 92},640 ${x + k * 108},700H${x + k * 164}C${x + k * 150},500 ${x + k * 160},300 ${x + k * 150},150Z`, '#6b2347') + S(`M${x + k * 128},180C${x + k * 100},330 ${x + k * 118},520 ${x + k * 126},690`, '#3f1430', 6);
    s += R(x - 170, 136, 340, 18, '#8a6224', 8) + E(x - 172, 145, 14, 14, '#b98534') + E(x + 172, 145, 14, 14, '#b98534');
  }
  return svg(W, 1000, s);
};

export const main = () => {
  const r = rng(18);
  let s = `<defs>${lin('sm', [[0, '#0a0816', 0.55], [0.3, '#0a0816', 0], [0.72, '#0a0816', 0], [1, '#0a0816', 0.7]])}</defs>` + floor(r, W, 738, WOOD) + R(0, 730, W, 12, '#150f1e');
  s += P('M-10,814H2210V930H-10Z', '#4b1734') + P('M-10,824H2210V834H-10ZM-10,908H2210V918H-10Z', '#b98534', 'opacity=".7"');
  for (let x = 40; x < W; x += 120) s += P(`M${x},871q18,-22 36,0q-18,22 -36,0ZM${x + 60},871l12,-10l12,10l-12,10Z`, '#8a3f55', 'opacity=".8"');
  s += cobweb(0, 70, 170, 1, 1) + cobweb(1330, 70, 120, 1, 1) + cobweb(W, 70, 190, -1, 1) + cobweb(860, 70, 90, -1, 1);
  s += R(0, 730, W, 270, 'url(#sm)');
  return svg(W, 1000, s);
};

export const front = () => {
  const w = 3000;
  let s = '';
  for (let x = 20; x < w; x += 92) s += P(`M${x - 12},1000V960C${x - 26},940 ${x - 22},916 ${x - 8},900H${x + 8}C${x + 22},916 ${x + 26},940 ${x + 12},960V1000Z`, '#0a0714');
  s += R(0, 880, w, 24, '#0a0714') + R(0, 880, w, 4, '#2a2040') + R(0, 988, w, 14, '#0a0714');
  for (const x of [-40, 3030]) s += P(`M${x - 130},-10H${x + 130}C${x + 90},130 ${x + 110},300 ${x + 60},420C${x + 40},300 ${x + 20},160 ${x},90C${x - 20},160 ${x - 40},300 ${x - 60},420C${x - 110},300 ${x - 90},130 ${x - 130},-10Z`, '#120a1c');
  return svg(w, 1000, s);
};

// ───── quadros ─────
const frame = (w, h, inner) => {
  const a = uid('fr');
  const b = uid('fc');
  return svg(w, h, `<defs>${lin(a, [[0, '#e2b659'], [0.5, '#8a6224'], [1, '#d3a24a']], [0, 0, 1, 1])}<clipPath id="${b}">${`<rect x="16" y="16" width="${w - 32}" height="${h - 32}"/>`}</clipPath></defs>` + R(0, 0, w, h, `url(#${a})`, 7) + R(7, 7, w - 14, h - 14, 'none', 4, 'stroke="#5d3f14" stroke-width="2.4"') + R(13, 13, w - 26, h - 26, '#3a2714') + `<g clip-path="url(#${b})">${inner}</g>` + [[8, 8], [w - 8, 8], [8, h - 8], [w - 8, h - 8]].map(([x, y]) => E(x, y, 9, 9, '#f0cf7e') + E(x, y, 4, 4, '#8a6224')).join(''));
};
/** Retrato da gata antissocial, com gola de rainha. */
export const portraitCat = () => frame(170, 210, R(0, 0, 170, 210, '#2a3a4a') + E(85, 90, 74, 80, '#46606a', 'opacity=".6"') + P('M10,210C14,150 50,140 85,140C120,140 156,150 160,210Z', '#5a2442') + Array.from({ length: 9 }, (_, i) => E(28 + i * 14.3, 146 + Math.abs(i - 4) * -1.4 + 5, 11, 13, i % 2 ? '#fff' : '#e6dccb')).join('') + G(catHead(CONFIG.personalidades.antissocial, { sleepy: true }), 'transform="translate(85 100) scale(.98)" class="is-loner annoyed"') + P('M62,46L66,26L76,38L85,20L94,38L104,26L108,46Z', '#e8c26a') + E(85, 38, 4, 4, '#d9566f'));
/** A paisagem em que alguém chega mais perto quando não se olha. */
export const portraitField = (stage) => {
  const k = [0.16, 0.34, 0.62, 1.05][stage];
  const y = [104, 122, 156, 214][stage];
  const inner = beast(stage === 3).replace(/^<svg[^>]*>|<\/svg>$/g, '');
  return frame(230, 180, R(0, 0, 230, 180, '#51487c') + E(170, 46, 15, 15, '#e8dcc8') + P('M0,100Q60,70 120,96T230,84V180H0Z', '#3a4a4c') + P('M0,120Q80,100 230,116V180H0Z', '#2a3a3c') + S('M108,180Q130,140 112,112', '#a08a6a', 9) + P('M40,96V64l12,-14l12,14v32Z', '#241d3a') + R(48, 70, 7, 9, '#ffd98a') + G(inner, `transform="translate(${[118, 122, 118, 116][stage]} ${y}) scale(${k})"`));
};
export const portraitShip = () => frame(190, 150, R(0, 0, 190, 150, '#7a5a80') + E(140, 52, 24, 24, '#f2c199') + P('M0,92Q48,80 95,92T190,92V150H0Z', '#2f4a6a') + P('M0,108Q48,96 95,108T190,108V150H0Z', '#22355a') + P('M48,86H128L114,106H60Z', '#5d3a28') + S('M86,86V32', '#3a2019', 4) + P('M90,36Q124,52 90,78ZM82,42Q58,58 82,78Z', '#f0deb2'));
export const portraitBaron = (wink) => frame(180, 230, R(0, 0, 180, 230, '#4a2a34') + P('M6,230C12,164 50,158 90,158C130,158 168,164 174,230Z', '#22203a') + P('M70,150H110L90,206Z', '#e6dccb') + P('M82,166l16,0l-4,34l-4,6l-4,-6Z', '#7c2f4c') + P('M90,48C130,48 134,84 130,112C126,150 106,160 90,160C74,160 54,150 50,112C46,84 50,48 90,48Z', '#c9b3a6') + P('M48,96C40,40 70,30 92,34C126,30 142,60 131,98C128,74 112,66 92,68C70,66 54,74 48,96Z', '#2c2036') + S('M58,84Q70,76 82,86M98,86Q110,76 122,84', '#2c2036', 6) + E(71, 100, 9, 7, '#fff') + E(71, 100, 4, 4.6, '#1d1528', 'class="look"') + (wink ? S('M101,102Q110,94 119,102', '#1d1528', 4) : E(110, 100, 9, 7, '#fff') + E(110, 100, 4, 4.6, '#1d1528', 'class="look"')) + P('M90,100L84,122H96Z', '#a98f86') + P('M88,128C70,120 54,132 44,120C48,142 74,144 90,134C106,144 132,142 136,120C126,132 110,120 92,128Z', '#2c2036') + S('M80,146Q90,150 100,146', '#7a4a4a', 3));

// ───── móveis ─────
export const clock = () => { const r = rng(6); return svg(150, 420, E(75, 412, 66, 8, '#000', 'opacity=".4"') + P('M20,70Q75,-24 130,70V120H20Z', '#4a2a2a') + planks(r, 24, 110, 102, 290, ['#2c1a22', '#5d3a34', '#9a6a4a'], 34, true) + R(12, 104, 126, 18, '#7d5040', 3) + R(12, 384, 126, 28, '#4a2a2a', 3) + E(75, 74, 44, 44, '#b98534') + E(75, 74, 37, 37, '#f3e6c8') + Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return S(`M${75 + Math.sin(a) * 30},${74 - Math.cos(a) * 30}L${75 + Math.sin(a) * 34},${74 - Math.cos(a) * 34}`, '#3a2019', 3); }).join('') + G(S('M75,74V48', '#1d1528', 4), 'class="hand-m" style="transform-origin:75px 74px"') + G(S('M75,74L92,82', '#1d1528', 5), 'class="hand-h"') + E(75, 74, 4, 4, '#1d1528') + R(46, 146, 58, 200, '#120c1a', 6) + G(S('M75,146V292', '#d8a650', 4) + E(75, 300, 20, 20, '#e2b659') + E(69, 294, 7, 6, '#fff0c0'), 'class="pendulum" style="transform-origin:75px 146px"') + S('M46,346V152Q46,146 52,146H104', '#c08a5a', 3)); };
export const consoleTable = () => svg(230, 170, E(115, 162, 104, 8, '#000', 'opacity=".4"') + S('M36,30C20,80 52,100 30,160M194,30C210,80 178,100 200,160', '#6b4338', 13) + R(20, 26, 190, 26, '#5d3a44', 4) + R(8, 12, 214, 18, '#8a5a60', 6) + R(8, 12, 214, 6, '#c08a8e', 4) + E(115, 40, 6, 6, '#d8a650'));
export const shards = () => svg(150, 50, P('M10,44L30,14L52,40ZM60,46L74,22L96,30L88,46ZM104,44L122,20L140,42Z', '#6a7cb4') + P('M30,14L52,40L38,40ZM74,22L96,30L84,34Z', '#a9b8e0') + S('M50,46Q80,30 116,48', '#594a4c', 3) + E(48, 46, 7, 5, '#6f4355'));
export const doorSlam = () => { const r = rng(66); return svg(210, 390, R(0, 0, 210, 390, '#0a0714') + S('M8,390V8H202V390', '#7d5064', 16) + S('M2,390V2H208', '#b08a9a', 4) + G(planks(r, 16, 16, 178, 374, ['#2c1a2a', '#5a384a', '#8a5f74'], 45, true) + [[34, 44], [112, 44], [34, 214], [112, 214]].map(([x, y]) => R(x, y, 64, 140, '#2c1a2a', 5) + R(x + 6, y + 6, 52, 128, '#6b4558', 4)).join('') + E(178, 204, 9, 9, '#d8a650'), 'class="slam" style="transform-origin:16px 200px"')); };
export const fireplace = () => { const r = rng(81); const st = ['#1c1730', '#4a4268', '#8f86b4']; return svg(330, 700, P('M60,210L80,-40H250L270,210Z', '#2c2544') + stones(r, 84, 0, 162, 214, st, 40) + stones(r, 14, 210, 302, 490, st, 44) + R(0, 200, 330, 30, '#5d3d50', 5) + R(0, 200, 330, 7, '#a07a94', 4) + G(P('M62,700V400C62,320 268,320 268,400V700Z', '#070510') + P('M62,700V400C62,320 268,320 268,400V700Z', '#7a4a34') + P('M84,700V410C94,346 236,346 246,410V700Z', '#e9ad4a') + P('M112,640V430Q165,372 218,430V640Z', '#ffe9b0') + glow(165, 560, 170, '#ffd886', 0.7) + S('M84,694h162M94,668h142M104,642h122', '#8a5a2a', 6), 'class="passage"') + G(`<defs><clipPath id="mfp"><path d="M62,700V400C62,320 268,320 268,400V700Z"/></clipPath></defs><g clip-path="url(#mfp)">${stones(rng(7), 62, 330, 206, 370, ['#120d20', '#2c2544', '#4a4268'], 38)}${E(165, 700, 100, 26, '#0a0714')}</g>`, 'class="slab-door"') + S('M62,700V400C62,320 268,320 268,400V700', '#8f86b4', 6) + candle(40, 200, 38, { lit: false }) + candle(292, 200, 26, { lit: false })); };
export const shadowFig = () => svg(200, 260, P('M100,250C40,250 26,210 36,150C22,130 26,70 52,40L46,6L80,34Q100,26 120,34L154,6L148,40C174,70 178,130 164,150C174,210 160,250 100,250Z', '#0b0818', 'opacity=".86"') + E(76, 100, 12, 14, '#ffe07a') + E(124, 100, 12, 14, '#ffe07a'));
