import { P, S, E, G, svg, uid, lin, rad, mix } from './kit.js';

/** Pelagens. As cores são fixas; a personalidade vem de config.js. */
export const COATS = {
  chimia: {
    base: '#4f2f20', dark: '#321c13', light: '#74492f', muzzle: '#8a5c40', chest: '#6d452e',
    ear: '#b0736a', nose: '#24110d', rim: '#c08f63', iris: ['#ffd75e', '#c98a1e'], tail: '#472a1c', line: '#24130c',
  },
  chinoca: {
    base: '#f4ece2', dark: '#cfc0b4', light: '#ffffff', muzzle: '#ffffff', chest: '#ffffff',
    ear: '#eeb0a6', nose: '#dd8379', rim: '#ffffff', iris: ['#c6e08c', '#6d9a5a'], tail: '#e58f3f', line: '#7a5c50',
    patch: '#e58f3f', patchDark: '#c97328',
  },
};

const eye = (side, c, sleepy) => {
  const x = side * 23;
  const id = uid('iris');
  const clip = uid('ec');
  return G(
    `<defs>${rad(id, [[0, c.iris[0]], [1, c.iris[1]]], 'cy=".65"')}<clipPath id="${clip}"><ellipse cx="${x}" cy="-1" rx="14" ry="14.5"/></clipPath></defs>` +
      G(
        E(x, -1, 14.5, 15, '#170c0a') +
          E(x, -1, 12.6, 13.2, `url(#${id})`) +
          G(
            G(
              E(x, 0, sleepy ? 4.6 : 9.2, sleepy ? 10.5 : 10.6, '#120a0c') + E(x - 3.4, -5, 3.6, 4.2, '#fff') + E(x + 3.6, 4.4, 1.7, 1.9, '#fff', 'opacity=".85"'),
              'class="pupil"',
            ) +
              P(`M${x - 17},-20H${x + 17}V${side < 0 ? 1 : -8}L${x - 17},${side < 0 ? -8 : 1}Z`, side < 0 && c.patch ? c.patch : c.base, 'class="lid-angry"') +
              S(`M${x - 16},${side < 0 ? -8 : 1}L${x + 16},${side < 0 ? 1 : -8}`, '#170c0a', 3, 'class="lid-angry"'),
            `clip-path="url(#${clip})"`,
          ),
        'class="eye-open"',
      ) +
      S(`M${x - 12},0Q${x},11 ${x + 12},0`, mix(c.line, '#000000', 0.2), 3.6, 'class="eye-shut"') +
      S(`M${x - 12},4Q${x},-10 ${x + 12},4`, mix(c.line, '#000000', 0.2), 3.8, 'class="eye-happy"') +
      P(`M${x - 6},15q6,-9 12,0q-1,9 -6,9q-5,0 -6,-9Z`, '#a9d8f2', 'class="tear"'),
  );
};

export const catHead = (id, { sleepy = false } = {}) => {
  const c = COATS[id];
  const g = uid('hd');
  const clip = uid('hc');
  const skull = 'M0,-42C32,-44 55,-24 57,4C62,10 66,14 67,20C60,20 58,22 55,24C46,40 24,45 0,45C-24,45 -46,40 -55,24C-58,22 -60,20 -67,20C-66,14 -62,10 -57,4C-55,-24 -32,-44 0,-42Z';
  const ear = (s) =>
    G(
      P(`M${s * 50},-12C${s * 53},-38 ${s * 53},-58 ${s * 47},-69C${s * 34},-64 ${s * 18},-50 ${s * 8},-36Z`, c.patch && s < 0 ? c.patch : c.base) +
        P(`M${s * 44},-24C${s * 46},-40 ${s * 46},-50 ${s * 43},-58C${s * 34},-52 ${s * 26},-44 ${s * 20},-36Z`, c.ear) +
        S(`M${s * 36},-30l${s * 3},-16M${s * 30},-32l${s * 5},-12`, c.light, 2.4, 'opacity=".8"'),
      `class="ear ${s < 0 ? 'ear-l' : 'ear-r'}"`,
    );
  return G(
    `<defs>${lin(g, [[0, mix(c.base, c.light, 0.45)], [0.6, c.base], [1, mix(c.base, c.dark, 0.7)]])}<clipPath id="${clip}"><path d="${skull}"/></clipPath></defs>` +
      ear(-1) + ear(1) +
      P(skull, `url(#${g})`) +
      G(
        (c.patch
          ? P('M-80,-60H-6C-2,-34 -10,-22 -8,-6C-14,14 -34,18 -48,12L-80,20Z', c.patch) +
            P('M20,-60H70V-12C52,-14 40,-22 30,-34Z', c.patchDark) +
            S('M-44,-30l8,8M-34,-38l5,10M44,-34l-5,8', c.patchDark, 4, 'opacity=".55"')
          : P('M-9,-46L0,-14L9,-46Z', c.dark, 'opacity=".45"') +
            S('M-24,-44l5,15M24,-44l-5,15M-56,8l14,3M56,8l-14,3', c.dark, 5, 'opacity=".5"')) +
          E(-12, 23, 19, 14, c.muzzle) + E(12, 23, 19, 14, c.muzzle) + E(0, 34, 14, 9, c.muzzle),
        `clip-path="url(#${clip})"`,
      ) +
      S('M-55,-4C-52,-26 -32,-42 -2,-41', c.rim, 2.6, 'opacity=".65"') +
      eye(-1, c, sleepy) + eye(1, c, sleepy) +
      E(-40, 19, 9, 5, '#ec8f8f', 'class="blush"') + E(40, 19, 9, 5, '#ec8f8f', 'class="blush"') +
      P('M-6.5,12Q0,9 6.5,12Q5,19 0,20Q-5,19 -6.5,12Z', c.nose) +
      G(S('M0,20V24M0,24Q-4,31 -12,28M0,24Q4,31 12,28', c.line, 2.4), 'class="mouth-shut"') +
      G(P('M-10,26Q0,23 10,26Q9,41 0,42Q-9,41 -10,26Z', '#5e1d25') + E(0, 38, 5.5, 4, '#e98a90') + P('M-7,26l2.5,5l2.5,-5M2,26l2.5,5l2.5,-5', '#fff'), 'class="mouth-open"') +
      S('M-34,20L-78,12M-34,25L-78,27M34,20L78,12M34,25L78,27', c.patch ? '#b9a79c' : '#c9a98f', 1.5, 'opacity=".75"'),
    'class="head"',
  );
};

const shadow = (rx) => E(0, 1, rx, 7, '#07050f', 'opacity=".38"');

const poses = {
  sit: (id, o) => {
    const c = COATS[id];
    const b = uid('bd');
    const clip = uid('bc');
    const body = 'M-24,-112C-50,-88 -63,-44 -54,-10C-48,4 48,4 54,-10C63,-44 50,-88 24,-112Z';
    return [
      '-110 -212 220 224',
      shadow(74) +
        G(S('M42,-14C96,-6 104,-62 74,-88', c.tail, 20) + S('M80,-66C82,-76 79,-83 74,-88', c.patch ? c.patchDark : c.dark, 20) + S('M50,-20C88,-18 94,-56 72,-80', c.rim, 2.4, 'opacity=".35"'), 'class="tail" style="transform-origin:42px -14px"') +
        `<defs>${lin(b, [[0, c.light], [0.35, c.base], [1, mix(c.base, c.dark, 0.75)]])}<clipPath id="${clip}"><path d="${body}"/></clipPath></defs>` +
        G(
          P(body, `url(#${b})`) +
            G(
              (c.patch ? P('M18,-120C60,-110 74,-50 60,-34C38,-28 34,-60 22,-74C12,-88 10,-104 18,-120Z', c.patch) + P('M-66,-44C-46,-52 -34,-32 -40,-14C-46,0 -70,-4 -66,-44Z', c.patch) : '') +
                E(-40, -20, 24, 28, c.dark, 'opacity=".32"') + E(40, -20, 24, 28, c.dark, 'opacity=".32"') +
                P('M-24,-108Q-28,-70 -16,-50L-9,-60L-3,-44L4,-58L10,-46L17,-56Q28,-74 24,-108Z', c.chest),
              `clip-path="url(#${clip})"`,
            ),
          'class="breath"',
        ) +
        P('M-27,-62Q-30,-20 -27,-6H-3Q-1,-30 -4,-60Z', mix(c.base, c.light, 0.25)) + P('M27,-62Q30,-20 27,-6H3Q1,-30 4,-60Z', mix(c.base, c.light, 0.12)) +
        E(-15, -6, 15, 9, c.light) + E(15, -6, 15, 9, c.light) +
        S('M-19,-8v6M-12,-8v6M12,-8v6M19,-8v6', c.line, 1.8, 'opacity=".6"') +
        S('M0,-52V-4', c.dark, 2, 'opacity=".6"') +
        G(catHead(id, o), 'transform="translate(0 -134)"'),
    ];
  },
  walk: (id, o) => {
    const c = COATS[id];
    const b = uid('bw');
    const clip = uid('wc');
    const leg = (x, far, cls) =>
      G(P(`M${x - 13},-64C${x - 12},-34 ${x - 9},-22 ${x - 9},-7Q${x - 9},1 ${x + 2},1H${x + 9}Q${x + 13},-2 ${x + 8},-9C${x + 9},-26 ${x + 13},-40 ${x + 14},-64Z`, far ? c.dark : mix(c.base, c.light, 0.15)), `class="leg ${cls}" style="transform-origin:${x}px -58px"`);
    const body = 'M-82,-70C-86,-106 -42,-108 0,-103C40,-108 78,-104 82,-74C84,-44 50,-38 0,-42C-50,-36 -80,-42 -82,-70Z';
    return [
      '-140 -190 300 200',
      shadow(92) +
        leg(-46, true, 'leg-b') + leg(50, true, 'leg-a') +
        G(S('M-74,-82C-112,-86 -112,-124 -98,-150', c.tail, 17) + S('M-104,-132C-103,-139 -101,-145 -98,-150', c.patch ? c.patchDark : c.dark, 17), 'class="tail" style="transform-origin:-74px -82px"') +
        `<defs>${lin(b, [[0, c.light], [0.4, c.base], [1, mix(c.base, c.dark, 0.8)]])}<clipPath id="${clip}"><path d="${body}"/></clipPath></defs>` +
        P(body, `url(#${b})`) +
        (c.patch ? G(P('M-90,-110H-30C-22,-88 -40,-70 -62,-64L-90,-60Z', c.patch) + P('M4,-110H52C50,-86 30,-76 14,-84Z', c.patch), `clip-path="url(#${clip})"`) : '') +
        leg(-62, false, 'leg-a') + leg(62, false, 'leg-b') +
        G(catHead(id, o), 'transform="translate(90 -106) scale(.86)"'),
    ];
  },
  sleep: (id, o) => {
    const c = COATS[id];
    const b = uid('bs');
    const clip = uid('sc');
    const body = 'M-92,-2C-108,-52 -52,-92 12,-86C76,-84 110,-42 96,-2C60,6 -60,6 -92,-2Z';
    return [
      '-130 -124 260 136',
      shadow(104) +
        `<defs>${lin(b, [[0, c.light], [0.4, c.base], [1, mix(c.base, c.dark, 0.8)]])}<clipPath id="${clip}"><path d="${body}"/></clipPath></defs>` +
        G(
          P(body, `url(#${b})`) +
            (c.patch ? G(P('M20,-96C70,-96 120,-60 104,-28C70,-24 40,-44 20,-96Z', c.patch) + P('M-30,-90C-10,-96 0,-72 -14,-62C-34,-58 -40,-76 -30,-90Z', c.patch), `clip-path="url(#${clip})"`) : S('M30,-80q14,14 16,34M54,-72q12,14 13,32', c.dark, 5, 'opacity=".35"')),
          'class="breath"',
        ) +
        G(catHead(id, o), 'transform="translate(-54 -42) scale(.86) rotate(-6)"') +
        S('M92,-14C62,10 6,6 -26,-6', c.tail, 19) + S('M-8,0C-15,-2 -21,-4 -26,-6', c.patch ? c.patchDark : c.dark, 19) +
        S('M84,-16C58,0 14,0 -14,-8', c.rim, 2, 'opacity=".4"'),
    ];
  },
  belly: (id, o) => {
    const c = COATS[id];
    const b = uid('bb');
    const paw = (x, y, a, k) =>
      G(G(P('M-11,0C-12,-22 -10,-34 -9,-42Q0,-54 10,-42C12,-30 12,-16 11,0Z', mix(c.base, c.light, 0.2)) + E(0, -42, 12, 10, c.light) + E(0, -40, 5, 4, c.ear) + E(-6, -47, 2.4, 2.4, c.ear) + E(0, -49, 2.4, 2.4, c.ear) + E(6, -47, 2.4, 2.4, c.ear), `class="knead ${k}"`), `transform="translate(${x} ${y}) rotate(${a})"`);
    return [
      '-150 -140 310 152',
      shadow(120) +
        G(S('M92,-24C140,-12 152,-44 138,-72', c.tail, 19), 'class="tail" style="transform-origin:92px -24px"') +
        `<defs>${lin(b, [[0, c.light], [0.5, c.base], [1, c.dark]])}</defs>` +
        P('M-60,-6C-76,-60 -30,-82 24,-80C82,-80 116,-50 108,-10C80,6 -30,6 -60,-6Z', `url(#${b})`) +
        P('M-34,-20C-40,-58 -4,-70 30,-68C72,-68 94,-46 86,-22C60,-10 -10,-8 -34,-20Z', c.chest, 'opacity=".9"') +
        (c.patch ? P('M70,-72C104,-66 116,-34 108,-10C90,-6 78,-30 70,-72Z', c.patch) : '') +
        paw(76, -48, 24, 'k1') + paw(48, -56, 8, 'k2') + paw(0, -58, -4, 'k1') + paw(-22, -50, -20, 'k2') +
        G(catHead(id, o), 'transform="translate(-78 -56) rotate(-20) scale(.94)"'),
    ];
  },
};

export const POSES = Object.keys(poses);

/** SVG de uma pose. O viewBox tem a origem (0,0) no chão, embaixo da gata. */
export const catPose = (id, pose, opts) => {
  const [vb, body] = poses[pose](id, opts);
  const [, , w, h] = vb.split(' ').map(Number);
  return { html: svg(w, h, body, { vb, cls: `cat-svg cat-${pose}` }), vb: vb.split(' ').map(Number) };
};

export const catPortrait = (id, opts) => svg(170, 170, G(catHead(id, opts), 'transform="translate(85 98)"'), { vb: '0 0 170 170', cls: 'cat-svg' });

/** Pata para golpear a interface. */
export const catPaw = (id) => {
  const c = COATS[id];
  const g = uid('pw');
  return svg(
    150, 420,
    `<defs>${lin(g, [[0, c.dark], [0.3, c.base], [0.7, c.light], [1, c.dark]], [0, 0, 1, 0])}</defs>` +
      P('M35,420C28,300 38,200 30,110C24,40 126,40 120,110C112,200 122,300 115,420Z', `url(#${g})`) +
      (c.patch ? P('M33,300C70,290 90,330 116,310L115,420H35Z', c.patch) : '') +
      E(75, 88, 52, 48, c.light) + E(75, 100, 21, 17, c.ear) + E(41, 74, 10, 12, c.ear) + E(64, 58, 10, 12, c.ear) + E(88, 58, 10, 12, c.ear) + E(110, 74, 10, 12, c.ear) +
      ['M34,58q-6,-16 2,-24q6,10 6,22Z', 'M59,42q-4,-18 4,-26q5,12 5,24Z', 'M84,40q-2,-18 6,-24q4,12 2,25Z', 'M106,54q2,-16 10,-20q2,12 -3,24Z'].map((d) => P(d, '#fbf3e2')).join(''),
  );
};
