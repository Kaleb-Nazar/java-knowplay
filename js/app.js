// Arranque de la app (versión de la Fase 2: base PWA + almacenamiento).
// Las pantallas y el motor de juego se añaden en las fases siguientes.

import { initStore, getState, isPersisted } from './store.js';
import { registerSW, applyUpdate } from './pwa.js';
import { toast, esc } from './ui.js';

function applyTheme(state) {
  document.documentElement.dataset.theme = state.settings.theme || 'midnight';
}

async function boot() {
  const state = await initStore();
  applyTheme(state);
  registerSW((reg) => {
    toast('Hay una versión nueva. <button class="btn sm primary" id="do-update">Actualizar</button>', 'good', 12000);
    document.getElementById('do-update')?.addEventListener('click', () => applyUpdate(reg));
  });

  const app = document.getElementById('app');
  app.innerHTML = `
    <main class="no-nav">
      <div class="card center stack">
        <div class="big-emoji">☕</div>
        <h1 class="page-title">Java KnowPlay</h1>
        <p class="sub">Base de la app lista. Almacenamiento local: <b>${isPersisted() ? 'persistente' : 'normal'}</b>.
        Racha: ${esc(getState().streak.count)} días.</p>
      </div>
    </main>`;
}

boot();
