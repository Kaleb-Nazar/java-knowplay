// Fechas locales "YYYY-MM-DD". Nunca usar toISOString(): devuelve UTC y en CDMX
// (UTC-6) a partir de las 18:00 ya marcaría el día siguiente.

const pad = (n) => String(n).padStart(2, '0');

export function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0); // mediodía: evita saltos por horario de verano
}

export function addDays(key, n) {
  const d = parseKey(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

// Días de diferencia (b - a), sin errores por cambios de horario.
export function diffDays(a, b) {
  const da = parseKey(a);
  const db = parseKey(b);
  const ua = Date.UTC(da.getFullYear(), da.getMonth(), da.getDate());
  const ub = Date.UTC(db.getFullYear(), db.getMonth(), db.getDate());
  return Math.round((ub - ua) / 86400000);
}

export function isInRange(key, from, to) {
  return key >= from && key <= to; // las claves ISO se comparan bien como texto
}

const DOW = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function prettyDate(key) {
  const d = parseKey(key);
  return `${DOW[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function dayOfWeek(key) {
  return parseKey(key).getDay(); // 0 = domingo
}
