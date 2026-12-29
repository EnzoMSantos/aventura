/** Persistência local. Se o Safari bloquear o localStorage, o jogo segue só em memória. */
const KEY = 'curious-little-adventure:v1';

export const SaveSystem = {
  load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      return data && typeof data === 'object' ? data : null;
    } catch {
      return null;
    }
  },
  save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* modo privado ou armazenamento cheio: seguimos sem salvar */
    }
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* idem */
    }
  },
};
