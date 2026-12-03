import { test } from 'node:test';
import assert from 'node:assert/strict';
import { weekInfo, currentWeek, isVacationDay, activeDaysBetween, estimatedEnd, TOTAL_WEEKS } from '../js/plan.js';
import { defaultState } from '../js/state.js';

const S = defaultState('2026-12-03').settings; // inicio 30 nov, vacaciones 24 dic - 3 ene

test('antes de la fecha de inicio', () => {
  const w = weekInfo(S, '2026-11-27');
  assert.equal(w.status, 'before');
  assert.equal(w.daysToStart, 3);
  assert.equal(currentWeek(S, '2026-11-27'), 1);
});

test('semanas 1 y 2', () => {
  assert.deepEqual(weekInfo(S, '2026-11-30'), { week: 1, status: 'active', dayInWeek: 1, daysToStart: 0 });
  assert.equal(weekInfo(S, '2026-12-06').week, 1);
  assert.equal(weekInfo(S, '2026-12-06').dayInWeek, 7);
  assert.equal(weekInfo(S, '2026-12-07').week, 2);
});

test('vacaciones: no avanzan las semanas', () => {
  assert.equal(isVacationDay(S, '2026-12-24'), true);
  assert.equal(isVacationDay(S, '2027-01-03'), true);
  assert.equal(isVacationDay(S, '2027-01-04'), false);
  assert.equal(weekInfo(S, '2026-12-30').status, 'vacation');
  // 24 días activos (30 nov - 23 dic) => semana 4, día 4 al volver
  const back = weekInfo(S, '2027-01-04');
  assert.equal(back.week, 4);
  assert.equal(back.dayInWeek, 4);
  assert.equal(activeDaysBetween(S, '2026-11-30', '2027-01-04'), 24);
});

test('el plan termina tras 13 semanas activas', () => {
  const end = estimatedEnd(S);
  assert.equal(isVacationDay(S, end), false);
  assert.equal(weekInfo(S, end).status, 'active');
  assert.equal(weekInfo(S, end).week, TOTAL_WEEKS);
  assert.equal(weekInfo(S, '2027-12-01').status, 'finished');
});
