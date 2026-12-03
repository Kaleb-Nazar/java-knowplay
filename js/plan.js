// Calendario del plan: en qué semana vas, con pausa de vacaciones que no rompe la racha.

import { addDays, diffDays, isInRange } from './dates.js';

export const TOTAL_WEEKS = 13;

export function isVacationDay(settings, key) {
  return (settings.vacation || []).some((v) => isInRange(key, v.from, v.to));
}

// Días que NO son de vacaciones en [from, to) (to no incluido).
export function activeDaysBetween(settings, from, to) {
  let n = 0;
  const total = diffDays(from, to);
  for (let i = 0; i < total; i++) {
    if (!isVacationDay(settings, addDays(from, i))) n++;
  }
  return n;
}

// Devuelve { week, status, dayInWeek, daysToStart }
// status: 'before' (aún no empieza), 'active', 'vacation', 'finished'
export function weekInfo(settings, today) {
  if (today < settings.startDate) {
    return { week: 0, status: 'before', dayInWeek: 0, daysToStart: diffDays(today, settings.startDate) };
  }
  const elapsed = activeDaysBetween(settings, settings.startDate, today);
  const rawWeek = Math.floor(elapsed / 7) + 1;
  const vacation = isVacationDay(settings, today);
  if (rawWeek > TOTAL_WEEKS) {
    return { week: TOTAL_WEEKS, status: 'finished', dayInWeek: 7, daysToStart: 0 };
  }
  return {
    week: rawWeek,
    status: vacation ? 'vacation' : 'active',
    dayInWeek: (elapsed % 7) + 1,
    daysToStart: 0,
  };
}

export function currentWeek(settings, today) {
  const info = weekInfo(settings, today);
  return info.status === 'before' ? 1 : info.week;
}

// Módulos que corresponden a una semana (los extras no tienen semana fija).
export function modulesForWeek(modules, week) {
  return modules.filter((m) => m.weeks?.includes(week));
}

// Fecha estimada de fin del plan (saltando vacaciones).
export function estimatedEnd(settings) {
  let remaining = TOTAL_WEEKS * 7;
  let day = settings.startDate;
  while (remaining > 0) {
    if (!isVacationDay(settings, day)) remaining--;
    if (remaining > 0) day = addDays(day, 1);
  }
  return day;
}
