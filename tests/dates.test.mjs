import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dateKey, parseKey, addDays, diffDays, isInRange, prettyDate } from '../js/dates.js';

test('dateKey usa la fecha local, no UTC', () => {
  // 22:30 hora local: en UTC-6 ya sería el día siguiente en UTC
  const d = new Date(2026, 11, 3, 22, 30);
  assert.equal(dateKey(d), '2026-12-03');
});

test('parseKey y dateKey son inversos', () => {
  assert.equal(dateKey(parseKey('2027-01-03')), '2027-01-03');
});

test('addDays cruza meses y años', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(addDays('2026-12-03', 0), '2026-12-03');
});

test('diffDays cuenta días completos', () => {
  assert.equal(diffDays('2026-12-03', '2026-12-04'), 1);
  assert.equal(diffDays('2026-12-24', '2027-01-03'), 10);
  assert.equal(diffDays('2026-12-04', '2026-12-03'), -1);
  assert.equal(diffDays('2026-03-07', '2026-03-09'), 2); // cerca de cambios de horario
});

test('isInRange es inclusivo', () => {
  assert.ok(isInRange('2026-12-24', '2026-12-24', '2027-01-03'));
  assert.ok(isInRange('2027-01-03', '2026-12-24', '2027-01-03'));
  assert.ok(!isInRange('2027-01-04', '2026-12-24', '2027-01-03'));
});

test('prettyDate', () => {
  assert.equal(prettyDate('2026-12-03'), 'jue 3 dic');
});
