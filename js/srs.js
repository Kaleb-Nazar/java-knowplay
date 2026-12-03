// Repaso espaciado (cajas de Leitner). Cada ejercicio vive en una "caja" 0-6.
// Si lo aciertas sube de caja y tarda más en volver; si fallas, vuelve hoy mismo a la caja baja.

import { addDays } from './dates.js';

export const INTERVALS = [0, 1, 2, 4, 8, 16, 32]; // días de espera según la caja
export const MAX_BOX = INTERVALS.length - 1;
export const MASTERED_BOX = 4; // desde aquí se considera "dominado"

export function newItem(today) {
  return { box: 0, due: today, seen: 0, right: 0, wrong: 0, last: null };
}

export function grade(item, correct, today) {
  const it = { ...(item || newItem(today)) };
  it.seen += 1;
  it.last = today;
  if (correct) {
    it.right += 1;
    it.box = Math.min(it.box + 1, MAX_BOX);
    it.due = addDays(today, INTERVALS[it.box]);
  } else {
    it.wrong += 1;
    // Un fallo en algo ya dominado solo baja un poco; en lo nuevo, vuelve al inicio.
    it.box = it.box >= MASTERED_BOX ? it.box - 2 : 0;
    it.due = today;
  }
  return it;
}

export const isMastered = (item) => !!item && item.box >= MASTERED_BOX;

// Ids pendientes de repasar (due <= hoy), primero los más atrasados y de caja más baja.
export function dueIds(items, today) {
  return Object.entries(items)
    .filter(([, it]) => it.seen > 0 && it.due <= today)
    .sort((a, b) => (a[1].due === b[1].due ? a[1].box - b[1].box : a[1].due < b[1].due ? -1 : 1))
    .map(([id]) => id);
}

export function summary(items, today) {
  let learning = 0;
  let mastered = 0;
  let due = 0;
  for (const it of Object.values(items)) {
    if (it.seen === 0) continue;
    if (isMastered(it)) mastered++;
    else learning++;
    if (it.due <= today) due++;
  }
  return { learning, mastered, due, total: learning + mastered };
}

// "Débiles": ejercicios que has fallado y que aún no dominas (caja baja o más fallos que aciertos).
export function weakIds(items) {
  return Object.entries(items)
    .filter(([, it]) => it.seen > 0 && it.wrong > 0 && (it.box <= 2 || it.wrong >= it.right))
    .sort((a, b) => b[1].wrong - a[1].wrong || a[1].box - b[1].box)
    .map(([id]) => id);
}
