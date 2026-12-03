// Pestaña Repasar: repaso espaciado, puntos débiles y modos de práctica.

import { esc } from '../ui.js';
import { ctx, today, state as getS } from '../ctx.js';
import { go } from '../router.js';
import { reviewCounts, candidates } from '../engine.js';
import { summary } from '../srs.js';

export function reviewView(main) {
  main.className = '';
  const s = getS();
  const t = today();
  const counts = reviewCounts(ctx.catalog, s, t);
  const sm = summary(s.items, t);
  const n = (kind) => candidates(ctx.catalog, s, t, kind).length;

  const mode = (kind, emoji, title, desc, count, primary = false) => `
    <button class="card module ${primary && count ? 'glow' : ''}" data-kind="${kind}" style="width:100%;text-align:left;cursor:pointer">
      <span class="emoji">${emoji}</span>
      <span class="meta"><b>${esc(title)}</b><span>${esc(desc)}</span></span>
      <span class="chip ${count && primary ? 'hot' : 'dim'}">${count}</span>
    </button>`;

  main.innerHTML = `
    <h1 class="page-title">Repasar</h1>
    <p class="sub">El cerebro olvida rápido. Repasar justo antes de olvidar es lo que hace que se quede. Cuanto más aciertas algo, más tarda en volver.</p>
    <div class="grid3">
      <div class="card center"><b style="font-size:22px">${counts.due}</b><br><span class="sub small">por repasar</span></div>
      <div class="card center"><b style="font-size:22px">${sm.learning}</b><br><span class="sub small">aprendiendo</span></div>
      <div class="card center"><b style="font-size:22px">${sm.mastered}</b><br><span class="sub small">dominados</span></div>
    </div>
    ${mode('review', '🔁', 'Repaso espaciado', counts.due ? 'Lo que ya toca repasar hoy' : 'Nada pendiente hoy 🎉', counts.due, true)}
    ${mode('weak', '💪', 'Puntos débiles', 'Lo que más se te ha complicado', counts.weak)}
    ${mode('mix', '🎯', 'Práctica mixta', 'Mezcla de todo lo que ya viste', n('mix'))}
    ${mode('bugs', '🐛', 'Cazabichos', 'Encuentra errores y predice salidas de código', n('bugs'))}
    ${mode('interview', '🎤', 'Modo entrevista', 'Preguntas de reclutador con respuesta modelo', n('interview'))}
    <div class="section-title">Consulta rápida</div>
    <div class="grid2">
      <button class="btn" data-go="/library">📚 Glosario</button>
      <button class="btn" data-go="/pc">💻 Retos para la compu</button>
    </div>`;

  main.onclick = (e) => {
    const el = e.target.closest('[data-kind],[data-go]');
    if (!el) return;
    if (el.dataset.kind) go(`/play/${el.dataset.kind}`);
    else go(el.dataset.go);
  };
  return () => (main.onclick = null);
}
