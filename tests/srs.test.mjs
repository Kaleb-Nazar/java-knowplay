import { test } from 'node:test';
import assert from 'node:assert/strict';
import { grade, dueIds, summary, weakIds, isMastered, INTERVALS, MASTERED_BOX } from '../js/srs.js';

const D = '2026-12-03';

test('un acierto nuevo sube a la caja 1 y vuelve mañana', () => {
  const it = grade(undefined, true, D);
  assert.equal(it.box, 1);
  assert.equal(it.due, '2026-12-04');
  assert.equal(it.seen, 1);
  assert.equal(it.right, 1);
});

test('los aciertos seguidos espacian cada vez más el repaso', () => {
  let it = undefined;
  let day = D;
  const gaps = [];
  for (let i = 0; i < 5; i++) {
    it = grade(it, true, day);
    gaps.push(INTERVALS[it.box]);
    day = it.due;
  }
  assert.deepEqual(gaps, [1, 2, 4, 8, 16]);
});

test('un fallo en algo nuevo lo regresa a la caja 0 para hoy', () => {
  const it = grade(grade(undefined, true, D), false, D);
  assert.equal(it.box, 0);
  assert.equal(it.due, D);
  assert.equal(it.wrong, 1);
});

test('un fallo en algo dominado baja solo 2 cajas', () => {
  const mastered = { box: 5, due: D, seen: 9, right: 9, wrong: 0, last: D };
  const it = grade(mastered, false, D);
  assert.equal(it.box, 3);
});

test('la caja máxima no se pasa', () => {
  let it = { box: 6, due: D, seen: 1, right: 1, wrong: 0, last: D };
  it = grade(it, true, D);
  assert.equal(it.box, 6);
});

test('dueIds ordena por atraso y luego por caja, e ignora lo no visto', () => {
  const items = {
    a: { box: 2, due: '2026-12-01', seen: 3 },
    b: { box: 0, due: '2026-12-01', seen: 1 },
    c: { box: 1, due: '2026-11-28', seen: 2 },
    d: { box: 3, due: '2026-12-10', seen: 4 },
    e: { box: 0, due: '2026-12-01', seen: 0 },
  };
  assert.deepEqual(dueIds(items, D), ['c', 'b', 'a']);
});

test('summary y weakIds', () => {
  const items = {
    a: { box: MASTERED_BOX, due: '2027-01-01', seen: 5, right: 5, wrong: 0 },
    b: { box: 1, due: D, seen: 2, right: 1, wrong: 1 },
    c: { box: 0, due: D, seen: 3, right: 0, wrong: 3 },
  };
  assert.deepEqual(summary(items, D), { learning: 2, mastered: 1, due: 2, total: 3 });
  assert.ok(isMastered(items.a));
  assert.deepEqual(weakIds(items), ['c', 'b']);
});
