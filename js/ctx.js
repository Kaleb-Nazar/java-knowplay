// Contexto compartido de la app (catálogo cargado) y atajos.

import { dateKey } from './dates.js';
import { getState, mutate } from './store.js';
import { weekInfo, currentWeek } from './plan.js';

export const ctx = { catalog: null, updateReg: null };

export const today = () => dateKey();
export const state = () => getState();
export const week = () => currentWeek(getState().settings, today());
export const weekStatus = () => weekInfo(getState().settings, today());

// Atajo: ejecuta una acción del motor con la fecha de hoy y devuelve su resultado.
export function act(fn) {
  return mutate((s) => fn(s, today()));
}
