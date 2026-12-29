/**
 * CONFIGURAÇÃO PESSOAL: tudo que você talvez queira trocar está aqui.
 */
export const CONFIG = {
  /** Nome da homenageada (aparece nos diálogos). */
  heroina: 'Duda',

  /**
   * Quem é a carente e quem é a antissocial?
   * Para inverter as personalidades, troque 'chimia' e 'chinoca' de lugar.
   * A pelagem de cada uma NÃO muda: Chimia é marrom-escura; Chinoca é branca com manchas laranjas.
   */
  personalidades: {
    carente: 'chinoca',
    antissocial: 'chimia',
  },

  gatas: {
    chimia: { nome: 'Chimia' },
    chinoca: { nome: 'Chinoca' },
  },

  /** Como a Duda chama o avô. */
  avo: 'Vô',

  premio: {
    nome: 'Um docinho de verdade',
    mensagem: 'Vale um docinho real, físico e comestível, a ser resgatado pessoalmente com o responsável por esta pequena aventura.',
  },
};

const { carente, antissocial } = CONFIG.personalidades;
if (carente === antissocial || !CONFIG.gatas[carente] || !CONFIG.gatas[antissocial]) {
  throw new Error('config.js: "carente" e "antissocial" precisam ser duas gatas diferentes (chimia e chinoca).');
}

const TOKENS = {
  carente: CONFIG.gatas[carente].nome,
  antissocial: CONFIG.gatas[antissocial].nome,
  duda: CONFIG.heroina,
  vo: CONFIG.avo,
};
/** Troca {carente}, {antissocial}, {duda} e {vo} pelos nomes configurados. */
export const fill = (text) => text.replace(/\{(\w+)\}/g, (all, k) => TOKENS[k] ?? all);
