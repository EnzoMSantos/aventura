/** Capítulos carregados sob demanda (cada um vira um arquivo separado no build). */
export const CHAPTERS = [
  { numero: 'Capítulo I', nome: 'O Convite', load: () => import('../chapters/convite/index.js') },
  { numero: 'Capítulo II', nome: 'A Floresta', load: () => import('../chapters/floresta/index.js') },
  { numero: 'Capítulo III', nome: 'A Taverna', load: () => import('../chapters/taverna/index.js') },
  { numero: 'Capítulo IV', nome: 'A Biblioteca Esquecida', load: () => import('../chapters/biblioteca/index.js') },
  { numero: 'Capítulo V', nome: 'A Mansão Assombrada', load: () => import('../chapters/mansao/index.js') },
  { numero: 'Capítulo VI', nome: 'O Tesouro', load: () => import('../chapters/tesouro/index.js') },
];
