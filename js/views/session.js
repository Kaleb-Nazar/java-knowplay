// Ejecuta una serie de ejercicios: progreso, vidas (jefes), combos, reintento de fallos y recompensas.
// Lo usan la práctica de las lecciones y todos los modos de juego.

import { esc, floatXp, confirmModal } from '../ui.js';
import { act } from '../ctx.js';
import { answer } from '../engine.js';
import { notify } from '../feedback.js';
import { mountExercise } from './exercise.js';

// session: { exercises, mode: 'lesson'|'review'|'boss', hearts, title? }
// opts: { retry = true, onComplete(summary), onExit() }
export function runSession(root, session, { retry = true, onComplete, onExit }) {
  const queue = [...session.exercises];
  const retried = new Set();
  const total = session.exercises.length;
  let pointer = 0;
  let hearts = session.hearts || 0;
  const maxHearts = hearts;
  let combo = 0;
  let maxCombo = 0;
  let mistakes = 0;
  let xpGained = 0;
  let dead = false;
  let finished = false;

  const heartsHtml = () => (maxHearts ? `<span class="hearts" aria-label="${hearts} vidas">${'❤️'.repeat(hearts)}${'🖤'.repeat(maxHearts - hearts)}</span>` : '');

  const shell = () => {
    root.innerHTML = `
      <div class="q-head">
        <button class="iconbtn" data-exit aria-label="Salir">✕</button>
        <div class="progress"><i style="width:0%"></i></div>
        ${heartsHtml()}
        ${combo >= 3 ? `<span class="chip hot">⚡ ${combo}</span>` : ''}
      </div>
      <div data-slot="exercise"></div>`;
    root.querySelector('[data-exit]').onclick = async () => {
      const ok = await confirmModal({
        title: '¿Salir de la sesión?',
        text: 'Lo que ya respondiste cuenta y se guarda, pero perderás el resto de esta ronda.',
        ok: 'Salir',
        cancel: 'Seguir jugando',
        danger: true,
      });
      if (ok) {
        finished = true;
        onExit?.();
      }
    };
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    onComplete({
      total,
      mistakes,
      correct: Math.max(0, total - mistakes),
      heartsLeft: hearts,
      hearts: maxHearts,
      maxCombo,
      xp: xpGained,
      failed: dead,
      accuracy: total ? Math.round(((total - Math.min(mistakes, total)) / total) * 100) : 100,
    });
  };

  const next = () => {
    if (finished) return;
    if (dead || pointer >= queue.length) return finish();
    const ex = queue[pointer];
    const isRetry = pointer >= total; // lo que se agrega al final de la cola son reintentos
    shell();
    root.querySelector('.progress > i').style.width = `${Math.round((pointer / queue.length) * 100)}%`;
    const slot = root.querySelector('[data-slot="exercise"]');
    mountExercise(slot, ex, (correct) => {
      combo = correct ? combo + 1 : 0;
      maxCombo = Math.max(maxCombo, combo);
      if (!correct) {
        if (!isRetry) mistakes++;
        if (maxHearts) {
          hearts = Math.max(0, hearts - 1);
          if (hearts === 0) dead = true;
        }
        if (retry && !isRetry && !retried.has(ex.id) && !dead) {
          retried.add(ex.id);
          queue.push(ex);
        }
      }
      const res = act((s, t) =>
        answer(s, t, {
          id: ex.id,
          type: ex.type,
          correct,
          mode: session.mode === 'review' ? 'review' : session.mode === 'boss' ? 'boss' : 'lesson',
          combo,
        })
      );
      xpGained += res.xp || 0;
      floatXp(`+${res.xp}`, slot);
      notify(res);

      const heartNode = root.querySelector('.hearts');
      if (heartNode) heartNode.outerHTML = heartsHtml();
      const actions = slot.querySelector('[data-slot="actions"]');
      const last = dead || pointer + 1 >= queue.length;
      actions.innerHTML = `<button class="btn primary" data-next>${dead ? 'Continuar' : last ? 'Terminar' : 'Continuar'}</button>`;
      actions.querySelector('[data-next]').onclick = () => {
        pointer++;
        next();
      };
      actions.querySelector('[data-next]').focus({ preventScroll: true });
    });
  };

  if (!total) {
    root.innerHTML = `<div class="card center stack"><div class="big-emoji">🤔</div><p class="sub">No hay ejercicios para esta sesión todavía.</p><button class="btn" data-exit>Volver</button></div>`;
    root.querySelector('[data-exit]').onclick = () => onExit?.();
    return () => {};
  }
  next();
  return () => {
    finished = true;
  };
}

export function starsFor(accuracy) {
  return accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
}

export const starsHtml = (n) => `<div class="stars" aria-label="${n} de 3 estrellas">${'⭐'.repeat(n)}${'☆'.repeat(3 - n)}</div>`;

export function rewardChips({ xp = 0, coins = 0, extra = [] } = {}) {
  const chips = [];
  if (xp) chips.push(`<span class="reward">+${xp} XP</span>`);
  if (coins) chips.push(`<span class="reward">+${coins} 🪙</span>`);
  extra.forEach((e) => chips.push(`<span class="reward">${esc(e)}</span>`));
  return chips.length ? `<div class="reward-row">${chips.join('')}</div>` : '';
}
