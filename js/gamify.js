// Mecánicas de juego: XP, niveles, racha, logros, misiones diarias, cofres y tienda.
// Todas las funciones reciben el `state` y lo modifican (se llaman dentro de store.mutate).

import { addDays } from './dates.js';
import { isVacationDay } from './plan.js';
import { MASTERED_BOX } from './srs.js';

// ---------- XP y niveles ----------

export const XP = {
  card: 2, // leer una tarjeta por primera vez
  correct: 6,
  firstTry: 2, // acertar algo que veías por primera vez
  wrong: 1, // intentar también suma
  review: 4, // acierto en repaso
  bugBonus: 3,
  lessonDone: 25,
  perfect: 15, // lección sin errores
  bossPass: 100,
  bossRepeat: 40,
  pc: 40, // reto para la compu
  route: 60, // ruta del día completa
  mission: 15,
};

// XP acumulado necesario para llegar al nivel `lvl`.
export const levelStart = (lvl) => Math.round(60 * Math.pow(Math.max(0, lvl - 1), 1.5));

const TITLES = [
  [1, 'Grano de café'],
  [3, 'Aprendiz de la JVM'],
  [5, 'Compilador novato'],
  [8, 'Cazador de bugs'],
  [12, 'Dev junior'],
  [16, 'Domador de Streams'],
  [20, 'Jinete de Spring'],
  [25, 'Guardián de la seguridad'],
  [30, 'Arquitecto de sistemas'],
];

export function levelInfo(xp) {
  let level = 1;
  while (xp >= levelStart(level + 1)) level++;
  const start = levelStart(level);
  const next = levelStart(level + 1);
  let title = TITLES[0][1];
  for (const [l, t] of TITLES) if (level >= l) title = t;
  return { level, into: xp - start, need: next - start, pct: Math.round(((xp - start) / (next - start)) * 100), title };
}

export function dayRec(state, today) {
  if (!state.days[today]) {
    state.days[today] = { xp: 0, lessons: 0, answers: 0, correct: 0, reviews: 0, bugs: 0, combo: 0, cards: 0 };
  }
  return state.days[today];
}

// Suma XP, sube de nivel si toca y actualiza la racha.
export function awardXp(state, today, amount) {
  const before = levelInfo(state.xp).level;
  state.xp += amount;
  dayRec(state, today).xp += amount;
  const after = levelInfo(state.xp).level;
  const streak = touchStreak(state, today);
  return { xp: amount, leveledUp: after > before, level: after, streak };
}

export function awardCoins(state, amount) {
  state.coins += amount;
}

// ---------- Racha ----------

// Días sin actividad (que no sean de vacaciones) entre `last` y `today`, sin contar ninguno de los dos.
export function missedDays(settings, last, today) {
  let n = 0;
  for (let d = addDays(last, 1); d < today; d = addDays(d, 1)) {
    if (!isVacationDay(settings, d)) n++;
  }
  return n;
}

// Se llama tras ganar XP. Si hoy alcanzas la meta diaria, suma el día a la racha.
export function touchStreak(state, today) {
  const st = state.streak;
  const day = state.days[today];
  if (!day || day.xp < state.settings.dailyGoal) return null;
  if (st.last === today) return null;
  if (st.last && st.last > today) return null; // reloj del teléfono movido hacia atrás

  const note = { extended: true };
  if (!st.last) {
    st.count = 1;
  } else {
    const missing = missedDays(state.settings, st.last, today);
    if (missing === 0) {
      st.count += 1;
    } else if (st.freezes >= missing) {
      st.freezes -= missing;
      st.count += 1;
      note.freezeUsed = missing;
    } else {
      note.broke = st.count;
      st.count = 1;
    }
  }
  st.last = today;
  st.best = Math.max(st.best, st.count);
  return note;
}

// Estado de la racha para mostrarla en pantalla: none | done | risk | lost
export function streakStatus(state, today) {
  const st = state.streak;
  if (!st.last) return { state: 'none', count: 0 };
  if (st.last === today) return { state: 'done', count: st.count };
  if (st.last > today) return { state: 'done', count: st.count };
  const missing = missedDays(state.settings, st.last, today);
  if (missing === 0) return { state: 'risk', count: st.count };
  if (st.freezes >= missing) return { state: 'risk', count: st.count, freezeNeeded: missing };
  return { state: 'lost', count: 0 };
}

// ---------- Logros ----------

function masteredCount(state) {
  return Object.values(state.items).filter((it) => it.box >= MASTERED_BOX).length;
}

function pcDone(state) {
  return Object.values(state.pc).filter((x) => x.done).length;
}

// [id, icono, nombre, descripción, condición(state, ctx), premio XP, premio monedas]
const A = [
  ['first-lesson', '🌱', 'Primer paso', 'Completa tu primera lección', (s) => s.stats.lessons >= 1, 20, 10],
  ['lessons-5', '📖', 'Estudiante', 'Completa 5 lecciones', (s) => s.stats.lessons >= 5, 40, 15],
  ['lessons-15', '📚', 'Devorador de lecciones', 'Completa 15 lecciones', (s) => s.stats.lessons >= 15, 80, 30],
  ['lessons-40', '🎓', 'Rata de biblioteca', 'Completa 40 lecciones', (s) => s.stats.lessons >= 40, 150, 60],
  ['correct-50', '🎯', 'Buen ojo', '50 respuestas correctas', (s) => s.stats.correct >= 50, 30, 10],
  ['correct-250', '🏹', 'Francotirador', '250 respuestas correctas', (s) => s.stats.correct >= 250, 80, 30],
  ['correct-1000', '💯', 'Mil aciertos', '1000 respuestas correctas', (s) => s.stats.correct >= 1000, 250, 100],
  ['streak-3', '🔥', 'Calentando', 'Racha de 3 días', (s) => s.streak.best >= 3, 30, 10],
  ['streak-7', '🔥', 'Una semana en llamas', 'Racha de 7 días', (s) => s.streak.best >= 7, 80, 30],
  ['streak-14', '🌋', 'Dos semanas seguidas', 'Racha de 14 días', (s) => s.streak.best >= 14, 150, 60],
  ['streak-30', '☄️', 'Un mes sin parar', 'Racha de 30 días', (s) => s.streak.best >= 30, 300, 120],
  ['streak-60', '🌟', 'Leyenda de la constancia', 'Racha de 60 días', (s) => s.streak.best >= 60, 500, 200],
  ['combo-5', '⚡', 'En racha', '5 aciertos seguidos', (s) => s.stats.maxCombo >= 5, 20, 5],
  ['combo-10', '⚡', 'Imparable', '10 aciertos seguidos', (s) => s.stats.maxCombo >= 10, 50, 20],
  ['combo-20', '🌩️', 'Máquina', '20 aciertos seguidos', (s) => s.stats.maxCombo >= 20, 120, 50],
  ['perfect-1', '✨', 'Sin errores', 'Termina una lección sin fallar', (s) => s.stats.perfectLessons >= 1, 25, 10],
  ['perfect-5', '💎', 'Perfeccionista', '5 lecciones perfectas', (s) => s.stats.perfectLessons >= 5, 100, 40],
  ['bug-5', '🐛', 'Cazabichos', 'Encuentra 5 bugs', (s) => s.stats.bugs >= 5, 30, 10],
  ['bug-25', '🕷️', 'Exterminador', 'Encuentra 25 bugs', (s) => s.stats.bugs >= 25, 100, 40],
  ['boss-1', '👹', 'Jefe vencido', 'Vence a tu primer jefe de módulo', (s) => s.stats.bossPasses >= 1, 100, 40],
  ['boss-3', '🏰', 'Rompemuros', 'Vence a 3 jefes', (s) => s.stats.bossPasses >= 3, 200, 80],
  ['mastered-20', '🐘', 'Memoria de elefante', 'Domina 20 ejercicios', (s) => masteredCount(s) >= 20, 60, 20],
  ['mastered-100', '🧠', 'Cerebro de acero', 'Domina 100 ejercicios', (s) => masteredCount(s) >= 100, 200, 80],
  ['review-50', '🔁', 'Repasador', 'Haz 50 repasos', (s) => s.stats.reviews >= 50, 60, 20],
  ['route-1', '🗺️', 'Día solo app', 'Completa una ruta del día', (s) => s.stats.routes >= 1, 50, 20],
  ['route-5', '🧭', 'Explorador', 'Completa 5 rutas del día', (s) => s.stats.routes >= 5, 150, 60],
  ['pc-1', '💻', 'Manos a la obra', 'Completa un reto para la compu', (s) => pcDone(s) >= 1, 60, 25],
  ['pc-5', '🛠️', 'Constructor', 'Completa 5 retos para la compu', (s) => pcDone(s) >= 5, 200, 80],
  ['level-5', '⭐', 'Nivel 5', 'Llega al nivel 5', (s, c) => c.level >= 5, 50, 20],
  ['level-10', '🌟', 'Nivel 10', 'Llega al nivel 10', (s, c) => c.level >= 10, 100, 40],
  ['level-20', '🏅', 'Nivel 20', 'Llega al nivel 20', (s, c) => c.level >= 20, 250, 100],
  ['backup-1', '💾', 'Precavido', 'Haz tu primer respaldo', (s) => !!s.settings.lastBackup, 20, 10],
  ['xp-1000', '🚀', '1000 XP', 'Suma 1000 XP', (s) => s.xp >= 1000, 0, 25],
  ['xp-5000', '🛸', '5000 XP', 'Suma 5000 XP', (s) => s.xp >= 5000, 0, 100],
];

export const ACHIEVEMENTS = A.map(([id, icon, name, desc, check, xp, coins]) => ({ id, icon, name, desc, check, xp, coins }));

// Revisa logros nuevos, entrega los premios y devuelve la lista de los desbloqueados.
export function checkAchievements(state, today) {
  const unlocked = [];
  for (let pass = 0; pass < 3; pass++) {
    const ctx = { level: levelInfo(state.xp).level };
    let found = false;
    for (const a of ACHIEVEMENTS) {
      if (state.achievements[a.id]) continue;
      if (a.check(state, ctx)) {
        state.achievements[a.id] = today;
        if (a.xp) awardXp(state, today, a.xp);
        if (a.coins) awardCoins(state, a.coins);
        unlocked.push(a);
        found = true;
      }
    }
    if (!found) break;
  }
  return unlocked;
}

// ---------- Misiones diarias ----------

const POOL = [
  { id: 'lessons', metric: 'lessons', targets: [1, 2], text: (n) => `Completa ${n} lección${n > 1 ? 'es' : ''}` },
  { id: 'correct', metric: 'correct', targets: [12, 20, 30], text: (n) => `Acierta ${n} ejercicios` },
  { id: 'reviews', metric: 'reviews', targets: [8, 12], text: (n) => `Repasa ${n} ejercicios` },
  { id: 'bugs', metric: 'bugs', targets: [2, 3], text: (n) => `Caza ${n} bugs` },
  { id: 'combo', metric: 'combo', targets: [5, 7], text: (n) => `Logra ${n} aciertos seguidos` },
  { id: 'cards', metric: 'cards', targets: [10, 16], text: (n) => `Lee ${n} tarjetas de lecciones` },
  { id: 'xp', metric: 'xp', targets: [80, 120], text: (n) => `Gana ${n} XP hoy` },
];

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Las 3 misiones del día: siempre las mismas para una fecha dada.
export function missionsFor(today) {
  const rnd = mulberry32(hashSeed(today));
  const pool = [...POOL];
  const chosen = [];
  while (chosen.length < 3) {
    const i = Math.floor(rnd() * pool.length);
    const [m] = pool.splice(i, 1);
    const target = m.targets[Math.floor(rnd() * m.targets.length)];
    chosen.push({ id: m.id, metric: m.metric, target, text: m.text(target) });
  }
  return chosen;
}

export function missionProgress(state, today, mission) {
  const d = state.days[today];
  const value = d ? d[mission.metric] || 0 : 0;
  return { value: Math.min(value, mission.target), done: value >= mission.target };
}

function missionRec(state, today) {
  if (!state.missions[today]) state.missions[today] = { claimed: [], chest: false };
  return state.missions[today];
}

export function missionStatus(state, today) {
  const rec = state.missions[today] || { claimed: [], chest: false };
  const list = missionsFor(today).map((m) => ({
    ...m,
    ...missionProgress(state, today, m),
    claimed: rec.claimed.includes(m.id),
  }));
  const allClaimed = list.every((m) => m.claimed);
  return { list, allClaimed, chestOpened: rec.chest };
}

export function claimMission(state, today, id) {
  const m = missionsFor(today).find((x) => x.id === id);
  const rec = missionRec(state, today);
  if (!m || rec.claimed.includes(id) || !missionProgress(state, today, m).done) return null;
  rec.claimed.push(id);
  awardCoins(state, 5);
  return awardXp(state, today, XP.mission);
}

// Cofre sorpresa: se abre una vez al día al reclamar las 3 misiones.
export function openChest(state, today, rnd = Math.random) {
  const rec = missionRec(state, today);
  return grantChest(state, today, rnd, () => {
    if (rec.chest) return false;
    if (!missionStatus(state, today).allClaimed) return false;
    rec.chest = true;
    return true;
  });
}

// Cofre extra (por jefes o rutas), sin condiciones de misiones.
export function grantChest(state, today, rnd = Math.random, gate = () => true) {
  if (!gate()) return null;
  const coins = 15 + Math.floor(rnd() * 31); // 15-45
  const xp = 10 + Math.floor(rnd() * 31); // 10-40
  const reward = { coins, xp, freeze: false };
  awardCoins(state, coins);
  awardXp(state, today, xp);
  if (rnd() < 0.1 && state.streak.freezes < SHOP.freeze.max) {
    state.streak.freezes += 1;
    reward.freeze = true;
  }
  state.stats.chests += 1;
  return reward;
}

// ---------- Tienda ----------

export const SHOP = {
  freeze: { id: 'freeze', name: 'Escudo de racha', emoji: '🛡️', price: 60, max: 3, desc: 'Protege tu racha un día que no puedas jugar.' },
  themes: [
    { id: 'sunset', name: 'Atardecer', emoji: '🌇', price: 120, desc: 'Morados y naranja cálido.' },
    { id: 'forest', name: 'Bosque', emoji: '🌲', price: 120, desc: 'Verdes tranquilos para los ojos.' },
    { id: 'terminal', name: 'Terminal', emoji: '🖥️', price: 150, desc: 'Verde sobre negro, letra de consola.' },
  ],
  avatars: [
    { id: '🦊', name: 'Zorro', price: 40 },
    { id: '🐼', name: 'Panda', price: 40 },
    { id: '🦉', name: 'Búho', price: 50 },
    { id: '🤖', name: 'Robot', price: 60 },
    { id: '🧙', name: 'Mago', price: 70 },
    { id: '🐉', name: 'Dragón', price: 90 },
    { id: '🚀', name: 'Cohete', price: 90 },
  ],
  titles: [
    { id: 'Dueño del heap', name: 'Dueño del heap', price: 80 },
    { id: 'Maestro del GC', name: 'Maestro del GC', price: 100 },
    { id: 'Terror de los NullPointer', name: 'Terror de los NullPointer', price: 120 },
    { id: 'Spring Rider', name: 'Spring Rider', price: 150 },
  ],
};

// kind: 'freeze' | 'themes' | 'avatars' | 'titles'. Devuelve { ok, error? }.
export function buy(state, kind, id) {
  if (kind === 'freeze') {
    const item = SHOP.freeze;
    if (state.streak.freezes >= item.max) return { ok: false, error: `Ya tienes el máximo (${item.max}).` };
    if (state.coins < item.price) return { ok: false, error: 'No te alcanzan los bytes.' };
    state.coins -= item.price;
    state.streak.freezes += 1;
    return { ok: true };
  }
  const item = SHOP[kind]?.find((x) => x.id === id);
  if (!item) return { ok: false, error: 'Artículo no encontrado.' };
  if (state.inventory[kind].includes(id)) return { ok: false, error: 'Ya lo tienes.' };
  if (state.coins < item.price) return { ok: false, error: 'No te alcanzan los bytes.' };
  state.coins -= item.price;
  state.inventory[kind].push(id);
  return { ok: true };
}

// Equipar algo que ya posees.
export function equip(state, kind, id) {
  if (kind === 'themes' && state.inventory.themes.includes(id)) state.settings.theme = id;
  else if (kind === 'avatars' && state.inventory.avatars.includes(id)) state.settings.avatar = id;
  else if (kind === 'titles' && (id === '' || state.inventory.titles.includes(id))) state.settings.title = id;
  else return false;
  return true;
}
