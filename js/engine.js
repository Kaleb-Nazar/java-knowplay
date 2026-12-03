// Motor del juego: junta repaso espaciado, XP, logros, misiones, rutas del día y jefes.
// Las funciones de "acción" modifican el state (se llaman dentro de store.mutate).
// Las de "build" solo leen y devuelven qué mostrar.

import { grade, dueIds, weakIds } from './srs.js';
import { XP, awardXp, awardCoins, dayRec, checkAchievements, grantChest } from './gamify.js';
import { seenLessons, exercisesOfLesson, lessonQueue, getModule } from './catalog.js';
import { shuffle, sum } from './util.js';

// ---------- Acciones ----------

export function viewCard(state, today, lessonId, idx) {
  const ls = (state.lessons[lessonId] ||= { cards: 0, done: false, doneAt: null, perfect: false, best: 0 });
  if (idx + 1 <= ls.cards) return { xp: 0 };
  const gained = idx + 1 - ls.cards;
  ls.cards = idx + 1;
  dayRec(state, today).cards += gained;
  return awardXp(state, today, XP.card * gained);
}

// mode: 'lesson' | 'review' | 'boss'
export function answer(state, today, { id, type, correct, mode = 'lesson', combo = 0 }) {
  const day = dayRec(state, today);
  const prev = state.items[id];
  const first = !prev || prev.seen === 0;
  state.items[id] = grade(prev, correct, today);

  day.answers += 1;
  state.stats.answers += 1;
  if (correct) {
    day.correct += 1;
    state.stats.correct += 1;
  }
  if (mode === 'review') {
    day.reviews += 1;
    state.stats.reviews += 1;
  }
  if (correct && type === 'bug') {
    day.bugs += 1;
    state.stats.bugs += 1;
  }
  if (combo > day.combo) day.combo = combo;
  if (combo > state.stats.maxCombo) state.stats.maxCombo = combo;

  let xp = XP.wrong;
  if (correct) {
    xp = mode === 'review' ? XP.review : XP.correct;
    if (first && mode !== 'review') xp += XP.firstTry;
    if (type === 'bug') xp += XP.bugBonus;
    xp += Math.min(5, Math.max(0, combo - 2)); // bono por aciertos seguidos
  }
  const res = awardXp(state, today, xp);
  return { ...res, first, unlocked: checkAchievements(state, today) };
}

// mistakes: errores en la práctica de la lección; total: ejercicios de la lección
export function finishLesson(state, today, lesson, { mistakes = 0, total = 0 } = {}) {
  const ls = (state.lessons[lesson.id] ||= { cards: 0, done: false, doneAt: null, perfect: false, best: 0 });
  const first = !ls.done;
  const perfect = mistakes === 0;
  let xp = 0;
  let coins = 0;
  if (first) {
    ls.done = true;
    ls.doneAt = today;
    ls.cards = Math.max(ls.cards, lesson.cards.length);
    state.stats.lessons += 1;
    dayRec(state, today).lessons += 1;
    xp += XP.lessonDone;
    coins += 5;
  }
  if (perfect && !ls.perfect) {
    ls.perfect = true;
    state.stats.perfectLessons += 1;
    xp += XP.perfect;
  }
  const accuracy = total ? Math.round(((total - Math.min(mistakes, total)) / total) * 100) : 100;
  ls.best = Math.max(ls.best || 0, accuracy);
  const stars = mistakes === 0 ? 3 : mistakes <= Math.max(1, Math.round(total * 0.25)) ? 2 : 1;
  awardCoins(state, coins);
  const res = xp ? awardXp(state, today, xp) : { leveledUp: false, level: null, streak: null };
  return { first, perfect, stars, accuracy, xp, coins, leveledUp: res.leveledUp, unlocked: checkAchievements(state, today) };
}

export function finishBoss(state, today, moduleId, { correct, total, heartsLeft }) {
  const pct = total ? correct / total : 0;
  const passed = pct >= 0.7 && heartsLeft > 0;
  const rec = (state.bosses[moduleId] ||= { best: 0, passed: false, tries: 0, at: null });
  rec.tries += 1;
  rec.best = Math.max(rec.best, Math.round(pct * 100));
  const first = passed && !rec.passed;
  let xp = 0;
  let coins = 0;
  let chest = null;
  if (passed) {
    if (first) {
      rec.passed = true;
      rec.at = today;
      state.stats.bossPasses += 1;
      xp = XP.bossPass;
      coins = 30;
    } else {
      xp = XP.bossRepeat;
      coins = 10;
    }
  }
  awardCoins(state, coins);
  if (xp) awardXp(state, today, xp);
  if (first) chest = grantChest(state, today);
  return { passed, first, pct: Math.round(pct * 100), xp, coins, chest, unlocked: checkAchievements(state, today) };
}

// Reto para la compu: marcar como hecho da recompensa una sola vez.
export function togglePc(state, today, id) {
  const rec = (state.pc[id] ||= { done: false, at: null, rewarded: false });
  if (rec.done) {
    rec.done = false;
    return { done: false, xp: 0, unlocked: [] };
  }
  rec.done = true;
  rec.at = today;
  let xp = 0;
  if (!rec.rewarded) {
    rec.rewarded = true;
    xp = XP.pc;
    awardCoins(state, 10);
    awardXp(state, today, xp);
  }
  return { done: true, xp, unlocked: checkAchievements(state, today) };
}

// ---------- Rutas del día ("Día solo app") ----------

export const INTENSITY = {
  light: { label: 'Ligera (~30 min)', lessons: 1, mix: 6, review: 8, bugs: 3, boss: 0, interview: 3 },
  normal: { label: 'Normal (~60 min)', lessons: 2, mix: 8, review: 10, bugs: 4, boss: 8, interview: 4 },
  intense: { label: 'Intensa (~90 min)', lessons: 3, mix: 12, review: 14, bugs: 6, boss: 10, interview: 6 },
};

export function routeRec(state, today) {
  return (state.route[today] ||= { done: [], claimed: false, lessons: [] });
}

// Elige las lecciones de la ruta de hoy una sola vez (así no cambian cuando las terminas).
export function ensureRoute(state, catalog, today, week) {
  const rec = routeRec(state, today);
  if (!rec.lessons) rec.lessons = [];
  if (rec.lessons.length === 0) {
    const cfg = INTENSITY[state.settings.routeIntensity] || INTENSITY.normal;
    rec.lessons = lessonQueue(catalog, state, week)
      .slice(0, cfg.lessons)
      .map((q) => q.lesson.id);
  }
  return rec;
}

// "Seguir adelantando": añade más lecciones a la ruta de hoy.
export function extendRoute(state, catalog, today, week, n = 1) {
  const rec = routeRec(state, today);
  const have = new Set(rec.lessons);
  const more = lessonQueue(catalog, state, week)
    .filter((q) => !have.has(q.lesson.id))
    .slice(0, n)
    .map((q) => q.lesson.id);
  rec.lessons.push(...more);
  return more.length;
}

export function markBlockDone(state, today, blockId) {
  const rec = routeRec(state, today);
  if (!rec.done.includes(blockId)) rec.done.push(blockId);
}

export function claimRoute(state, today) {
  const rec = routeRec(state, today);
  if (rec.claimed) return null;
  rec.claimed = true;
  state.stats.routes += 1;
  awardCoins(state, 20);
  const res = awardXp(state, today, XP.route);
  const chest = grantChest(state, today);
  return { xp: XP.route, coins: 20, chest, leveledUp: res.leveledUp, unlocked: checkAchievements(state, today) };
}

// Describe los bloques de la ruta de hoy. No modifica nada.
export function buildRoute(catalog, state, today) {
  const cfg = INTENSITY[state.settings.routeIntensity] || INTENSITY.normal;
  const rec = state.route[today] || { done: [], claimed: false, lessons: [] };
  const blocks = [];
  const add = (b) => blocks.push({ ...b, done: b.done ?? rec.done.includes(b.id) });

  const dueCount = candidates(catalog, state, today, 'review').length;
  if (dueCount > 0) {
    const n = Math.min(dueCount, cfg.review);
    add({ id: 'review', kind: 'review', emoji: '🔁', title: 'Calentamiento: repaso', detail: `${n} ejercicios que ya tocan`, minutes: Math.max(3, Math.ceil(n * 0.5)) });
  }

  const lessons = (rec.lessons || []).map((id) => catalog.lessonById.get(id)).filter((l) => l && !l.soon);
  if (lessons.length) {
    add({
      id: 'learn', kind: 'learn', emoji: '📖', title: 'Aprende algo nuevo',
      detail: lessons.map((l) => l.title).join(' · '),
      minutes: sum(lessons.map((l) => (l.minutes || 4) + 3)),
      lessons: lessons.map((l) => l.id),
      done: lessons.every((l) => state.lessons[l.id]?.done),
    });
  }

  const mixN = Math.min(candidates(catalog, state, today, 'mix').length, cfg.mix);
  if (mixN >= 4) add({ id: 'mix', kind: 'mix', emoji: '🎯', title: 'Practica lo aprendido', detail: `${mixN} ejercicios mezclados`, minutes: Math.ceil(mixN * 0.7) });

  const bugN = Math.min(candidates(catalog, state, today, 'bugs').length, cfg.bugs);
  if (bugN >= 2) add({ id: 'bugs', kind: 'bugs', emoji: '🐛', title: 'Cazabichos', detail: `${bugN} retos de código`, minutes: Math.ceil(bugN * 1.2) });

  const intN = Math.min(candidates(catalog, state, today, 'interview').length, cfg.interview);
  if (intN >= 2) add({ id: 'interview', kind: 'interview', emoji: '🎤', title: 'Modo entrevista', detail: `${intN} preguntas de reclutador`, minutes: Math.ceil(intN * 1.5) });

  const bossN = cfg.boss ? Math.min(candidates(catalog, state, today, 'mix').length, cfg.boss) : 0;
  if (bossN >= 6) add({ id: 'miniboss', kind: 'miniboss', emoji: '👾', title: 'Mini-jefe del día', detail: `${bossN} preguntas, 3 vidas`, minutes: Math.ceil(bossN * 0.8) });

  const allDone = blocks.length > 0 && blocks.every((b) => b.done);
  return { blocks, allDone, claimed: rec.claimed, minutes: sum(blocks.map((b) => b.minutes)), cfg };
}

// ---------- Sesiones de ejercicios ----------

function seenExercises(catalog, state, { flash = false } = {}) {
  return seenLessons(catalog, state).flatMap((l) => exercisesOfLesson(l, { includeFlash: flash }));
}

// Ejercicios candidatos para cada tipo de sesión, ya priorizados.
export function candidates(catalog, state, today, kind, rnd = Math.random) {
  const get = (id) => catalog.exerciseById.get(id);
  switch (kind) {
    case 'review':
      return dueIds(state.items, today).map(get).filter(Boolean);
    case 'weak':
      return weakIds(state.items).map(get).filter((e) => e && e.type !== 'flash');
    case 'bugs': {
      const list = seenExercises(catalog, state).filter((e) => e.type === 'bug' || e.type === 'output');
      return shuffle(list, rnd).sort((a, b) => (state.items[a.id]?.seen || 0) - (state.items[b.id]?.seen || 0));
    }
    case 'interview': {
      const list = seenExercises(catalog, state, { flash: true }).filter((e) => e.type === 'flash');
      return shuffle(list, rnd).sort((a, b) => (state.items[a.id]?.box ?? -1) - (state.items[b.id]?.box ?? -1));
    }
    case 'mix':
    case 'miniboss': {
      const list = seenExercises(catalog, state);
      return list
        .map((e) => ({ e, score: (state.items[e.id]?.box ?? -1) + rnd() * 1.5 }))
        .sort((a, b) => a.score - b.score)
        .map((x) => x.e);
    }
    default:
      return [];
  }
}

export function bossUnlocked(catalog, state, moduleId) {
  const mod = getModule(catalog, moduleId);
  if (!mod?.available) return { unlocked: false, need: 0, done: 0 };
  const real = mod.lessons.filter((l) => !l.soon);
  const done = real.filter((l) => state.lessons[l.id]?.done).length;
  const need = Math.ceil(real.length * 0.7);
  return { unlocked: done >= need, need, done, total: real.length };
}

// Devuelve lo necesario para jugar una sesión:
// { kind, title, emoji, exercises, hearts, mode, passRatio, moduleId? }
export function buildSession(catalog, state, today, kind, arg = null, { rnd = Math.random, limit } = {}) {
  const cfg = INTENSITY[state.settings.routeIntensity] || INTENSITY.normal;
  const take = (list, n) => list.slice(0, n);
  switch (kind) {
    case 'review':
      return { kind, title: 'Repaso espaciado', emoji: '🔁', mode: 'review', hearts: 0, exercises: shuffle(take(candidates(catalog, state, today, 'review'), limit || 15), rnd) };
    case 'weak':
      return { kind, title: 'Puntos débiles', emoji: '💪', mode: 'review', hearts: 0, exercises: shuffle(take(candidates(catalog, state, today, 'weak'), limit || 12), rnd) };
    case 'bugs':
      return { kind, title: 'Cazabichos', emoji: '🐛', mode: 'lesson', hearts: 0, exercises: take(candidates(catalog, state, today, 'bugs', rnd), limit || cfg.bugs) };
    case 'interview':
      return { kind, title: 'Modo entrevista', emoji: '🎤', mode: 'lesson', hearts: 0, exercises: take(candidates(catalog, state, today, 'interview', rnd), limit || cfg.interview) };
    case 'mix':
      return { kind, title: 'Práctica mixta', emoji: '🎯', mode: 'lesson', hearts: 0, exercises: shuffle(take(candidates(catalog, state, today, 'mix', rnd), limit || cfg.mix), rnd) };
    case 'miniboss':
      return { kind, title: 'Mini-jefe del día', emoji: '👾', mode: 'boss', hearts: 3, passRatio: 0.6, exercises: shuffle(take(candidates(catalog, state, today, 'miniboss', rnd), limit || cfg.boss || 8), rnd) };
    case 'boss': {
      const mod = getModule(catalog, arg);
      const pool = mod ? mod.lessons.flatMap((l) => exercisesOfLesson(l)) : [];
      const exercises = shuffle(pool, rnd).slice(0, 10);
      return { kind, title: `Jefe: ${mod?.title || ''}`, emoji: '👹', mode: 'boss', hearts: 3, passRatio: 0.7, moduleId: arg, exercises };
    }
    default:
      return { kind, title: 'Sesión', emoji: '🎮', mode: 'lesson', hearts: 0, exercises: [] };
  }
}

// Cuenta lo pendiente de repasar (solo ejercicios que existen en el catálogo).
export function reviewCounts(catalog, state, today) {
  return { due: candidates(catalog, state, today, 'review').length, weak: candidates(catalog, state, today, 'weak').length };
}
