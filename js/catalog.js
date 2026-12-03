// Catálogo: une el temario (módulos) con las lecciones y ejercicios disponibles.
// Es lógica pura: recibe los datos ya cargados, así se puede probar con Node.

// curriculum: lista de módulos (content/curriculum.js)
// contents:   { m01: { lessons: [...] }, ... } solo de los módulos que ya tienen contenido
export function buildCatalog(curriculum, contents) {
  const lessonById = new Map();
  const exerciseById = new Map();

  const modules = curriculum.map((meta) => {
    const content = contents[meta.id];
    let lessons;
    if (content) {
      lessons = content.lessons.map((raw) => {
        const lesson = { ...raw, moduleId: meta.id, soon: false };
        lesson.exercises = (raw.exercises || []).map((ex, i) => ({
          ...ex,
          id: `${raw.id}:${ex.id ?? i}`,
          lessonId: raw.id,
          moduleId: meta.id,
        }));
        lesson.exercises.forEach((ex) => exerciseById.set(ex.id, ex));
        lessonById.set(lesson.id, lesson);
        return lesson;
      });
    } else {
      lessons = (meta.outline || []).map((o) => ({
        id: o.id,
        title: o.title,
        moduleId: meta.id,
        soon: true,
        cards: [],
        exercises: [],
        minutes: 0,
      }));
      lessons.forEach((l) => lessonById.set(l.id, l));
    }
    return { ...meta, available: !!content, lessons, boss: content?.boss || null };
  });

  return { modules, lessonById, exerciseById };
}

export const getModule = (catalog, id) => catalog.modules.find((m) => m.id === id);

export function lessonState(state, lessonId) {
  return state.lessons[lessonId] || { cards: 0, done: false };
}

export function lessonStatus(state, lesson) {
  if (lesson.soon) return 'soon';
  const ls = state.lessons[lesson.id];
  if (ls?.done) return 'done';
  if (ls?.cards > 0) return 'started';
  return 'new';
}

export function moduleProgress(catalog, state, mod) {
  const real = mod.lessons.filter((l) => !l.soon);
  const done = real.filter((l) => state.lessons[l.id]?.done).length;
  return { done, total: mod.lessons.length, real: real.length, pct: real.length ? Math.round((done / real.length) * 100) : 0 };
}

// Lecciones con las que ya has interactuado (empezadas o terminadas).
export function seenLessons(catalog, state) {
  return [...catalog.lessonById.values()].filter((l) => !l.soon && (state.lessons[l.id]?.cards > 0 || state.lessons[l.id]?.done));
}

// Cola de lecciones pendientes en orden de prioridad:
//   1) las de tu semana  2) las atrasadas de semanas pasadas  3) las que te adelantan (y los extras)
// Cada entrada: { lesson, module, tag: 'week' | 'behind' | 'ahead' }
export function lessonQueue(catalog, state, week) {
  const open = (l) => !l.soon && !state.lessons[l.id]?.done;
  const mods = catalog.modules.filter((m) => m.available);
  const first = (m) => m.weeks?.[0] ?? 99;
  const byWeek = [...mods].sort((a, b) => first(a) - first(b));
  const tagOf = (m) => {
    if (m.weeks?.includes(week)) return 'week';
    if (m.weeks?.length && first(m) < week) return 'behind';
    return 'ahead';
  };
  const order = { week: 0, behind: 1, ahead: 2 };
  const queue = [];
  for (const m of byWeek) {
    const tag = tagOf(m);
    for (const lesson of m.lessons.filter(open)) queue.push({ lesson, module: m, tag });
  }
  // sort estable: conserva el orden por semana dentro de cada grupo
  return queue
    .map((q, i) => ({ q, i }))
    .sort((a, b) => order[a.q.tag] - order[b.q.tag] || a.i - b.i)
    .map((x) => x.q);
}

// Siguiente lección sugerida (la primera de la cola) o null si ya no queda nada.
export function nextLesson(catalog, state, week) {
  const q = lessonQueue(catalog, state, week)[0];
  return q ? { lesson: q.lesson, module: q.module, ahead: q.tag === 'ahead', behind: q.tag === 'behind' } : null;
}

// Módulo que corresponde a la semana (el primero con contenido, o el primero a secas).
export function moduleForWeek(catalog, week) {
  const list = catalog.modules.filter((m) => m.weeks?.includes(week));
  return list.find((m) => m.available) || list[0] || null;
}

export function exercisesOfLesson(lesson, { includeFlash = false } = {}) {
  return lesson.exercises.filter((e) => includeFlash || e.type !== 'flash');
}

export function glossaryEntries(catalog) {
  const out = [];
  for (const l of catalog.lessonById.values()) {
    for (const g of l.glossary || []) out.push({ ...g, lessonId: l.id, lessonTitle: l.title, moduleId: l.moduleId });
  }
  return out.sort((a, b) => a.term.localeCompare(b.term, 'es'));
}

export function pcChallenges(catalog) {
  const out = [];
  for (const l of catalog.lessonById.values()) {
    if (l.pc) out.push({ ...l.pc, id: `${l.id}:pc`, lessonId: l.id, lessonTitle: l.title, moduleId: l.moduleId });
  }
  return out;
}
