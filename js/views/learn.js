// Mapa del plan (módulos) y detalle de cada módulo con sus lecciones y su jefe.

import { esc } from '../ui.js';
import { ctx, week, state as getS } from '../ctx.js';
import { go } from '../router.js';
import { moduleProgress, getModule, lessonStatus, nextLesson } from '../catalog.js';
import { bossUnlocked } from '../engine.js';
import { TOTAL_WEEKS } from '../plan.js';

const weeksLabel = (m) => (m.extra ? 'Extra' : m.weeks.length > 1 ? `Semanas ${m.weeks[0]}-${m.weeks[m.weeks.length - 1]}` : `Semana ${m.weeks[0]}`);

export function learnView(main) {
  main.className = '';
  const s = getS();
  const wk = week();
  const planned = ctx.catalog.modules.filter((m) => !m.extra);
  const extras = ctx.catalog.modules.filter((m) => m.extra);

  const card = (m) => {
    const p = moduleProgress(ctx.catalog, s, m);
    const current = m.weeks?.includes(wk);
    return `<button class="card module ${m.available ? '' : 'locked'} ${current ? 'current' : ''}" data-id="${m.id}" style="width:100%;text-align:left;cursor:pointer">
      <span class="emoji">${esc(m.emoji)}</span>
      <span class="meta">
        <span style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:2px">
          <span class="tag ${current ? 'now' : ''}">${weeksLabel(m)}</span>
          ${current ? '<span class="tag now">AHORA</span>' : ''}
          ${!m.available ? '<span class="tag">Próximamente</span>' : p.pct === 100 ? '<span class="tag ok">Completo</span>' : ''}
        </span>
        <b>${esc(m.title)}</b>
        <span>${esc(m.summary)}</span>
        ${m.available ? `<div class="progress ${p.pct === 100 ? 'good' : ''}" style="margin-top:8px"><i style="width:${p.pct}%"></i></div><span class="small">${p.done}/${p.total} lecciones</span>` : `<span class="small">${m.lessons.length} lecciones planeadas</span>`}
      </span></button>`;
  };

  main.innerHTML = `
    <h1 class="page-title">Tu plan de ${TOTAL_WEEKS} semanas</h1>
    <p class="sub">Todo está abierto: puedes adelantar cuando quieras. Lo que aún dice "Próximamente" llega con una actualización.</p>
    ${planned.map(card).join('')}
    <div class="section-title">Extras para cuando quieras adelantar</div>
    ${extras.map(card).join('')}`;

  main.onclick = (e) => {
    const el = e.target.closest('[data-id]');
    if (el) go(`/module/${el.dataset.id}`);
  };
  return () => (main.onclick = null);
}

export function moduleView(main, { id }) {
  main.className = '';
  const s = getS();
  const m = getModule(ctx.catalog, id);
  if (!m) return go('/learn');
  const p = moduleProgress(ctx.catalog, s, m);
  const nxt = nextLesson(ctx.catalog, s, week());
  const boss = bossUnlocked(ctx.catalog, s, id);
  const bossRec = s.bosses[id];

  main.innerHTML = `
    <div class="row"><button class="iconbtn" data-act="back" aria-label="Volver">←</button><span class="tag">${weeksLabel(m)}</span></div>
    <div class="card stack">
      <div class="row"><span class="big-emoji">${esc(m.emoji)}</span><h1 class="page-title" style="font-size:21px">${esc(m.title)}</h1></div>
      <p class="sub">${esc(m.summary)}</p>
      ${m.available ? `<div class="progress ${p.pct === 100 ? 'good' : ''}"><i style="width:${p.pct}%"></i></div><span class="sub small">${p.done} de ${p.total} lecciones completas</span>` : '<span class="tag">Próximamente: llega con una actualización</span>'}
    </div>
    <div class="section-title">Lecciones</div>
    ${m.lessons
      .map((l, i) => {
        const st = lessonStatus(s, l);
        const isNext = nxt?.lesson.id === l.id;
        const icon = st === 'done' ? '✓' : st === 'soon' ? '·' : isNext ? '▶' : i + 1;
        return `<button class="card lesson-row ${st === 'done' ? 'done' : ''} ${isNext ? 'next' : ''}" data-lesson="${l.id}" ${st === 'soon' ? 'style="opacity:.55"' : ''}>
          <span class="state">${icon}</span>
          <span class="t"><b>${esc(l.title)}</b><span>${st === 'soon' ? 'Próximamente' : `~${l.minutes || 4} min · ${l.cards.length} tarjetas · ${l.exercises.length} ejercicios${st === 'started' ? ' · en curso' : ''}`}</span></span>
        </button>`;
      })
      .join('')}
    ${m.available
      ? `<div class="section-title">Jefe del módulo</div>
         <div class="card stack ${boss.unlocked ? 'glow' : ''}">
           <div class="row"><span class="big-emoji">${boss.unlocked ? '👹' : '🔒'}</span><div><b>${bossRec?.passed ? 'Jefe derrotado ✅' : 'Jefe del módulo'}</b><br>
           <span class="sub">${boss.unlocked ? `10 preguntas mezcladas, 3 vidas. Mejor marca: ${bossRec?.best ?? 0}%` : `Completa ${boss.need} lecciones (llevas ${boss.done}) para desbloquearlo`}</span></div></div>
           <button class="btn ${boss.unlocked ? 'primary' : ''}" data-act="boss" ${boss.unlocked ? '' : 'disabled'}>${bossRec?.passed ? 'Reintentar' : 'Enfrentar al jefe'}</button>
         </div>`
      : ''}`;

  main.onclick = (e) => {
    const el = e.target.closest('[data-act],[data-lesson]');
    if (!el) return;
    if (el.dataset.lesson) go(`/lesson/${el.dataset.lesson}`);
    else if (el.dataset.act === 'back') go('/learn');
    else if (el.dataset.act === 'boss') go(`/play/boss/${id}`);
  };
  return () => (main.onclick = null);
}
