import { P, S, E, R, G, svg, uid, lin, rad, glow } from './kit.js';

/* ───── Duda: cabelo castanho comprido, olhões e braços cruzados ───── */

const HAIR = ['#24140f', '#4a2c20', '#7d5039'];
const SKIN = ['#ffdcc6', '#f5c3a5', '#dd9c7f'];
const LINE = '#2a1512';

const bigEye = (s, { pupil = 1, lid = 0 } = {}) => {
  const x = s * 24;
  const id = uid('di');
  const clip = uid('dc');
  return (
    `<defs>${rad(id, [[0, '#b9713a'], [0.6, '#6d3a1e'], [1, '#3a1c10']], 'cy=".75"')}<clipPath id="${clip}"><ellipse cx="${x}" cy="4" rx="14.5" ry="${16 - lid * 0.2}"/></clipPath></defs>` +
    G(
      E(x, 4, 14.5, 16, '#fffaf4') + E(x - s * 1.5, 5, 11.5 * pupil, 13.4 * pupil, `url(#${id})`) + E(x - s * 1.5, 5, 6 * pupil, 7.4 * pupil, '#1a0c0a') + E(x - 5, -1, 3.8, 4.4, '#fff') + E(x + 4, 10, 2, 2.2, '#fff', 'opacity=".85"') +
        (lid ? R(x - 18, -14, 36, lid, SKIN[1]) : ''),
      `clip-path="url(#${clip})"`,
    ) +
    // cílios
    (lid
      ? S(`M${x - s * 14},${lid - 13}Q${x},${lid - 15} ${x + s * 15},${lid - 13}`, LINE, 4)
      : S(`M${x - s * 13},-3Q${x - s * 4},-15 ${x + s * 8},-11Q${x + s * 14},-8 ${x + s * 15},0`, LINE, 4)) +
    S(`M${x + s * 12},${lid ? lid - 13 : -8}l${s * 7},-5M${x + s * 14.5},${lid ? lid - 10 : -3}l${s * 7},-2`, LINE, 2.6)
  );
};

const mouth = (d) => S(d, '#a8483f', 3);
const brows = (inner, outer) => S(`M-37,${outer}Q-26,${Math.min(inner, outer) - 5} -12,${inner}M37,${outer}Q26,${Math.min(inner, outer) - 5} 12,${inner}`, HAIR[0], 4);
const star = (x) => P(`M${x},-13l5,11l12,1.500l-9,8l3,12l-11,-6l-11,6l3,-12l-9,-8l12,-1.500Z`, '#ffd35e', 'stroke="#c9862b" stroke-width="2"');
const open = (inner) => G(inner, 'class="eye-open"');

/** Uma expressão completa por humor: sobrancelha, olhos e boca. */
const faces = () => {
  const g = (name, a) => G(a, `class="ex ex-${name}"`);
  const pair = (o) => open(bigEye(-1, o) + bigEye(1, o));
  return (
    g('irritada', pair({ lid: 8 }) + brows(-16, -24) + mouth('M-8,34Q0,28 9,33')) +
    g('neutra', pair() + brows(-22, -21) + mouth('M-8,31Q1,36 9,30')) +
    g('tedio', pair({ lid: 14 }) + brows(-18, -18) + mouth('M-8,33H8')) +
    g('feliz', S('M-37,8Q-24,-9 -11,8M37,8Q24,-9 11,8', LINE, 4.4) + S('M-37,6l-6,-4M37,6l6,-4', LINE, 2.6) + brows(-23, -21) + P('M-12,27Q0,31 12,27Q9,40 0,40Q-9,40 -12,27Z', '#8c2f35') + P('M-6,38Q0,33 6,38Q0,41 -6,38Z', '#ee8f92')) +
    g('chocada', open(bigEye(-1, { pupil: 0.62 }) + bigEye(1, { pupil: 0.62 })) + brows(-29, -28) + E(0, 34, 6, 7, '#8c2f35')) +
    g('comida', star(-24) + star(24) + brows(-25, -24) + P('M-13,26Q0,30 13,26Q10,41 0,41Q-10,41 -13,26Z', '#8c2f35') + P('M-7,39Q0,33 7,39Q0,42 -7,39Z', '#ee8f92'))
  );
};

/** Mechas longas atrás do corpo; `len` é até onde elas descem. */
const hairBack = (len) => {
  const a = uid('hb');
  return (
    `<defs>${lin(a, [[0, HAIR[1]], [1, HAIR[0]]])}</defs>` +
    P(`M-58,-20C-72,20 -66,${len * 0.6} -60,${len}C-48,${len + 9} -30,${len + 7} -20,${len - 3}L20,${len - 3}C32,${len + 7} 50,${len + 9} 61,${len}C67,${len * 0.6} 72,20 58,-20Z`, `url(#${a})`) +
    S(`M-54,20C-60,${len * 0.5} -54,${len * 0.8} -50,${len}M-42,40C-46,${len * 0.6} -40,${len * 0.8} -36,${len + 2}M54,20C60,${len * 0.5} 54,${len * 0.8} 51,${len}M42,40C46,${len * 0.6} 40,${len * 0.8} 37,${len + 2}`, HAIR[2], 2.4, 'opacity=".55"')
  );
};

const head = () => {
  const sk = uid('ds');
  const hr = uid('dh');
  return (
    `<defs>${rad(sk, [[0, SKIN[0]], [0.75, SKIN[1]], [1, SKIN[2]]], 'cx=".5" cy=".42" r=".62"')}${lin(hr, [[0, HAIR[2]], [0.35, HAIR[1]], [1, HAIR[0]]])}</defs>` +
    P('M0,-54C38,-54 53,-26 53,4C53,24 45,38 30,46C18,53 8,56 0,56C-8,56 -18,53 -30,46C-45,38 -53,24 -53,4C-53,-26 -38,-54 0,-54Z', `url(#${sk})`) +
    E(-37, 23, 11, 7, '#ee8276', 'opacity=".45"') + E(37, 23, 11, 7, '#ee8276', 'opacity=".45"') +
    S('M-3.500,20Q0,23 3.500,20', SKIN[2], 3) + E(0, 17, 3, 1.8, '#fff', 'opacity=".5"') +
    G(faces(), 'class="duda-eyes"') +
    // franja repartida ao meio
    P('M2,-66C-40,-70 -66,-40 -64,0C-64,24 -62,44 -56,62C-50,56 -48,44 -48,30C-50,8 -44,-12 -30,-26C-18,-38 -6,-44 1,-54Z', `url(#${hr})`) +
    P('M-2,-66C40,-70 66,-40 64,0C64,24 62,44 56,62C50,56 48,44 48,30C50,8 44,-12 30,-26C18,-38 6,-44 -1,-54Z', `url(#${hr})`) +
    S('M-6,-60C-34,-56 -54,-34 -56,2M-12,-50C-36,-40 -50,-18 -54,22M6,-60C34,-56 54,-34 56,2M12,-50C36,-40 50,-18 54,22', HAIR[2], 2.4, 'opacity=".6"') +
    S('M-44,-38Q-34,-52 -18,-57M24,-56Q36,-51 45,-38', '#c08a68', 4, 'opacity=".6"') + S('M0,-65V-53', HAIR[0], 2)
  );
};

const skull = (x, y, k) => G(P('M0,-11C9,-11 12,-5 11,1C11,5 7,6 6,8V12H-6V8C-7,6 -11,5 -11,1C-12,-5 -9,-11 0,-11Z', '#f7f1ea') + E(-4.6, 0, 3.4, 3.9, '#17121c') + E(4.6, 0, 3.4, 3.9, '#17121c') + P('M0,4l-1.600,3h3.200Z', '#17121c') + S('M-2,9v3M2,9v3', '#17121c', 1.3), `transform="translate(${x} ${y}) scale(${k})"`);

const blouse = () => S('M-14,-124L-12,-108M14,-124L12,-108', '#17141d', 6) + P('M-21,-112Q0,-103 21,-112C24,-98 21,-86 23,-70H-23C-21,-86 -24,-98 -21,-112Z', '#211d29') + S('M-20,-110Q0,-101 20,-110', '#4b4458', 2);

export const dudaPortrait = () =>
  svg(150, 150, G(hairBack(62) + P('M-34,72C-32,56 -14,54 -9,50H9C14,54 32,56 34,72Z', SKIN[1]) + S('M-17,54L-15,72M17,54L15,72', '#17141d', 6) + head(), 'transform="translate(75 80) scale(1.04)"'), { cls: 'duda-svg' });

export const dudaBody = () => {
  const cape = uid('cp');
  const sk = uid('ls');
  const leg = (x, k) =>
    G(R(x - 9, -52, 18, 34, `url(#${sk})`, 7) + P(`M${x - 11},-28H${x + 11}L${x + 12},-10Q${x + 20},-6 ${x + 17},1H${x - 11}Q${x - 13},-10 ${x - 11},-28Z`, '#2c2029') + R(x - 12, -30, 24, 6, '#4d3a48', 3) + S(`M${x - 4},-19h9M${x - 4},-13h9`, '#8d7a86', 1.8), `class="leg ${k}" style="transform-origin:${x}px -50px"`);
  return svg(
    180, 270,
    `<defs>${lin(cape, [[0, '#93365d'], [0.6, '#672346'], [1, '#421534']], [0, 0, 1, 1])}${lin(sk, [[0, SKIN[1]], [0.6, SKIN[0]], [1, SKIN[2]]], [0, 0, 1, 0])}</defs>` +
      E(0, 1, 56, 8, '#07050f', 'opacity=".42"') +
      G(
        // capa nas costas
        P('M-22,-122C-48,-104 -62,-62 -62,-22C-42,-10 -22,-20 0,-15C22,-20 42,-10 62,-24C62,-62 48,-104 22,-122Z', `url(#${cape})`) + S('M-62,-22C-42,-10 -22,-20 0,-15C22,-20 42,-10 62,-24', '#d8a650', 3.4) + S('M-46,-88C-52,-66 -53,-46 -52,-30M46,-88C52,-66 53,-46 52,-32', '#421534', 3, 'opacity=".6"'),
        'class="duda-cloak"',
      ) +
      leg(-12, 'leg-a') + leg(12, 'leg-b') +
      G(
        G(hairBack(98), 'transform="translate(0 -180)"') +
          P('M-24,-76H24C27,-62 27,-52 25,-44H2L0,-52L-2,-44H-25C-27,-52 -27,-62 -24,-76Z', '#17141d') + S('M-24,-73H24', '#4b4458', 2.4) +
          R(-7, -132, 14, 18, SKIN[2], 4) + P('M-26,-104C-26,-116 -16,-119 -7,-121H7C16,-119 26,-116 26,-104L20,-98H-20Z', SKIN[1]) + blouse() +
          // braços cruzados
          S('M24,-108C35,-98 33,-86 16,-82', SKIN[2], 12) + S('M-24,-108C-35,-98 -33,-84 -16,-82', SKIN[1], 12) +
          S('M18,-82L-17,-88', SKIN[1], 11) + S('M-18,-81L17,-85', SKIN[0], 11) + E(20, -87, 6.5, 6, SKIN[0]) + E(-20, -89, 6, 5.500, SKIN[1]) +
          S('M9,-90L11,-79M13,-90.500L15,-79.500', '#17121c', 2.4) + S('M-16,-76Q0,-76 16,-79', SKIN[2], 2, 'opacity=".7"') +
          skull(0, -99, 0.62) +
          // fecho da capa
          S('M-23,-119Q-15,-113 -13,-107M23,-119Q15,-113 13,-107', '#7a2b4e', 6) +
          G(S('M-38,-76v12', '#3a2219', 3) + P('M-50,-64h24l4,30h-32Z', '#2a1a22') + glow(-38, -48, 60, '#ffcf70', 0.75) + P('M-47,-61h18l3,24h-24Z', '#ffe29a') + S('M-38,-62v26M-51,-35h26M-49,-64h22', '#2a1a22', 3), 'class="duda-lantern"') +
          G(head(), 'transform="translate(0 -182)" class="duda-hood"'),
        'class="duda-cloak"',
      ),
    { vb: '-90 -260 180 270', cls: 'duda-svg' },
  );
};
