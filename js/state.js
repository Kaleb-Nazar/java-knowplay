// Estado del juego: forma, valores por defecto, migraciones y validación de respaldos.
// Es lógica pura (sin IndexedDB ni DOM) para poder probarla con Node.

import { dateKey } from './dates.js';

export const STATE_VERSION = 1;
export const APP_ID = 'java-knowplay';

export function defaultState(today = dateKey()) {
  return {
    v: STATE_VERSION,
    createdAt: today,
    updatedAt: 0,
    settings: {
      name: '',
      startDate: '2026-11-30',
      vacation: [{ from: '2026-12-24', to: '2027-01-03' }],
      theme: 'midnight',
      avatar: '☕',
      title: '',
      dailyGoal: 30, // XP mínimos para que el día cuente en la racha
      routeIntensity: 'normal', // light | normal | intense: tamaño de la "ruta del día"
      lastBackup: null,
      backupNagDays: 7,
    },
    xp: 0,
    coins: 0,
    streak: { count: 0, best: 0, last: null, freezes: 1 },
    days: {}, // 'YYYY-MM-DD' -> { xp, lessons, answers, correct, reviews, bugs, combo, cards }
    lessons: {}, // lessonId -> { cards, done, doneAt, best }
    items: {}, // exerciseId -> { box, due, seen, right, wrong, last }
    achievements: {}, // id -> fecha
    missions: {}, // fecha -> { claimed: [ids], chest: bool }
    bosses: {}, // moduleId -> { best, passed, tries, at }
    pc: {}, // retos para la compu: id -> { done, at }
    route: {}, // fecha -> { done: [bloques], claimed: bool }
    inventory: { themes: ['midnight'], avatars: ['☕'], titles: [] },
    stats: {
      answers: 0,
      correct: 0,
      lessons: 0,
      reviews: 0,
      bugs: 0,
      perfectLessons: 0,
      bossPasses: 0,
      routes: 0,
      maxCombo: 0,
      chests: 0,
    },
  };
}

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);

// Rellena lo que falte con los valores por defecto sin pisar lo que ya existe.
function fill(target, defaults) {
  for (const key of Object.keys(defaults)) {
    if (!(key in target)) {
      target[key] = structuredCloneSafe(defaults[key]);
    } else if (isObj(defaults[key]) && isObj(target[key]) && Object.keys(defaults[key]).length) {
      // Los mapas dinámicos (days, items...) empiezan vacíos, por eso no se recorren.
      fill(target[key], defaults[key]);
    }
  }
  return target;
}

function structuredCloneSafe(x) {
  return JSON.parse(JSON.stringify(x));
}

export function migrate(raw, today = dateKey()) {
  const base = defaultState(today);
  if (!isObj(raw)) return base;
  const s = fill(raw, base);
  // Aquí se irán añadiendo migraciones: if (s.v < 2) { ... s.v = 2; }
  s.v = STATE_VERSION;
  return s;
}

export function makeBackup(state, now = new Date()) {
  return {
    app: APP_ID,
    version: STATE_VERSION,
    exportedAt: now.toISOString(),
    state,
  };
}

// Devuelve { ok:true, state } o { ok:false, error }.
export function validateBackup(obj) {
  if (!isObj(obj)) return { ok: false, error: 'El archivo no es un respaldo válido.' };
  if (obj.app !== APP_ID) return { ok: false, error: 'Este archivo no es un respaldo de Java KnowPlay.' };
  if (!isObj(obj.state)) return { ok: false, error: 'El respaldo no contiene datos de progreso.' };
  if (typeof obj.version !== 'number' || obj.version > STATE_VERSION) {
    return { ok: false, error: 'El respaldo es de una versión más nueva de la app. Actualiza la app e inténtalo de nuevo.' };
  }
  const s = obj.state;
  if (typeof s.xp !== 'number' || !isObj(s.settings) || !isObj(s.items) || !isObj(s.lessons)) {
    return { ok: false, error: 'El respaldo está incompleto o dañado.' };
  }
  return { ok: true, state: migrate(structuredCloneSafe(s)) };
}
