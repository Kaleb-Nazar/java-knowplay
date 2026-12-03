// Lección: tarjetas (explicación simple + término técnico + código) → práctica → resultado.

import { esc, rich, floatXp, confirmModal } from '../ui.js';
import { codeBlock } from '../highlight.js';
import { ctx, act, week, today, state as getS } from '../ctx.js';
import { go } from '../router.js';
import { viewCard, finishLesson, togglePc } from '../engine.js';
import { nextLesson, exercisesOfLesson } from '../catalog.js';
import { notify } from '../feedback.js';
import { runSession, starsHtml, rewardChips } from './session.js';

export function lessonView(main, { id }, query) {
  main.className = 'no-nav';
  const lesson = ctx.catalog.lessonById.get(id);
  if (!lesson || lesson.soon) {
    main.innerHTML = `<div class="card center stack"><div class="big-emoji">🚧</div><h2>Próximamente</h2>
      <p class="sub">Esta lección llegará en una actualización. La app se actualiza sola cuando hay internet.</p>
      <button class="btn" id="back">Volver</button></div>`;
    main.querySelector('#back').onclick = () => history.back();
    return;
  }

  const modulePath = `/module/${lesson.moduleId}`;
  const total = lesson.cards.length;
  let idx = 0;
  let stopSession = null;

  const exit = async () => {
    const ok = await confirmModal({
      title: '¿Salir de la lección?',
      text: 'Tu avance en las tarjetas se guarda.',
      ok: 'Salir',
      cancel: 'Seguir',
      danger: true,
    });
    if (ok) go(query.r ? '/day' : modulePath);
  };

  const showCard = () => {
    const c = lesson.cards[idx];
    const res = act((s, t) => viewCard(s, t, lesson.id, idx));
    if (res.xp) floatXp(`+${res.xp}`, main.querySelector('.lcard'));
    notify(res);
    main.innerHTML = `
      <div class="q-head">
        <button class="iconbtn" data-act="exit" aria-label="Salir">✕</button>
        <div class="progress"><i style="width:${Math.round(((idx + 1) / (total + 1)) * 100)}%"></i></div>
        <span class="chip">${idx + 1}/${total}</span>
      </div>
      <div class="lcard">
        <div class="qtype">${esc(lesson.emoji || '📘')} ${esc(lesson.title)}</div>
        <h2>${rich(c.title)}</h2>
        ${c.kid ? `<div class="layer kid"><span class="label">🧒 Para un niño de 5 años</span>${rich(c.kid)}</div>` : ''}
        ${c.tech ? `<div class="layer tech"><span class="label">🎓 Cómo se dice de verdad</span>${rich(c.tech)}</div>` : ''}
        ${c.code ? codeBlock(c.code) : ''}
        ${c.codeNote ? `<p class="sub">${rich(c.codeNote)}</p>` : ''}
        ${c.tip ? `<div class="layer tip"><span class="label">💡 Truco</span>${rich(c.tip)}</div>` : ''}
        ${c.warn ? `<div class="layer warnbox"><span class="label">⚠️ Cuidado</span>${rich(c.warn)}</div>` : ''}
      </div>
      <div class="sticky-actions">
        <button class="btn primary" data-act="next">${idx + 1 < total ? 'Siguiente' : 'A practicar 🎯'}</button>
        ${idx > 0 ? '<button class="btn ghost" data-act="prev">Atrás</button>' : ''}
      </div>`;
  };

  const startPractice = () => {
    const exercises = exercisesOfLesson(lesson);
    if (!exercises.length) return showResult({ mistakes: 0, total: 0, accuracy: 100 });
    stopSession = runSession(
      main,
      { exercises, mode: 'lesson', hearts: 0 },
      {
        retry: true,
        onComplete: (summary) => showResult(summary),
        onExit: () => go(query.r ? '/day' : modulePath),
      }
    );
  };

  const showResult = (summary) => {
    const res = act((s, t) => finishLesson(s, t, lesson, { mistakes: summary.mistakes, total: summary.total }));
    notify(res);
    const s = getS();
    const pcRec = s.pc[`${lesson.id}:pc`];
    const glossary = lesson.glossary || [];

    // ¿Qué sigue? Si vienes de la ruta del día, la siguiente lección de la ruta.
    let nextLabel = 'Volver al módulo';
    let nextPath = modulePath;
    const nxt = nextLesson(ctx.catalog, s, week());
    if (query.r === 'learn') {
      const pending = (s.route[today()]?.lessons || []).find((lid) => !s.lessons[lid]?.done);
      if (pending) {
        nextLabel = 'Siguiente lección de la ruta';
        nextPath = `/lesson/${pending}?r=learn`;
      } else {
        nextLabel = 'Volver a la ruta del día';
        nextPath = '/day';
      }
    } else if (nxt) {
      nextLabel = `Siguiente: ${nxt.lesson.title}`;
      nextPath = `/lesson/${nxt.lesson.id}`;
    }

    main.innerHTML = `
      <div class="card center stack glow">
        <div class="big-emoji">${res.stars === 3 ? '🏆' : res.stars === 2 ? '🎉' : '👍'}</div>
        <h2>${res.first ? '¡Lección completada!' : 'Lección repasada'}</h2>
        <p class="sub">${esc(lesson.title)}</p>
        ${starsHtml(res.stars)}
        <p class="sub">Precisión: <b>${res.accuracy}%</b> · Errores: <b>${summary.mistakes}</b></p>
        ${rewardChips({ xp: summary.xp + res.xp, coins: res.coins })}
        ${res.perfect ? '<p class="sub">✨ ¡Lección perfecta!</p>' : ''}
      </div>
      ${glossary.length ? `<div class="card stack"><div class="section-title">Palabras clave de hoy</div>${glossary.map((g) => `<div><b>${rich(g.term)}</b><br><span class="sub">${rich(g.def)}</span></div>`).join('')}</div>` : ''}
      ${lesson.pc ? `<div class="card stack ${pcRec?.done ? 'good' : ''}">
          <div class="section-title">💻 Reto para la compu (opcional)</div>
          <b>${rich(lesson.pc.title)}</b>
          <ul class="sub" style="margin:0;padding-left:18px">${(lesson.pc.steps || []).map((x) => `<li>${rich(x)}</li>`).join('')}</ul>
          <button class="btn ${pcRec?.done ? '' : 'primary'}" data-act="pc">${pcRec?.done ? '✅ Hecho (toca para desmarcar)' : 'Ya lo hice (+40 XP)'}</button>
        </div>` : ''}
      <div class="sticky-actions">
        <button class="btn primary" data-act="go-next">${esc(nextLabel)}</button>
        ${nextPath !== modulePath ? `<button class="btn ghost" data-act="go-module">Ir al módulo</button>` : ''}
      </div>`;

    main.onclick = (e) => {
      const el = e.target.closest('[data-act]');
      if (!el) return;
      if (el.dataset.act === 'go-next') go(nextPath);
      if (el.dataset.act === 'go-module') go(modulePath);
      if (el.dataset.act === 'pc') {
        const r = act((st, t) => togglePc(st, t, `${lesson.id}:pc`));
        notify(r);
        showResultStatic();
      }
    };
    // al marcar el reto no repetimos la recompensa de la lección: solo redibujamos ese bloque
    const showResultStatic = () => {
      const done = getS().pc[`${lesson.id}:pc`]?.done;
      const btn = main.querySelector('[data-act="pc"]');
      if (!btn) return;
      btn.className = `btn ${done ? '' : 'primary'}`;
      btn.textContent = done ? '✅ Hecho (toca para desmarcar)' : 'Ya lo hice (+40 XP)';
      btn.closest('.card').classList.toggle('good', !!done);
    };
  };

  main.onclick = (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const a = el.dataset.act;
    if (a === 'exit') exit();
    if (a === 'prev' && idx > 0) {
      idx--;
      showCard();
    }
    if (a === 'next') {
      if (idx + 1 < total) {
        idx++;
        showCard();
      } else {
        main.onclick = null;
        startPractice();
      }
    }
  };

  if (!total) startPractice();
  else showCard();

  return () => {
    stopSession?.();
    main.onclick = null;
  };
}
