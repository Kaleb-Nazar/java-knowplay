// "Día solo app": ruta guiada para los días sin videos ni cursos. Bloques de 5-15 minutos.

import { esc, toast } from '../ui.js';
import { ctx, act, today, week, state as getS } from '../ctx.js';
import { go } from '../router.js';
import { buildRoute, ensureRoute, extendRoute, claimRoute, INTENSITY } from '../engine.js';
import { notify } from '../feedback.js';
import { mutate } from '../store.js';

export function dayView(main) {
  main.className = '';

  const draw = () => {
    act((s, t) => ensureRoute(s, ctx.catalog, t, week()));
    const s = getS();
    const t = today();
    const route = buildRoute(ctx.catalog, s, t);

    main.innerHTML = `
      <h1 class="page-title">🗺️ Día solo app</h1>
      <p class="sub">Para los días en que no puedes ver videos ni cursos. Sigue los bloques en orden: aprendes, practicas y repasas, todo desde aquí.</p>

      <div class="card stack">
        <div class="row between"><b>Intensidad</b><span class="sub small">~${route.minutes} min en total</span></div>
        <div class="grid3">
          ${Object.entries(INTENSITY)
            .map(([k, v]) => `<button class="btn sm ${s.settings.routeIntensity === k ? 'primary' : ''}" data-act="intensity" data-k="${k}">${esc(v.label.split(' ')[0])}</button>`)
            .join('')}
        </div>
        <span class="sub small">${esc(INTENSITY[s.settings.routeIntensity]?.label || '')}. El cambio aplica a los bloques de práctica; las lecciones de hoy ya están elegidas.</span>
      </div>

      ${route.blocks
        .map((b, i) => {
          const firstPending = route.blocks.findIndex((x) => !x.done) === i;
          return `<button class="card block ${b.done ? 'done' : ''} ${firstPending ? 'next' : ''}" data-act="block" data-id="${b.id}">
            <span class="state">${b.done ? '✓' : b.emoji}</span>
            <span class="t"><b>${esc(b.title)}</b><span>${esc(b.detail)} · ~${b.minutes} min</span></span>
          </button>`;
        })
        .join('')}
      ${!route.blocks.length ? '<div class="card center sub">Aún no hay bloques. Empieza con una lección desde Aprender.</div>' : ''}

      ${route.allDone && !route.claimed ? `<button class="btn primary" data-act="claim">🎁 Reclamar recompensa de la ruta</button>` : ''}
      ${route.claimed ? '<div class="card good center"><b>✅ Ruta del día completada</b><p class="sub">¿Con ganas de más? Puedes seguir adelantando.</p></div>' : ''}
      ${route.blocks.length ? `<button class="btn" data-act="more">➕ Seguir adelantando (otra lección)</button>` : ''}`;
  };

  draw();
  main.onclick = (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const a = el.dataset.act;
    if (a === 'intensity') {
      mutate((s) => {
        s.settings.routeIntensity = el.dataset.k;
      });
      draw();
    }
    if (a === 'block') {
      const route = buildRoute(ctx.catalog, getS(), today());
      const b = route.blocks.find((x) => x.id === el.dataset.id);
      if (!b) return;
      if (b.kind === 'learn') {
        const pending = b.lessons.find((id) => !getS().lessons[id]?.done);
        if (!pending) return toast('✅ Ya terminaste las lecciones de hoy', 'good');
        go(`/lesson/${pending}?r=learn`);
      } else {
        go(`/play/${b.kind}?r=${b.id}`);
      }
    }
    if (a === 'claim') {
      const res = act((s, t) => claimRoute(s, t));
      if (res) {
        toast(`🎁 <b>¡Ruta completa!</b> +${res.xp} XP · +${res.coins} 🪙${res.chest ? ` · cofre +${res.chest.coins} 🪙` : ''}`, 'good', 4500);
        notify(res);
      }
      draw();
    }
    if (a === 'more') {
      const n = act((s, t) => extendRoute(s, ctx.catalog, t, week(), 1));
      if (!n) toast('No hay más lecciones disponibles por ahora', 'bad');
      draw();
    }
  };
  return () => (main.onclick = null);
}
