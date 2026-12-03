import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  levelInfo, levelStart, awardXp, touchStreak, streakStatus, missedDays, missionsFor, missionStatus,
  claimMission, openChest, buy, equip, checkAchievements, dayRec, ACHIEVEMENTS, SHOP, mulberry32,
} from '../js/gamify.js';
import { defaultState } from '../js/state.js';

const fresh = () => defaultState('2026-12-03');

test('niveles: umbrales y títulos', () => {
  assert.equal(levelStart(1), 0);
  assert.equal(levelStart(2), 60);
  assert.equal(levelInfo(0).level, 1);
  assert.equal(levelInfo(59).level, 1);
  assert.equal(levelInfo(60).level, 2);
  assert.equal(levelInfo(0).title, 'Grano de café');
  assert.ok(levelInfo(levelStart(30)).title.includes('Arquitecto'));
  const li = levelInfo(100);
  assert.ok(li.pct >= 0 && li.pct <= 100);
});

test('awardXp sube de nivel y avisa', () => {
  const s = fresh();
  const r = awardXp(s, '2026-12-03', 70);
  assert.equal(r.leveledUp, true);
  assert.equal(r.level, 2);
  assert.equal(s.days['2026-12-03'].xp, 70);
});

test('la racha solo cuenta al llegar a la meta diaria', () => {
  const s = fresh();
  awardXp(s, '2026-12-03', 20);
  assert.equal(s.streak.count, 0);
  awardXp(s, '2026-12-03', 15);
  assert.equal(s.streak.count, 1);
  assert.equal(s.streak.last, '2026-12-03');
  awardXp(s, '2026-12-03', 50); // el mismo día no vuelve a sumar
  assert.equal(s.streak.count, 1);
});

test('días seguidos suman; un hueco con escudo conserva la racha', () => {
  const s = fresh();
  awardXp(s, '2026-12-03', 40);
  awardXp(s, '2026-12-04', 40);
  assert.equal(s.streak.count, 2);
  // se salta el 5 y el 6 con 1 escudo => no alcanza
  awardXp(s, '2026-12-07', 40);
  assert.equal(s.streak.count, 1);
  assert.equal(s.streak.best, 2);
});

test('un solo día perdido se cubre con el escudo inicial', () => {
  const s = fresh();
  awardXp(s, '2026-12-03', 40);
  awardXp(s, '2026-12-05', 40); // falta el 4
  assert.equal(s.streak.count, 2);
  assert.equal(s.streak.freezes, 0);
});

test('las vacaciones no rompen la racha', () => {
  const s = fresh();
  awardXp(s, '2026-12-23', 40);
  assert.equal(missedDays(s.settings, '2026-12-23', '2027-01-04'), 0);
  awardXp(s, '2027-01-04', 40);
  assert.equal(s.streak.count, 2);
  assert.equal(s.streak.freezes, 1); // no se gastó escudo
});

test('streakStatus: hecho, en riesgo, perdida', () => {
  const s = fresh();
  assert.equal(streakStatus(s, '2026-12-03').state, 'none');
  awardXp(s, '2026-12-03', 40);
  assert.equal(streakStatus(s, '2026-12-03').state, 'done');
  assert.equal(streakStatus(s, '2026-12-04').state, 'risk');
  assert.equal(streakStatus(s, '2026-12-05').state, 'risk'); // el escudo cubre 1 día
  assert.equal(streakStatus(s, '2026-12-06').state, 'lost');
  assert.equal(streakStatus(s, '2026-12-06').count, 0);
});

test('reloj movido hacia atrás no rompe ni suma racha', () => {
  const s = fresh();
  awardXp(s, '2026-12-10', 40);
  const before = s.streak.count;
  awardXp(s, '2026-12-05', 40);
  assert.equal(s.streak.count, before);
});

test('misiones: 3 distintas y estables para una fecha', () => {
  const a = missionsFor('2026-12-03');
  const b = missionsFor('2026-12-03');
  assert.deepEqual(a, b);
  assert.equal(a.length, 3);
  assert.equal(new Set(a.map((m) => m.id)).size, 3);
  const distinct = new Set(['2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07'].map((d) => missionsFor(d).map((m) => m.id).join()));
  assert.ok(distinct.size > 1);
});

test('reclamar misiones y abrir el cofre', () => {
  const s = fresh();
  const today = '2026-12-03';
  const list = missionsFor(today);
  assert.equal(claimMission(s, today, list[0].id), null); // aún sin completar
  const d = dayRec(s, today);
  Object.assign(d, { lessons: 9, correct: 99, reviews: 99, bugs: 99, combo: 99, cards: 99, xp: 999 });
  assert.equal(openChest(s, today), null); // faltan reclamar
  for (const m of list) assert.ok(claimMission(s, today, m.id));
  assert.equal(claimMission(s, today, list[0].id), null); // no se reclama dos veces
  assert.ok(missionStatus(s, today).allClaimed);
  const rnd = mulberry32(1);
  const chest = openChest(s, today, rnd);
  assert.ok(chest.coins >= 15 && chest.coins <= 45);
  assert.equal(openChest(s, today, rnd), null); // una vez al día
});

test('tienda: comprar, equipar y límites', () => {
  const s = fresh();
  assert.equal(buy(s, 'themes', 'forest').ok, false); // sin bytes
  s.coins = 500;
  assert.equal(buy(s, 'themes', 'forest').ok, true);
  assert.equal(s.coins, 380);
  assert.equal(buy(s, 'themes', 'forest').ok, false); // ya lo tiene
  assert.equal(equip(s, 'themes', 'forest'), true);
  assert.equal(s.settings.theme, 'forest');
  assert.equal(equip(s, 'themes', 'terminal'), false); // no lo posee
  assert.equal(buy(s, 'freeze').ok, true);
  assert.equal(buy(s, 'freeze').ok, true);
  assert.equal(s.streak.freezes, 3);
  assert.equal(buy(s, 'freeze').ok, false); // máximo 3
  assert.equal(buy(s, 'avatars', '🦊').ok, true);
  assert.equal(equip(s, 'avatars', '🦊'), true);
  assert.equal(s.settings.avatar, '🦊');
});

test('logros: se entregan una sola vez con premio', () => {
  const s = fresh();
  s.stats.lessons = 1;
  const got = checkAchievements(s, '2026-12-03');
  assert.ok(got.some((a) => a.id === 'first-lesson'));
  assert.equal(s.coins, 10);
  assert.ok(s.xp >= 20);
  assert.equal(checkAchievements(s, '2026-12-03').length, 0);
});

test('los ids de logros son únicos y las tiendas coherentes', () => {
  const ids = ACHIEVEMENTS.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(SHOP.themes.every((t) => t.price > 0));
});
