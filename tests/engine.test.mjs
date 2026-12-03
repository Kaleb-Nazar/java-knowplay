import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultState } from '../js/state.js';
import { buildCatalog, lessonQueue, nextLesson, moduleProgress } from '../js/catalog.js';
import {
  answer, viewCard, finishLesson, finishBoss, togglePc, ensureRoute, extendRoute, buildRoute, markBlockDone,
  claimRoute, buildSession, candidates, bossUnlocked, INTENSITY,
} from '../js/engine.js';
import { XP, mulberry32 } from '../js/gamify.js';

const T = '2026-12-03';

const q = (n) => ({ type: 'quiz', prompt: `Pregunta ${n}`, options: ['a', 'b'], answer: 0, explain: 'Explicación suficiente.' });
const bug = (n) => ({ type: 'bug', prompt: `Bug ${n}`, code: 'a\nb', answer: 2, explain: 'Explicación suficiente.' });
const flash = (n) => ({ type: 'flash', prompt: `Flash ${n}`, answer: 'Respuesta' });

const curriculum = [
  { id: 'm1', weeks: [1], title: 'Uno', emoji: '1️⃣', summary: '', outline: [] },
  { id: 'm2', weeks: [2], title: 'Dos', emoji: '2️⃣', summary: '', outline: [] },
  { id: 'mx', weeks: [], title: 'Extra', emoji: '✨', summary: '', outline: [] },
  { id: 'm3', weeks: [3], title: 'Tres', emoji: '3️⃣', summary: '', outline: [{ id: 'm3-a', title: 'Pronto' }] },
];
const contents = {
  m1: {
    lessons: [
      { id: 'm1-a', title: 'A', minutes: 4, cards: [{ title: 'c1', kid: 'x', tech: 'y' }, { title: 'c2', kid: 'x', tech: 'y' }], exercises: [q(1), q(2), bug(3), flash(4)], pc: { title: 'Haz algo', steps: ['uno'] }, glossary: [{ term: 'Clase', def: 'Molde' }] },
      { id: 'm1-b', title: 'B', minutes: 4, cards: [{ title: 'c1', kid: 'x', tech: 'y' }], exercises: [q(5), q(6), bug(7), q(8)] },
    ],
  },
  m2: { lessons: [{ id: 'm2-a', title: 'C', minutes: 4, cards: [{ title: 'c', kid: 'x', tech: 'y' }], exercises: [q(9), q(10)] }] },
  mx: { lessons: [{ id: 'mx-a', title: 'X', minutes: 4, cards: [{ title: 'c', kid: 'x', tech: 'y' }], exercises: [q(11)] }] },
};
const cat = () => buildCatalog(curriculum, contents);

test('el catálogo asigna ids estables a los ejercicios y marca los módulos sin contenido', () => {
  const c = cat();
  assert.ok(c.exerciseById.has('m1-a:0'));
  assert.ok(c.exerciseById.has('m1-a:3'));
  assert.equal(c.exerciseById.get('m1-b:2').type, 'bug');
  assert.equal(c.modules.find((m) => m.id === 'm3').available, false);
  assert.equal(c.lessonById.get('m3-a').soon, true);
});

test('cola de lecciones: semana, atrasadas, adelanto', () => {
  const c = cat();
  const s = defaultState(T);
  assert.deepEqual(lessonQueue(c, s, 1).map((x) => x.lesson.id), ['m1-a', 'm1-b', 'm2-a', 'mx-a']);
  assert.deepEqual(lessonQueue(c, s, 2).map((x) => [x.lesson.id, x.tag]), [['m2-a', 'week'], ['m1-a', 'behind'], ['m1-b', 'behind'], ['mx-a', 'ahead']]);
  assert.equal(nextLesson(c, s, 1).lesson.id, 'm1-a');
  assert.equal(nextLesson(c, s, 1).ahead, false);
  s.lessons['m1-a'] = { done: true, cards: 2 };
  s.lessons['m1-b'] = { done: true, cards: 1 };
  const n = nextLesson(c, s, 1);
  assert.equal(n.lesson.id, 'm2-a');
  assert.equal(n.ahead, true);
});

test('responder bien: XP, primera vez y caja 1', () => {
  const s = defaultState(T);
  const r = answer(s, T, { id: 'm1-a:0', type: 'quiz', correct: true, mode: 'lesson', combo: 1 });
  assert.equal(r.xp, XP.correct + XP.firstTry);
  assert.equal(s.items['m1-a:0'].box, 1);
  assert.equal(s.stats.correct, 1);
  assert.equal(s.days[T].answers, 1);
});

test('responder mal: 1 XP y el ejercicio vuelve hoy', () => {
  const s = defaultState(T);
  const r = answer(s, T, { id: 'm1-a:0', type: 'quiz', correct: false });
  assert.equal(r.xp, XP.wrong);
  assert.equal(s.items['m1-a:0'].due, T);
  assert.equal(s.stats.correct, 0);
});

test('repaso, bug y combo dan sus bonos', () => {
  const s = defaultState(T);
  answer(s, T, { id: 'm1-a:0', type: 'quiz', correct: true });
  const rev = answer(s, T, { id: 'm1-a:0', type: 'quiz', correct: true, mode: 'review' });
  assert.equal(rev.xp, XP.review);
  assert.equal(s.stats.reviews, 1);
  const b = answer(s, T, { id: 'm1-a:2', type: 'bug', correct: true, combo: 6 });
  assert.equal(b.xp, XP.correct + XP.firstTry + XP.bugBonus + 4);
  assert.equal(s.stats.bugs, 1);
  assert.equal(s.stats.maxCombo, 6);
});

test('leer tarjetas da XP solo la primera vez', () => {
  const s = defaultState(T);
  assert.equal(viewCard(s, T, 'm1-a', 0).xp, XP.card);
  assert.equal(viewCard(s, T, 'm1-a', 0).xp, 0);
  assert.equal(viewCard(s, T, 'm1-a', 1).xp, XP.card);
  assert.equal(s.lessons['m1-a'].cards, 2);
});

test('terminar una lección: recompensa una vez, bono por perfecta', () => {
  const c = cat();
  const s = defaultState(T);
  const lesson = c.lessonById.get('m1-a');
  const r1 = finishLesson(s, T, lesson, { mistakes: 2, total: 3 });
  assert.ok(r1.first);
  assert.equal(r1.xp, XP.lessonDone);
  assert.equal(r1.stars, 1);
  assert.equal(s.stats.lessons, 1);
  const r2 = finishLesson(s, T, lesson, { mistakes: 0, total: 3 });
  assert.equal(r2.first, false);
  assert.equal(r2.xp, XP.perfect); // la perfecta se premia aunque sea repetición
  assert.equal(r2.stars, 3);
  const r3 = finishLesson(s, T, lesson, { mistakes: 0, total: 3 });
  assert.equal(r3.xp, 0);
  assert.equal(s.stats.lessons, 1);
  assert.equal(moduleProgress(c, s, c.modules[0]).done, 1);
});

test('repaso: lo fallado y lo vencido aparece en la sesión', () => {
  const c = cat();
  const s = defaultState(T);
  assert.equal(candidates(c, s, T, 'review').length, 0);
  answer(s, T, { id: 'm1-a:0', type: 'quiz', correct: false });
  answer(s, T, { id: 'm1-a:1', type: 'quiz', correct: true });
  assert.deepEqual(candidates(c, s, T, 'review').map((e) => e.id), ['m1-a:0']);
  assert.deepEqual(candidates(c, s, '2026-12-04', 'review').map((e) => e.id).sort(), ['m1-a:0', 'm1-a:1']);
  const sess = buildSession(c, s, T, 'review');
  assert.equal(sess.mode, 'review');
  assert.equal(sess.exercises.length, 1);
});

test('ejercicios de ids que ya no existen no rompen el repaso', () => {
  const c = cat();
  const s = defaultState(T);
  s.items['borrado:9'] = { box: 0, due: T, seen: 1, right: 0, wrong: 1, last: T };
  assert.equal(candidates(c, s, T, 'review').length, 0);
});

test('solo se juegan sesiones con lecciones ya vistas', () => {
  const c = cat();
  const s = defaultState(T);
  assert.equal(candidates(c, s, T, 'mix').length, 0);
  assert.equal(candidates(c, s, T, 'bugs').length, 0);
  viewCard(s, T, 'm1-a', 0);
  const mix = candidates(c, s, T, 'mix', mulberry32(3));
  assert.equal(mix.length, 3); // sin la tarjeta flash
  assert.ok(mix.every((e) => e.lessonId === 'm1-a' && e.type !== 'flash'));
  assert.equal(candidates(c, s, T, 'bugs', mulberry32(3)).length, 1);
  assert.equal(candidates(c, s, T, 'interview', mulberry32(3)).length, 1);
});

test('ruta del día: lecciones fijas, bloques y recompensa', () => {
  const c = cat();
  const s = defaultState(T);
  const rec = ensureRoute(s, c, T, 1);
  assert.deepEqual(rec.lessons, ['m1-a', 'm1-b']); // intensidad normal: 2 lecciones
  let route = buildRoute(c, s, T);
  assert.deepEqual(route.blocks.map((b) => b.id), ['learn']);
  assert.equal(route.allDone, false);

  // al terminar las lecciones, la ruta sigue con las mismas y aparecen más bloques
  for (const id of ['m1-a', 'm1-b']) {
    viewCard(s, T, id, 0);
    finishLesson(s, T, c.lessonById.get(id), { mistakes: 0, total: 3 });
  }
  assert.deepEqual(ensureRoute(s, c, T, 1).lessons, ['m1-a', 'm1-b']);
  route = buildRoute(c, s, T);
  assert.ok(route.blocks.find((b) => b.id === 'learn').done);
  const ids = route.blocks.map((b) => b.id);
  assert.ok(ids.includes('mix') && ids.includes('bugs'));
  assert.equal(route.allDone, false);

  for (const b of route.blocks) markBlockDone(s, T, b.id);
  route = buildRoute(c, s, T);
  assert.equal(route.allDone, true);
  const reward = claimRoute(s, T);
  assert.equal(reward.xp, XP.route);
  assert.equal(claimRoute(s, T), null); // una sola vez
  assert.equal(s.stats.routes, 1);
});

test('"seguir adelantando" añade lecciones a la ruta', () => {
  const c = cat();
  const s = defaultState(T);
  s.settings.routeIntensity = 'light';
  ensureRoute(s, c, T, 1);
  assert.equal(s.route[T].lessons.length, INTENSITY.light.lessons);
  assert.equal(extendRoute(s, c, T, 1, 2), 2);
  assert.deepEqual(s.route[T].lessons, ['m1-a', 'm1-b', 'm2-a']);
});

test('jefe: se desbloquea con 70% de lecciones y se supera con 70% y vidas', () => {
  const c = cat();
  const s = defaultState(T);
  assert.equal(bossUnlocked(c, s, 'm1').unlocked, false);
  assert.equal(bossUnlocked(c, s, 'm3').unlocked, false); // sin contenido
  finishLesson(s, T, c.lessonById.get('m1-a'), { mistakes: 0, total: 3 });
  assert.equal(bossUnlocked(c, s, 'm1').unlocked, false); // 1 de 2 < 70%
  finishLesson(s, T, c.lessonById.get('m1-b'), { mistakes: 0, total: 3 });
  assert.equal(bossUnlocked(c, s, 'm1').unlocked, true);

  const sess = buildSession(c, s, T, 'boss', 'm1', { rnd: mulberry32(7) });
  assert.equal(sess.hearts, 3);
  assert.ok(sess.exercises.length > 0 && sess.exercises.every((e) => e.type !== 'flash'));

  const lose = finishBoss(s, T, 'm1', { correct: 6, total: 10, heartsLeft: 1 });
  assert.equal(lose.passed, false);
  const noHearts = finishBoss(s, T, 'm1', { correct: 9, total: 10, heartsLeft: 0 });
  assert.equal(noHearts.passed, false);
  const win = finishBoss(s, T, 'm1', { correct: 8, total: 10, heartsLeft: 2 });
  assert.ok(win.passed && win.first);
  assert.equal(win.xp, XP.bossPass);
  assert.ok(win.chest);
  const again = finishBoss(s, T, 'm1', { correct: 10, total: 10, heartsLeft: 3 });
  assert.ok(again.passed && !again.first);
  assert.equal(again.xp, XP.bossRepeat);
  assert.equal(s.bosses.m1.tries, 4);
  assert.equal(s.stats.bossPasses, 1);
});

test('reto para la compu: recompensa una sola vez aunque se desmarque', () => {
  const s = defaultState(T);
  const a = togglePc(s, T, 'm1-a:pc');
  assert.equal(a.xp, XP.pc);
  assert.equal(togglePc(s, T, 'm1-a:pc').done, false);
  assert.equal(togglePc(s, T, 'm1-a:pc').xp, 0);
});
