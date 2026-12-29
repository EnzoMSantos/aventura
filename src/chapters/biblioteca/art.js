import { rng, svg, P, S, E, R, G, planks, stones, books, mix, lin, rad, uid, glow, holed, gothicPath, floor, candle, cobweb } from '../../art/kit.js';
import { sky, mountains, keep, treeLine } from '../../art/landscapes.js';

export const W = 2060;
const WOOD = ['#2a1826', '#5d3a34', '#a5714a'];
const STONE = ['#221c3a', '#514a72', '#9a92bd'];

export const outside = () => svg(W, 1000, sky(W, [[0, '#0d1034'], [0.35, '#2d2d72'], [0.62, '#8a6ab0']], { moon: [640, 235, 40], stars: 260, seed: 15 }) + mountains(W, 560, 130, '#3d3676', '#8577b4', 12) + keep(330, 520, 0.5, '#2f2a62', '#ffd98a') + treeLine(W, 600, 110, '#23265a', '#5c5a9a', 19, 34));

/** Uma estante alta com cornija, colunas e prateleiras cheias. */
const shelf = (r, x, y, w, h, rows, shade = 0) => {
  const d = (c) => mix(c, '#14102c', shade);
  let s = R(x, y - h, w, h, d('#1c1020')) + planks(r, x + 14, y - h, w - 28, h, [d('#1c1020'), d('#33201f'), d('#4a2f2a')], 60, true);
  const rh = (h - 40) / rows;
  for (let i = 0; i < rows; i++) {
    const yy = y - 24 - i * rh;
    s += books(r, x + 18, yy, w - 36, rh - 16, shade) + R(x + 12, yy, w - 24, 12, d('#5d3a34')) + R(x + 12, yy, w - 24, 3.5, d('#b98556'));
    s += R(x + 16, yy - rh + 12, w - 32, 13, '#0d0a1c', 0, 'opacity=".45"');
  }
  for (const cx of [x, x + w - 20]) s += R(cx, y - h, 20, h, d('#6b4338')) + R(cx + 4, y - h, 4, h, d('#c08a5a')) + R(cx - 5, y - 24, 30, 24, d('#5d3a34')) + R(cx - 5, y - h, 30, 22, d('#7d5040'));
  s += R(x - 14, y - h - 24, w + 28, 28, d('#7d5040'), 4) + R(x - 14, y - h - 24, w + 28, 7, d('#d9a060'), 3) + P(`M${x + w / 2 - 60},${y - h - 24}Q${x + w / 2},${y - h - 76} ${x + w / 2 + 60},${y - h - 24}Z`, d('#7d5040')) + E(x + w / 2, y - h - 40, 11, 11, d('#d8a650'));
  return s;
};

export const back = () => {
  const r = rng(71);
  const holes = [gothicPath(330, 640, 200, 500), gothicPath(860, 640, 200, 500), gothicPath(1390, 640, 200, 500), gothicPath(1910, 640, 200, 500)];
  let c = stones(r, 0, 0, W, 760, ['#1b1734', '#3a3460', '#7a72a2'], 46);
  let s = holed(W, holes, c);
  for (const x of [330, 860, 1390, 1910]) {
    s += S(gothicPath(x, 640, 200, 500), '#6a628f', 14) + S(gothicPath(x, 640, 214, 512), '#2a2448', 5) + S(`M${x},140V640M${x - 100},400H${x + 100}M${x - 100},520H${x + 100}M${x - 100},290Q${x},200 ${x + 100},290`, '#2a2448', 8) + E(x, 262, 22, 22, '#b1456a', 'opacity=".55"') + S(`M${x - 22},262a22,22 0 1 0 44,0a22,22 0 1 0 -44,0`, '#2a2448', 7) + R(x - 126, 636, 252, 22, '#6a628f', 4);
  }
  for (const x of [65, 595, 1125, 1650]) s += shelf(r, x - 96, 760, 192, 640, 8, 0.38);
  for (const x of [200, 730, 1258, 1782]) s += R(x - 20, 0, 40, 760, '#514a72') + R(x - 13, 0, 8, 760, '#8d85b2') + R(x - 32, 710, 64, 50, '#3a3460', 4) + P(`M${x - 20},130Q${x - 140},60 ${x - 170},-10H${x + 170}Q${x + 140},60 ${x + 20},130Z`, '#3a3460') + S(`M${x - 20},130Q${x - 140},60 ${x - 170},-10M${x + 20},130Q${x + 140},60 ${x + 170},-10`, '#7a72a2', 5);
  return svg(W, 1000, s);
};

export const SHELF_TOP = 330;
export const main = () => {
  const r = rng(90);
  let s = `<defs>${lin('sh', [[0, '#0d0a1c', 0.5], [0.22, '#0d0a1c', 0], [0.72, '#0d0a1c', 0], [1, '#0d0a1c', 0.6]])}</defs>` + floor(r, W, 738, WOOD) + R(0, 730, W, 14, '#1c1020');
  s += shelf(r, -60, 756, 330, 660, 8) + shelf(r, 1330, 756, 400, 756 - SHELF_TOP - 24, 5) + shelf(r, 1950, 756, 240, 680, 8);
  s += cobweb(270, 110, 100, 1, 1);
  // tapete comprido
  s += P('M330,812H1780L1850,940H250Z', '#33275c') + P('M348,822H1762L1818,928H282Z', '#5b3a78') + P('M366,832H1744L1788,916H312Z', '#33275c');
  for (let x = 400; x < 1750; x += 90) s += P(`M${x},874l24,-22l24,22l-24,22Z`, '#d8a650', 'opacity=".55"');
  // pilhas de livros
  for (const [x, y, n] of [[1290, 772, 6], [930, 764, 4], [1800, 780, 5]]) {
    let yy = y;
    for (let i = 0; i < n; i++) { const w = r.range(66, 100); const h = r.range(15, 24); const o = r.range(-9, 9); yy -= h; s += R(x - w / 2 + o, yy, w, h, r.pick(['#6b2f3a', '#33435e', '#4a3566', '#3f5548', '#8a6a36']), 3) + R(x + w / 2 + o - 9, yy + 3, 7, h - 6, '#ead9b4') + R(x - w / 2 + o + 9, yy, 4, h, '#d8a650'); }
    s += candle(x, yy, 30);
  }
  s += R(0, 730, W, 270, 'url(#sh)');
  return svg(W, 1000, s);
};

export const front = () => { const r = rng(12); const w = 2760; let s = ''; for (const x of [-20, 1010, 2050, 2740]) s += P(`M${x - 24},1000V-10H${x + 24}V1000Z`, '#0f0b20') + R(x - 38, 900, 76, 110, '#0f0b20', 8) + R(x - 18, -10, 5, 900, '#241d42'); for (const x of [480, 1540, 2400]) { let yy = 1010; for (let i = 0; i < 5; i++) { const bw = r.range(130, 200); const h = r.range(24, 36); yy -= h; s += R(x - bw / 2 + r.range(-16, 16), yy, bw, h - 2, i % 2 ? '#120e26' : '#181233', 5); } } return svg(w, 1000, s); };

export const beam = () => { const a = uid('bm'); return svg(560, 760, `<defs>${lin(a, [[0, '#cfc8ff', 0.36], [1, '#cfc8ff', 0]], [0, 0, 0.6, 1])}</defs>` + P('M20,0H190L560,760H230Z', `url(#${a})`) + P('M60,0H96L340,760H290Z', '#fff', 'opacity=".05"')); };
export const ladder = () => svg(110, 440, S('M22,436V8M88,436V8', '#4a2a1e', 13) + S('M20,436V8M86,436V8', '#b5793f', 4) + Array.from({ length: 10 }, (_, i) => R(22, 30 + i * 41, 66, 11, '#8a5836', 3) + R(22, 30 + i * 41, 66, 3, '#d9a060')).join('') + E(22, 432, 9, 9, '#8d8296') + E(88, 432, 9, 9, '#8d8296'));
export const globe = () => { const a = uid('gb'); return svg(150, 220, `<defs>${rad(a, [[0, '#8fc0c8'], [0.7, '#3f6a8a'], [1, '#22335c']], 'cx=".35" cy=".3"')}<clipPath id="${a}c"><circle cx="75" cy="78" r="58"/></clipPath></defs>` + E(75, 212, 46, 7, '#000', 'opacity=".35"') + S('M75,150V196M44,208Q75,184 106,208', '#8a5836', 10) + `<circle cx="75" cy="78" r="58" fill="url(#${a})"/><g clip-path="url(#${a}c)"><g class="globe-land">${[0, 160].map((o) => P(`M${o + 20},50q20,-26 44,-12q10,22 -12,32q-26,8 -32,-20ZM${o + 66},84q26,-12 40,8q-6,30 -28,28q-18,-10 -12,-36ZM${o + 96},36q18,-8 26,8q-8,14 -24,8Z`, '#c9a861')).join('')}</g></g>` + S('M75,12A66,66 0 0 1 75,144', '#d8a650', 7) + S('M33,54Q44,32 66,26', '#fff', 5, 'opacity=".45"') + E(75, 12, 6, 6, '#d8a650') + E(75, 146, 6, 6, '#d8a650')); };
export const desk = () => { const r = rng(37); return svg(290, 210, E(145, 202, 138, 8, '#000', 'opacity=".35"') + planks(r, 24, 84, 242, 112, ['#33201f', '#6b4338', '#a5714a'], 48, true) + R(44, 106, 88, 40, '#4a2f2a', 4) + R(158, 106, 88, 40, '#4a2f2a', 4) + E(88, 126, 5, 5, '#d8a650') + E(202, 126, 5, 5, '#d8a650') + R(8, 68, 274, 20, '#8a5836', 5) + R(8, 68, 274, 6, '#d9a060', 4) + P('M70,66Q108,46 146,62Q184,46 222,66L214,72Q184,60 146,72Q108,60 78,72Z', '#8a3f55') + P('M76,62Q110,44 146,60Q182,44 216,62V68Q182,54 146,68Q110,54 76,68Z', '#f6e8c2') + S('M88,60Q112,50 136,60M156,60Q180,50 204,60', '#b79b6c', 2.4) + candle(44, 68, 36) + S('M250,66Q262,30 282,14', '#efe6f5', 6) + R(240, 50, 20, 18, '#33275c', 3)); };
export const lectern = () => svg(150, 230, E(75, 222, 48, 7, '#000', 'opacity=".35"') + R(66, 84, 18, 126, '#6b4338') + R(70, 84, 4, 126, '#c08a5a') + R(38, 206, 74, 16, '#5d3a34', 5) + P('M14,86L136,86L124,46H26Z', '#7d5040') + P('M24,76Q50,58 75,72Q100,58 126,76V52Q100,34 75,48Q50,34 24,52Z', '#f6e8c2') + S('M34,54Q54,44 68,52M34,62Q54,52 68,60M82,52Q98,44 116,54M82,60Q98,52 116,62', '#a98b5a', 2.2) + P('M100,44h13v52l-6.5,-8l-6.5,8Z', '#b1456a') + S('M12,88H138', '#d8a650', 5));
export const telescope = () => svg(230, 250, E(110, 242, 66, 7, '#000', 'opacity=".35"') + S('M110,120L62,238M110,120L160,238M110,120V240', '#5d3a34', 9) + `<g transform="rotate(-32 110 116)">${R(10, 98, 126, 38, '#b98534', 7)}${R(126, 90, 84, 54, '#d8a650', 8)}${R(10, 102, 200, 8, '#ffe9b0', 4, 'opacity=".6"')}${R(-14, 106, 28, 22, '#5d3a34', 5)}${R(200, 86, 14, 62, '#8a6224', 5)}</g>` + E(110, 120, 13, 13, '#8a6224'));
export const angryBook = () => svg(80, 110, R(10, 8, 60, 96, '#5a1a2c', 5) + R(14, 12, 6, 88, '#8a2f45') + G(P('M24,34L42,42L26,50ZM62,34L46,42L62,50Z', '#ffd35e') + P('M22,66H66L60,84H28Z', '#1d0a14') + P('M24,66l5,9l5,-9l5,9l5,-9l5,9l5,-9l5,9l4,-9M30,84l5,-7l5,7l5,-7l5,7l5,-7l4,7', '#fff')) + S('M10,96H70', '#d8a650', 3));
export const secretDoor = () => { const r = rng(55); const a = uid('sd'); return svg(230, 420, `<defs>${rad(a, [[0, '#6a5aa8'], [1, '#0b0818']], 'cy=".7"')}</defs>` + R(8, 0, 214, 420, `url(#${a})`) + S('M60,420V180Q115,110 170,180V420', '#2a2448', 6) + G(shelf(r, 8, 420, 214, 400, 5), 'class="book-door" style="transform-origin:8px 210px"')); };

// Vinhetas do livro especial, em tinta.
const INK = '#4a2a2f';
export const plates = [
  () => svg(320, 190, S('M10,150Q60,96 96,120T170,96T250,118T310,92', INK, 3) + P('M70,120L112,40L150,112ZM150,106L196,24L250,112Z', 'none', `stroke="${INK}" stroke-width="3"`) + S('M100,64l10,12l8,-10M184,48l12,14l10,-14', INK, 2.4) + S('M20,172Q90,140 150,164T300,150', '#a8456a', 3, 'stroke-dasharray="10 8"') + E(276, 36, 15, 15, 'none', `stroke="${INK}" stroke-width="3"`) + S('M40,46q9,-10 18,0q9,-10 18,0', INK, 2.6)),
  () => svg(320, 190, S('M130,180V96H146V60L160,34L174,60V96H190V180ZM110,180V120H130M190,120H210V180M152,180V152Q160,140 168,152V180', INK, 3) + S('M160,34V16l18,6l-18,6', '#a8456a', 3) + E(160, 82, 5, 7, INK) + S('M20,180H300M40,180q8,-30 20,-34q12,8 18,34M240,180q8,-36 22,-40q12,8 20,40', INK, 3) + S('M236,44C250,30 262,44 256,56C276,50 290,60 292,76C276,68 268,76 258,72C246,80 232,72 230,62C222,60 214,64 210,58C218,50 228,54 236,44Z', INK, 2.8)),
  () => svg(320, 190, S('M160,164Q110,134 40,148V54Q110,40 160,70Q210,40 280,54V148Q210,134 160,164V70', INK, 3.4) + S('M92,128V74h42v54ZM104,74V60h18v14', 'none') + P('M196,132V86Q218,66 240,86V132Z', '#a8456a', 'opacity=".85"') + E(232, 110, 3, 3, '#f6e8c2') + S('M60,112Q90,92 130,116T206,140', '#a8456a', 3, 'stroke-dasharray="8 7"') + P('M150,34l6,12l13,2l-9,9l2,13l-12,-6l-12,6l2,-13l-9,-9l13,-2Z', '#d8a650')),
];
