// Inicio: semana del plan, racha, siguiente lección, ruta del día, repaso y misiones.

import { esc, toast } from '../ui.js';
import { ctx, act, today, week, weekStatus, state as getS } from '../ctx.js';
import { go } from '../router.js';
import { nextLesson, moduleForWeek } from '../catalog.js';
import { streakStatus, missionStatus, claimMission, openChest, levelInfo } from '../gamify.js';
import { buildRoute, reviewCounts, ensureRoute } from '../engine.js';
import { TOTAL_WEEKS, estimatedEnd } from '../plan.js';
import { prettyDate } from '../dates.js';
import { backupDue } from '../backup.js';
import { canInstall, isStandalone, promptInstall } from '../pwa.js';
import { notify } from '../feedback.js';

function weekBanner(s) {
  const w = weekStatus();
  const mod = moduleForWeek(ctx.catalog, week());
  if (w.status === 'before') {
    return `<div class="card"><b>🗓️ Tu plan empieza ${w.daysToStart === 1 ? 'mañana' : `en ${w.daysToStart} días`}</b>
      <p class="sub">Mientras tanto puedes adelantar lecciones. Cambia la fecha de inicio en Perfil → Ajustes.</p></div>`;
  }
  if (w.status === 'finished') {
    return `<div class="card good"><b>🎓 ¡Completaste las ${TOTAL_WEEKS} semanas del plan!</b>
      <p class="sub">Sigue repasando para no olvidar y ve los extras.</p></div>`;
  }
  const vac = w.status === 'vacation';
  return `<div class="card ${vac ? 'warn' : ''}">
      <div class="row between"><b>${vac ? '🏖️ Modo vacaciones' : `Semana ${w.week} de ${TOTAL_WEEKS}`}</b><span class="tag now">${vac ? 'racha protegida' : `día ${w.dayInWeek}/7`}</span></div>
      ${mod ? `<p class="sub">${esc(mod.emoji)} ${esc(mod.title)}</p>` : ''}
      <div class="progress" style="margin-top:8px"><i style="width:${Math.round(((w.week - 1) * 7 + w.dayInWeek) / (TOTAL_WEEKS * 7) * 100)}%"></i></div>
      <p class="sub small" style="margin-top:6px">Meta estimada: ${prettyDate(estimatedEnd(s.settings))}</p>
    </div>`;
}

function streakCard(s, t) {
  const st = streakStatus(s, t);
  const goal = s.settings.dailyGoal;
  const todayXp = s.days[t]?.xp || 0;
  const pct = Math.min(100, Math.round((todayXp / goal) * 100));
  const msg = {
    none: 'Gana tu primera meta diaria para encender la racha.',
    done: '¡Hoy ya cuenta para tu racha! 🎉',
    risk: st.freezeNeeded ? `Juega hoy: si no, se gastarán ${st.freezeNeeded} escudo(s) 🛡️.` : 'Juega hoy para mantener tu racha.',
    lost: 'Tu racha se reinició. ¡Hoy empiezas otra!',
  }[st.state];
  return `<div class="card">
    <div class="row between">
      <div class="row"><span class="big-emoji" style="font-size:34px">${st.state === 'done' ? '🔥' : st.state === 'lost' ? '🧊' : '🕯️'}</span>
        <div><b style="font-size:22px">${st.count} día${st.count === 1 ? '' : 's'}</b><br><span class="sub small">Mejor racha: ${s.streak.best} · 🛡️ ${s.streak.freezes}</span></div></div>
      <span class="chip ${todayXp >= goal ? 'hot' : ''}">${Math.min(todayXp, goal)}/${goal} XP</span>
    </div>
    <div class="progress ${todayXp >= goal ? 'good' : ''}" style="margin:10px 0 6px"><i style="width:${pct}%"></i></div>
    <p class="sub">${msg}</p>
  </div>`;
}

export function homeView(main) {
  main.className = '';
  const draw = () => {
    const s = getS();
    const t = today();
    const wk = week();
    const next = nextLesson(ctx.catalog, s, wk);
    const route = buildRoute(ctx.catalog, s, t);
    const counts = reviewCounts(ctx.catalog, s, t);
    const ms = missionStatus(s, t);
    const lvl = levelInfo(s.xp);
    const doneBlocks = route.blocks.filter((b) => b.done).length;

    main.innerHTML = `
      ${s.settings.name ? `<h1 class="page-title">¡Hola, ${esc(s.settings.name)}!</h1>` : `<h1 class="page-title">¡Hola! ☕</h1>`}
      ${weekBanner(s)}
      ${backupDue(s, t) ? `<div class="banner"><span>💾 Haz un respaldo de tu progreso.</span><button class="btn sm primary" data-act="backup">Respaldar</button></div>` : ''}
      ${canInstall() && !isStandalone() ? `<div class="banner" style="border-color:var(--accent2)"><span>📲 Instala la app para usarla sin internet.</span><button class="btn sm primary" data-act="install">Instalar</button></div>` : ''}
      ${streakCard(s, t)}

      ${next
        ? `<button class="card glow module" data-act="lesson" data-id="${esc(next.lesson.id)}" style="width:100%;text-align:left;cursor:pointer">
            <span class="emoji">${esc(next.lesson.emoji || next.module.emoji)}</span>
            <span class="meta"><span class="tag now">${next.ahead ? 'ADELANTAR' : next.behind ? 'PENDIENTE' : 'SIGUIENTE'}</span>
            <b>${esc(next.lesson.title)}</b><span>${esc(next.module.title)} · ~${next.lesson.minutes || 4} min</span></span>
          </button>`
        : `<div class="card center stack"><div class="big-emoji">🏁</div><b>Viste todo el contenido disponible</b><p class="sub">Los módulos que faltan llegan por actualización. Mientras, repasa lo aprendido.</p></div>`}

      <div class="grid2">
        <button class="card module" data-act="day" style="text-align:left;cursor:pointer;flex-direction:column;align-items:flex-start;gap:4px">
          <span class="big-emoji" style="font-size:30px">🗺️</span><b>Día solo app</b>
          <span class="sub small">${route.blocks.length ? `${doneBlocks}/${route.blocks.length} bloques · ~${route.minutes} min` : 'Ruta guiada del día'}</span>
        </button>
        <button class="card module" data-act="review" style="text-align:left;cursor:pointer;flex-direction:column;align-items:flex-start;gap:4px">
          <span class="big-emoji" style="font-size:30px">🔁</span><b>Repaso</b>
          <span class="sub small">${counts.due ? `${counts.due} pendientes` : 'Todo al día'}</span>
        </button>
      </div>

      <div class="section-title">Misiones de hoy</div>
      <div class="card stack">
        ${ms.list
          .map(
            (m) => `<div class="mission ${m.claimed ? 'done' : ''}">
              <div class="row"><b style="flex:1">${m.claimed ? '✅' : m.done ? '🎁' : '⬜'} ${esc(m.text)}</b>
                ${m.done && !m.claimed ? `<button class="btn sm primary" data-act="claim" data-id="${m.id}">+15 XP</button>` : `<span class="sub small">${m.value}/${m.target}</span>`}</div>
              <div class="progress ${m.done ? 'good' : ''}"><i style="width:${Math.round((m.value / m.target) * 100)}%"></i></div>
            </div>`
          )
          .join('')}
        ${ms.allClaimed && !ms.chestOpened ? `<button class="btn primary" data-act="chest">🎁 Abrir cofre del día</button>` : ''}
        ${ms.chestOpened ? '<p class="sub center">🎁 Cofre de hoy abierto. ¡Vuelve mañana!</p>' : ''}
      </div>
      <p class="sub center small">Nivel ${lvl.level} · ${esc(lvl.title)} · ${s.xp} XP</p>`;
  };

  draw();
  main.onclick = async (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const a = el.dataset.act;
    if (a === 'lesson') go(`/lesson/${el.dataset.id}`);
    if (a === 'day') {
      act((s, t) => ensureRoute(s, ctx.catalog, t, week()));
      go('/day');
    }
    if (a === 'review') go('/review');
    if (a === 'backup') go('/backup');
    if (a === 'install') {
      await promptInstall();
      draw();
    }
    if (a === 'claim') {
      const res = act((s, t) => claimMission(s, t, el.dataset.id));
      notify(res);
      draw();
    }
    if (a === 'chest') {
      const reward = act((s, t) => openChest(s, t));
      if (reward) toast(`🎁 <b>¡Cofre!</b> +${reward.coins} 🪙 · +${reward.xp} XP${reward.freeze ? ' · 🛡️ escudo' : ''}`, 'good', 4000);
      draw();
    }
  };
  return () => {
    main.onclick = null;
  };
}

