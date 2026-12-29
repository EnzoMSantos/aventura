import '@fontsource/almendra/latin-400.css';
import '@fontsource/almendra/latin-700.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import './styles/base.css';
import './styles/characters.css';
import './styles/ui.css';
import './styles/scenes.css';
import { Game } from './core/Game.js';

window.__iniciou = true;

// Gestos do Safari que atrapalhariam a exploração.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());

const game = new Game(document.getElementById('app'));
game.start().catch((err) => {
  console.error(err);
  const box = document.getElementById('loading');
  if (!box) return;
  box.innerHTML = '<p>A aventura tropeçou antes de começar.</p><button type="button" class="btn">Tentar de novo</button>';
  box.querySelector('button').addEventListener('click', () => location.reload());
});
if (import.meta.env.DEV) window.__game = game;
