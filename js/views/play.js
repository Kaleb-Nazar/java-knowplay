// Modos de juego: repaso, puntos débiles, cazabichos, entrevista, práctica mixta, mini-jefe y jefe de módulo.

import { esc } from '../ui.js';
import { ctx, act, today, state as getS } from '../ctx.js';
import { go, render } from '../router.js';
import { buildSession, finishBoss, markBlockDone, bossUnlocked } from '../engine.js';
import { notify } from '../feedback.js';
import { runSession, starsFor, starsHtml, rewardChips } from './session.js';

const EMPTY = {
  review: { emoji: '🎉', title: '¡Todo al día!', text: 'No tienes nada pendiente de repasar hoy. Aprende algo nuevo y mañana volverán los repasos.' },
  weak: { emoji: '💪', title: 'Sin puntos débiles', text: 'Aún no hay ejercicios que se te compliquen. ¡Sigue así!' },
  bugs: { emoji: '🐛', title: 'Aún no hay bugs que cazar', text: 'Completa algunas lecciones y aquí aparecerán retos de código.' },
  interview: { emoji: '🎤', title: 'Aún no hay preguntas', text: 'Estudia algunas lecciones y aquí aparecerán preguntas de entrevista de lo que ya viste.' },
  mix: { emoji: '🎯', title: 'Primero aprende algo', text: 'La práctica mixta usa lo que ya viste. Empieza una lección.' },
  miniboss: { emoji: '👾', title: 'Aún no hay mini-jefe', text: 'Necesitas ver unas cuantas lecciones primero.' },
};

export function playView(main, { kind, arg }, query) {
  main.className = 'no-nav';
  const back = query.r ? '/day' : kind === 'boss' ? `/module/${arg}` : '/review';

  if (kind === 'boss') {
    const gate = bossUnlocked(ctx.catalog, getS(), arg);
    if (!gate.unlocked) {
      main.innerHTML = `<div class="card center stack"><div class="big-emoji">🔒</div><h2>Jefe bloqueado</h2>
        <p class="sub">Completa al menos ${gate.need} lecciones del módulo (llevas ${gate.done}).</p><button class="btn" id="b">Volver</button></div>`;
      main.querySelector('#b').onclick = () => go(back);
      return;
    }
  }

  const session = buildSession(ctx.catalog, getS(), today(), kind, arg);
  if (!session.exercises.length) {
    const e = EMPTY[kind] || EMPTY.mix;
    main.innerHTML = `<div class="card center stack"><div class="big-emoji">${e.emoji}</div><h2>${esc(e.title)}</h2>
      <p class="sub">${esc(e.text)}</p><button class="btn primary" id="learn">Ir a aprender</button><button class="btn ghost" id="b">Volver</button></div>`;
    main.querySelector('#learn').onclick = () => go('/learn');
    main.querySelector('#b').onclick = () => go(back);
    return;
  }

  const intro = () => {
    main.innerHTML = `
      <div class="card center stack glow">
        <div class="big-emoji">${session.emoji}</div>
        <h2>${esc(session.title)}</h2>
        <p class="sub">${session.exercises.length} ejercicios${session.hearts ? ` · ${session.hearts} vidas ❤️` : ''}${session.passRatio ? ` · necesitas ${Math.round(session.passRatio * 100)}% para superarlo` : ''}</p>
        ${kind === 'review' ? '<p class="sub">Lo que ya viste, justo cuando está por olvidarse. Eso es lo que lo fija.</p>' : ''}
        ${kind === 'boss' ? '<p class="sub">Preguntas mezcladas de todo el módulo. Si pierdes todas las vidas, se acaba la ronda.</p>' : ''}
        <button class="btn primary" id="go">¡Empezar!</button>
        <button class="btn ghost" id="b">Ahora no</button>
      </div>`;
    main.querySelector('#go').onclick = start;
    main.querySelector('#b').onclick = () => go(back);
  };

  const start = () => {
    runSession(main, session, {
      retry: session.mode !== 'boss',
      onComplete: (summary) => result(summary),
      onExit: () => go(back),
    });
  };

  const result = (sm) => {
    let boss = null;
    let passed = !sm.failed;
    if (kind === 'boss') {
      boss = act((s, t) => finishBoss(s, t, arg, { correct: sm.correct, total: sm.total, heartsLeft: sm.heartsLeft }));
      notify(boss);
      passed = boss.passed;
    } else if (kind === 'miniboss') {
      passed = !sm.failed && sm.correct / sm.total >= (session.passRatio || 0.6);
    }
    if (query.r && passed) act((s, t) => markBlockDone(s, t, query.r));

    const stars = starsFor(sm.accuracy);
    const win = session.hearts ? passed : true;
    main.innerHTML = `
      <div class="card center stack ${win ? 'glow' : ''}">
        <div class="big-emoji">${session.hearts ? (win ? '🏆' : '💀') : stars === 3 ? '🏆' : '🎉'}</div>
        <h2>${session.hearts ? (win ? (kind === 'boss' ? '¡Jefe derrotado!' : '¡Mini-jefe vencido!') : 'Esta vez ganó el jefe') : '¡Sesión terminada!'}</h2>
        ${session.hearts && !win ? '<p class="sub">Repasa los temas y vuelve a intentarlo. Cada intento te acerca.</p>' : starsHtml(stars)}
        <p class="sub">Acertaste <b>${sm.correct}</b> de <b>${sm.total}</b> a la primera (${sm.accuracy}%)${sm.maxCombo >= 3 ? ` · Combo máximo ⚡${sm.maxCombo}` : ''}</p>
        ${rewardChips({ xp: sm.xp + (boss?.xp || 0), coins: boss?.coins || 0 })}
        ${boss?.chest ? `<p class="sub">🎁 Cofre: +${boss.chest.coins} 🪙 y +${boss.chest.xp} XP${boss.chest.freeze ? ' y un 🛡️ escudo' : ''}</p>` : ''}
        ${query.r && passed ? '<p class="sub">✅ Bloque de la ruta completado</p>' : ''}
      </div>
      <div class="sticky-actions">
        ${query.r ? '<button class="btn primary" id="route">Volver a la ruta del día</button>' : `<button class="btn primary" id="again">Otra ronda</button>`}
        <button class="btn ghost" id="b">Salir</button>
      </div>`;
    main.querySelector('#b').onclick = () => go(back);
    const route = main.querySelector('#route');
    if (route) route.onclick = () => go('/day');
    const again = main.querySelector('#again');
    if (again) again.onclick = () => render(); // misma ruta: se vuelve a montar con ejercicios nuevos
  };

  intro();
}
