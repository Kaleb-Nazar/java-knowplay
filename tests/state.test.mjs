import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, migrate, makeBackup, validateBackup, STATE_VERSION, APP_ID } from '../js/state.js';

test('defaultState trae todo lo necesario', () => {
  const s = defaultState('2026-12-03');
  assert.equal(s.v, STATE_VERSION);
  assert.equal(s.xp, 0);
  assert.equal(s.settings.startDate, '2026-11-30');
  assert.deepEqual(s.settings.vacation, [{ from: '2026-12-24', to: '2027-01-03' }]);
  assert.equal(s.streak.freezes, 1);
});

test('migrate rellena campos nuevos sin pisar el progreso', () => {
  const old = { v: 1, xp: 321, streak: { count: 4 }, settings: { name: 'Kaleb' } };
  const s = migrate(old, '2026-12-03');
  assert.equal(s.xp, 321);
  assert.equal(s.streak.count, 4);
  assert.equal(s.streak.best, 0); // campo nuevo con valor por defecto
  assert.equal(s.settings.name, 'Kaleb');
  assert.equal(s.settings.theme, 'midnight');
  assert.deepEqual(s.inventory.themes, ['midnight']);
  assert.ok(typeof s.stats.chests === 'number');
});

test('migrate con basura devuelve estado limpio', () => {
  assert.equal(migrate(null).xp, 0);
  assert.equal(migrate('hola').xp, 0);
  assert.equal(migrate([1, 2]).xp, 0);
});

test('los valores por defecto no se comparten entre estados', () => {
  const a = migrate({}, '2026-12-03');
  const b = migrate({}, '2026-12-03');
  a.inventory.themes.push('forest');
  assert.deepEqual(b.inventory.themes, ['midnight']);
});

test('respaldo: ida y vuelta conserva el progreso', () => {
  const s = defaultState('2026-12-03');
  s.xp = 999;
  s.items['m01-l01:0'] = { box: 3, due: '2026-12-10', seen: 4, right: 3, wrong: 1, last: '2026-12-03' };
  const backup = makeBackup(s);
  assert.equal(backup.app, APP_ID);
  const res = validateBackup(JSON.parse(JSON.stringify(backup)));
  assert.ok(res.ok);
  assert.equal(res.state.xp, 999);
  assert.equal(res.state.items['m01-l01:0'].box, 3);
});

test('respaldo: rechaza archivos ajenos o dañados', () => {
  assert.equal(validateBackup(null).ok, false);
  assert.equal(validateBackup({ app: 'otra-app', version: 1, state: {} }).ok, false);
  assert.equal(validateBackup({ app: APP_ID, version: 1 }).ok, false);
  assert.equal(validateBackup({ app: APP_ID, version: 1, state: { xp: 'mucho' } }).ok, false);
  assert.equal(validateBackup({ app: APP_ID, version: 99, state: defaultState() }).ok, false);
});
