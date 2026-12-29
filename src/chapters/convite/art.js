import { rng, svg, tree, grass, P, S, E } from '../../art/kit.js';
import { sky, mountains, keep, treeLine, hill, groundDabs } from '../../art/landscapes.js';

export const W = 1700;
export const ABOVE = 340;
export const back = () => svg(W, 1000, sky(W, [[0, '#0b0e2e'], [0.35, '#282765'], [0.58, '#74509a'], [0.72, '#dc93a0'], [0.8, '#f6c99a']], { moon: [1270, 170, 30], stars: 190, seed: 9 }));
export const hills = () => svg(W, 1000, mountains(W, 690, 270, '#5c4b8d', '#d3a2be', 31) + P(`M${W / 2 - 300},760Q${W / 2 - 130},640 ${W / 2 - 86},584Q${W / 2},566 ${W / 2 + 100},584Q${W / 2 + 150},650 ${W / 2 + 320},760Z`, '#43376f') + keep(W / 2, 590, 1.15, '#43376f', '#ffdc92') + mountains(W, 790, 120, '#483d7a', '#8b72ae', 5));
export const woods = () => { const r = rng(6); return svg(W, 1000, treeLine(W, 830, 250, '#2e2f60', '#6f69a8', 15, 48) + hill(r, W, 815, 10, '#292b57')); };
export const close = () => {
  const r = rng(19);
  const bark = ['#120d1e', '#2c1f30', '#5e4350'];
  let s = hill(r, W, 880, 10, '#151a3a') + groundDabs(r, W, 890, 990, ['#2b3a5c', '#0e1128', '#3f5a66'], 150);
  s += P(`M${W / 2 - 34},880C${W / 2 + 60},910 ${W / 2 - 90},940 ${W / 2 - 170},1000H${W / 2 + 150}C${W / 2 + 110},950 ${W / 2 + 70},920 ${W / 2 - 4},880Z`, '#a57b78');
  for (const [x, h, w] of [[W / 2 - 330, 760, 96], [W / 2 + 345, 800, 104], [W / 2 - 660, 720, 90], [W / 2 + 690, 740, 90]]) s += tree(r, x, 930, h, w, bark, x < W / 2 ? ['#131a36', '#27405a', '#5d8a88'] : ['#1b1638', '#43306a', '#9a75b8'], { spread: 0.95, leaf: 14 });
  s += grass(r, W / 2, 1000, 260, 70, ['#0f132c', '#1b2746', '#253a55'], W / 2);
  return svg(W, 1000 + ABOVE, s, { vb: `0 ${-ABOVE} ${W} ${1000 + ABOVE}` });
};
export const corner = () => svg(120, 120, S('M6,114V34Q6,6 34,6H114', '#d8a650', 4) + S('M18,114V44Q18,18 44,18H114', '#d8a650', 1.8) + S('M18,70C46,72 62,56 56,40C52,28 36,30 36,42C36,52 48,52 48,44M70,18C72,46 56,62 40,56', '#d8a650', 3) + E(30, 30, 7, 7, '#d8a650') + E(30, 30, 3, 3, '#7c2f4c') + P('M66,58q14,-14 26,-6q-10,14 -26,6ZM58,66q-14,14 -6,26q14,-10 6,-26Z', '#d8a650'));
