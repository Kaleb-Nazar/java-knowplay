// Logros y estadísticas.

import { esc } from '../ui.js';
import { today, state as getS } from '../ctx.js';
import { ACHIEVEMENTS, levelInfo } from '../gamify.js';
import { addDays, prettyDate } from '../dates.js';
import { MASTERED_BOX } from '../srs.js';

function last14(s, t) {
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const key = addDays(t, -i);
    days.push({ key, xp: s.days[key]?.xp || 0 });
  }
  return days;
}

export function achievementsView(main) {
  main.className = '';
  const s = getS();
  const t = today();
  const lvl = levelInfo(s.xp);
  const unlocked = ACHIEVEMENTS.filter((a) => s.achievements[a.id]);
  const locked = ACHIEVEMENTS.filter((a) => !s.achievements[a.id]);
  const acc = s.stats.answers ? Math.round((s.stats.correct / s.stats.answers) * 100) : 0;
  const mastered = Object.values(s.items).filter((it) => it.box >= MASTERED_BOX).length;
  const bars = last14(s, t);
  const max = Math.max(s.settings.dailyGoal, ...bars.map((b) => b.xp));

  const row = (a, isOn) => `
    <div class="card ach ${isOn ? '' : 'locked'}">
      <span class="ico">${a.icon}</span>
      <div style="flex:1"><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></div>
      ${isOn ? `<span class="tag ok">${esc(prettyDate(s.achievements[a.id]))}</span>` : `<span class="tag">${a.xp ? `+${a.xp} XP` : ''}${a.coins ? ` +${a.coins}🪙` : ''}</span>`}
    </div>`;

  main.innerHTML = `
    <h1 class="page-title">Logros</h1>
    <div class="card stack">
      <div class="row between"><b>Nivel ${lvl.level} · ${esc(lvl.title)}</b><span class="chip">${s.xp} XP</span></div>
      <div class="progress"><i style="width:${lvl.pct}%"></i></div>
      <span class="sub small">${lvl.into}/${lvl.need} XP para el nivel ${lvl.level + 1}</span>
    </div>
    <div class="grid3">
      <div class="card center"><b style="font-size:20px">${s.stats.lessons}</b><br><span class="sub small">lecciones</span></div>
      <div class="card center"><b style="font-size:20px">${acc}%</b><br><span class="sub small">precisión</span></div>
      <div class="card center"><b style="font-size:20px">${mastered}</b><br><span class="sub small">dominados</span></div>
    </div>
    <div class="card stack">
      <div class="row between"><b>Últimos 14 días</b><span class="sub small">línea = meta diaria</span></div>
      <div style="display:flex;align-items:flex-end;gap:4px;height:84px;position:relative">
        <div style="position:absolute;left:0;right:0;bottom:${Math.round((s.settings.dailyGoal / max) * 84)}px;border-top:1px dashed var(--muted);opacity:.6"></div>
        ${bars.map((b) => `<div title="${esc(prettyDate(b.key))}: ${b.xp} XP" style="flex:1;height:${Math.max(3, Math.round((b.xp / max) * 84))}px;border-radius:5px 5px 2px 2px;background:${b.xp >= s.settings.dailyGoal ? 'var(--good)' : b.xp ? 'var(--accent)' : 'var(--card2)'}"></div>`).join('')}
      </div>
    </div>
    <div class="section-title">Desbloqueados (${unlocked.length}/${ACHIEVEMENTS.length})</div>
    ${unlocked.length ? unlocked.map((a) => row(a, true)).join('') : '<p class="sub">Aún no tienes logros. ¡El primero está a una lección de distancia!</p>'}
    <div class="section-title">Por desbloquear</div>
    ${locked.map((a) => row(a, false)).join('')}`;
}
