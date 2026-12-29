import { defineConfig } from 'vite';

// Preenchido pelo workflow com o endereço público (melhora a prévia do link no WhatsApp/iMessage).
const site = process.env.SITE_URL?.replace(/\/?$/, '/');

export default defineConfig({
  // Caminhos relativos: funciona em qualquer nome de repositório do GitHub Pages.
  base: './',
  build: { target: ['es2022', 'safari16'], assetsInlineLimit: 0 },
  plugins: [
    {
      name: 'previa-do-link',
      transformIndexHtml: () =>
        site
          ? [
              { tag: 'meta', attrs: { property: 'og:url', content: site }, injectTo: 'head' },
              { tag: 'meta', attrs: { property: 'og:image', content: `${site}capa.jpg` }, injectTo: 'head' },
              { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
            ]
          : [],
    },
  ],
});
