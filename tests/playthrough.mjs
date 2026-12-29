/**
 * Joga a aventura inteira no WebKit (motor do Safari) com perfil de iPhone, sobre o build de produção.
 * Os capítulos rodam em paralelo, cada um a partir de um progresso salvo.
 *   npm test                      todos
 *   node tests/playthrough.mjs 2  só o capítulo de índice 2 (usa a pasta dist)
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { webkit } from 'playwright-core';

const BASE = '/repositorio-de-teste/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  if (!path.startsWith(BASE)) return res.writeHead(404).end();
  try {
    const file = path.slice(BASE.length) || 'index.html';
    const body = await readFile(join('dist', file));
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const origin = `http://localhost:${server.address().port}`;
const KEY = 'curious-little-adventure:v1';

const F = { 'f.intro': 1, 'f.amiga': 1, 'f.cog0': 1, 'f.cog1': 1, 'f.cog2': 1 };
const save = (chapter, flags = {}) => ({ chapter, reached: chapter, flags: { ...F, ...flags }, secrets: [], seen: [], mood: 1, finished: false, sound: true });

const browser = await webkit.launch();

async function player(name, saved, viewport = { width: 390, height: 664 }) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  const problems = [];
  page.on('pageerror', (e) => problems.push(`exceção: ${e.message}`));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(`console: ${m.text()}`));
  page.on('request', (r) => !r.url().startsWith(origin) && !/^(blob|data):/.test(r.url()) && problems.push(`pedido externo: ${r.url()}`));
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()}: ${r.url()}`));
  if (saved) await page.addInitScript(([k, v]) => { if (!sessionStorage.semeado) { localStorage.setItem(k, v); sessionStorage.semeado = 1; } }, [KEY, JSON.stringify(saved)]);
  await page.goto(origin + BASE);
  const p = {
    page, problems, name,
    data: () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY),
    shot: (s) => page.screenshot({ path: `tests/shots/t-${name}-${s}.png` }),
    /** Avança tudo que estiver na tela até a visitante recuperar o controle. */
    async settle({ choice = 0, until, limit = 45 } = {}) {
      const end = Date.now() + limit * 1000;
      let calm = 0;
      while (Date.now() < end) {
        if (until && (await until())) return;
        const st = await page.evaluate(() => {
          const q = (s) => document.querySelector(s);
          const ready = (s) => q(s) && getComputedStyle(q(s)).opacity > 0.6;
          if (q('.petting')) return 'pet';
          if (q('.reader-next')) return 'reader';
          if (q('.reward')) return 'reward';
          if (ready('.finale')) return 'finale';
          if (q('.btn-choice') && q('#dialogue.open')) return 'choice';
          if (q('#dialogue.open')) return 'talk';
          return q('#app.locked, #app.busy, #app.moving') ? 'wait' : 'idle';
        });
        if (st !== 'idle') calm = 0;
        if (st === 'idle' && ++calm > 3) return;
        if (st === 'finale') return 'finale';
        if (st === 'pet') await p.rub();
        else if (st === 'reader') { if (!p.read) await p.shot('livro'); p.read = 1; await page.locator('.reader-next').tap().catch(() => {}); await page.waitForTimeout(500); }
        else if (st === 'reward') { await page.waitForTimeout(1700); await p.shot('cartao'); await page.locator('.reward [data-close]').tap(); await page.waitForTimeout(500); }
        else if (st === 'choice') await page.locator('.btn-choice').nth(choice).tap({ timeout: 2000 }).catch(() => {});
        else if (st === 'talk') await page.evaluate(() => document.querySelector('.dlg-box').click());
        await page.waitForTimeout(st === 'talk' ? 60 : 120);
      }
      await p.shot('preso');
      throw new Error(`${name}: ficou preso (veja t-${name}-preso.png)`);
    },
    async rub() {
      const b = await page.locator('.pet-cat').boundingBox();
      if (!b) return;
      if (!p.petted) await p.shot('carinho');
      p.petted = 1;
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x - 60, y);
      await page.mouse.down();
      for (let i = 0; i < 40; i++) await page.mouse.move(x + (i % 2 ? 60 : -60), y + (i % 5) * 4);
      await page.mouse.up();
    },
    /** Arrasta o cenário até o objeto aparecer e então toca nele de verdade. */
    async tap(id, opts) {
      const hit = page.locator(`.actor[data-id="${id}"] .hit`);
      for (let i = 0; i < 26; i++) {
        const spot = await hit.evaluate((h) => {
          const r = h.getBoundingClientRect();
          for (const [fx, fy] of [[0.5, 0.5], [0.3, 0.3], [0.7, 0.3], [0.5, 0.15], [0.3, 0.75], [0.7, 0.75]]) {
            const [x, y] = [r.left + r.width * fx, r.top + r.height * fy];
            if (x > 14 && x < innerWidth - 14 && y > 80 && document.elementFromPoint(x, y) === h) return { x, y };
          }
          return { off: r.left + r.width / 2 - innerWidth / 2 };
        });
        if (spot.x) {
          await page.touchscreen.tap(spot.x, spot.y);
          await page.waitForTimeout(150);
          return p.settle(opts);
        }
        const w = viewport.width;
        const dx = Math.max(-w * 0.55, Math.min(w * 0.55, -spot.off || 90));
        await page.mouse.move(w / 2 - dx / 2, viewport.height - 14);
        await page.mouse.down();
        await page.mouse.move(w / 2 + dx / 2, viewport.height - 14, { steps: 5 });
        await page.waitForTimeout(90);
        await page.mouse.up();
        await page.waitForTimeout(130);
      }
      await p.shot('sem-alcance');
      throw new Error(`${name}: não consegui tocar em "${id}"`);
    },
    async begin() {
      const b = page.locator('.cover .btn').first();
      await b.waitFor({ timeout: 9000 });
      await page.locator('.cover').dispatchEvent('pointerdown');
      await page.waitForTimeout(1500);
      await b.tap();
    },
    reach: (n, limit) => p.settle({ limit, until: async () => (await p.data())?.chapter === n && !(await page.locator('#app.moving').count()) }),
    has: async (...ids) => { const d = await p.data(); for (const id of ids) check(d.secrets.includes(id), `${name}: segredo "${id}" não registrado`); },
    end: () => { check(!problems.length, `${name}: ${problems.join(' | ')}`); return ctx.close(); },
  };
  return p;
}
const check = (ok, msg) => { if (!ok) throw new Error(msg); };

const TESTS = [
  async function convite() {
    const p = await player('1-convite');
    await p.page.locator('.cover-buttons .btn').first().waitFor();
    await p.page.locator('.cover').dispatchEvent('pointerdown');
    await p.page.waitForTimeout(1600);
    await p.shot('capa');
    await p.page.locator('.cover-sound').tap();
    const audio = await p.page.evaluate(() => Boolean(window.AudioContext || window.webkitAudioContext));
    if (audio) check((await p.data())?.sound === true, 'som não foi salvo');
    const nao = p.page.locator('.cover-buttons .btn-quiet');
    for (let i = 0; i < 3; i++) { await nao.tap(); await p.page.waitForTimeout(150); }
    await p.reach(1);
    await p.settle();
    check((await p.data()).flags['f.intro'], 'introdução da floresta não rodou');
    await p.end();
  },
  async function floresta() {
    const p = await player('2-floresta', { ...save(1), flags: {} });
    await p.begin();
    await p.reach(1);
    await p.settle();
    await p.tap('arvore');
    await p.tap('arbusto');
    await p.tap('taverna', { choice: 1 }); // caminha e encontra a gata; ignora na primeira pergunta
    if (!(await p.data()).flags['f.amiga']) await p.tap('taverna', { choice: 1 });
    check((await p.data()).flags['f.amiga'], 'encontro com a gata não aconteceu');
    await p.shot('amiga');
    for (let i = 0; i < 3; i++) await p.tap('coruja');
    await p.tap('pegadas');
    await p.tap('antissocial');
    await p.has('coruja', 'pegadas');
    for (const i of [1, 2, 3]) await p.tap(`cogumelo${i}`);
    await p.shot('trilha');
    await p.tap('placa');
    await p.tap('taverna', { until: async () => (await p.data()).chapter === 2 });
    await p.reach(2);
    await p.end();
  },
  async function taverna() {
    const p = await player('3-taverna', save(2));
    await p.begin();
    await p.reach(2);
    await p.settle();
    await p.tap('saida');
    check((await p.data()).chapter === 2, 'a saída abriu cedo demais');
    await p.tap('osvaldo');
    for (const f of ['pao', 'torta', 'ensopado', 'uvas']) await p.tap(f);
    await p.shot('mesa-limpa');
    for (let i = 0; i < 3; i++) await p.tap('vo');
    await p.tap('bebida');
    await p.tap('caldeirao');
    await p.tap('barril');
    for (let i = 0; i < 2; i++) await p.tap('antissocial');
    await p.has('balinha', 'queijo');
    await p.tap('mapa');
    await p.tap('saida', { until: async () => (await p.data()).chapter === 3 });
    await p.reach(3);
    await p.end();
  },
  async function biblioteca() {
    const p = await player('4-biblioteca', save(3));
    await p.begin();
    await p.reach(3);
    await p.settle();
    await p.tap('catalogo');
    for (const id of ['vo', 'globo', 'volume', 'telescopio', 'grito']) await p.tap(id);
    await p.has('marcador', 'telescopio', 'grito');
    await p.tap('antissocial');
    await p.tap('escada');
    await p.tap('antissocial');
    check((await p.data()).flags['b.patada'], 'a patada não aconteceu');
    await p.tap('carente');
    check((await p.data()).flags['b.caiu'], 'o livro não caiu');
    await p.tap('livro');
    await p.shot('passagem');
    await p.tap('passagem', { until: async () => (await p.data()).chapter === 4 });
    await p.reach(4);
    await p.end();
  },
  async function mansao() {
    const p = await player('5-mansao', save(4));
    await p.begin();
    await p.reach(4);
    await p.settle();
    await p.tap('quadro-gata');
    await p.tap('quadro-campo');
    for (let i = 0; i < 3; i++) await p.tap('barao');
    await p.tap('relogio');
    check((await p.data()).flags['m.fantasma'], 'o fantasma não apareceu');
    await p.tap('relogio');
    await p.shot('relogio');
    await p.tap('presente');
    await p.has('quadro', 'presente');
    await p.tap('quadro-navio');
    await p.shot('lareira');
    const { flags } = await p.data();
    check(flags['m.vaso'] && flags['m.sombra'], 'faltou algum acontecimento da mansão');
    await p.tap('lareira', { until: async () => (await p.data()).chapter === 5 });
    await p.reach(5);
    await p.end();
  },
  async function tesouro() {
    const p = await player('6-tesouro', save(5));
    await p.begin();
    await p.reach(5);
    await p.settle();
    await p.shot('sala');
    await p.tap('antissocial');
    await p.tap('bau');
    await p.tap('bau');
    let shots = 0;
    const watch = setInterval(async () => { if (shots < 1 && (await p.page.locator('.prize').count().catch(() => 0))) { shots++; await p.shot('premio').catch(() => {}); } }, 250);
    const r = await p.tap('bau', { limit: 60 });
    clearInterval(watch);
    check(r === 'finale', 'a cena final não apareceu');
    await p.page.waitForTimeout(2600);
    await p.shot('final');
    await p.page.locator('[data-a=ficar]').tap();
    await p.page.waitForTimeout(700);
    await p.settle();
    await p.tap('moeda');
    await p.tap('gervasio');
    await p.has('moeda');
    check((await p.data()).finished, 'conclusão não foi salva');
    await p.end();
  },
  async function sistemas() {
    // Progresso após recarregar, diário, dica, revisita, reinício, rotação e save corrompido.
    const p = await player('7-sistemas', save(2, { 't.intro': 1, 't.pao': 1 }));
    await p.begin();
    await p.reach(2);
    await p.settle();
    check(!(await p.page.locator('.actor[data-id=pao]').count()), 'comida voltou depois de recarregar');
    await p.page.locator('[data-ui=hint]').tap();
    await p.page.waitForTimeout(200);
    check(await p.page.locator('#dialogue.open').count(), 'a dica não abriu');
    await p.settle();
    await p.page.locator('[data-ui=sound]').tap();
    await p.page.setViewportSize({ width: 844, height: 340 });
    await p.page.waitForTimeout(400);
    await p.page.locator('[data-ui=hint]').tap();
    await p.page.waitForTimeout(500);
    await p.shot('deitado');
    await p.settle();
    await p.page.setViewportSize({ width: 320, height: 520 });
    await p.page.waitForTimeout(400);
    await p.page.locator('[data-ui=journal]').tap();
    await p.page.waitForTimeout(600);
    await p.shot('diario-se');
    await p.page.locator('[data-goto="1"]').tap();
    await p.reach(1);
    await p.settle();
    await p.page.locator('[data-ui=journal]').tap();
    await p.page.locator('[data-restart]').tap();
    await p.page.locator('[data-restart]').tap();
    await p.page.waitForTimeout(1200);
    check(!(await p.data())?.reached, 'reinício não apagou o progresso');
    await p.page.evaluate((k) => localStorage.setItem(k, '{"chapter":"x","flags":[],"secrets":7}'), KEY);
    await p.page.reload();
    await p.page.locator('.cover').waitFor({ timeout: 8000 });
    await p.end();
  },
];

const only = process.argv.slice(2).map(Number);
const queue = TESTS.map((t, i) => [i, t]).filter(([i]) => !only.length || only.includes(i));
let failed = 0;
const worker = async () => {
  for (let job; (job = queue.shift()); ) {
    const t0 = Date.now();
    try {
      await job[1]();
      console.log(`ok     ${job[1].name} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    } catch (e) {
      failed++;
      console.log(`FALHOU ${job[1].name} (${((Date.now() - t0) / 1000).toFixed(0)}s): ${e.message.split('\n').slice(0, 3).join(' ')}`);
    }
  }
};
await Promise.all(TESTS.map(worker));
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
