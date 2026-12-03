// Tipos de ejercicio, calificación y validación del contenido.
//
// quiz   : pregunta de opción múltiple                { prompt, code?, options[], answer:índice, explain }
// output : "¿qué imprime este código?" (como quiz)     { prompt?, code, options[], answer, explain }
// fill   : completa el hueco ____ (como quiz)         { prompt, code, options[], answer, explain }
// tf     : verdadero o falso                           { prompt, answer:boolean, explain }
// bug    : toca la línea con el error                  { prompt, code, answer:línea|[líneas], explain }
// order  : ordena las líneas (items en orden correcto) { prompt, items[], explain }
// match  : une conceptos                               { prompt, pairs:[[izq,der],...], explain }
// flash  : tarjeta de autoevaluación (entrevista)      { prompt, answer:texto, explain? }

export const TYPES = ['quiz', 'output', 'fill', 'tf', 'bug', 'order', 'match', 'flash'];

export const TYPE_LABELS = {
  quiz: 'Pregunta',
  output: '¿Qué imprime?',
  fill: 'Completa el código',
  tf: 'Verdadero o falso',
  bug: 'Caza el bug',
  order: 'Ordena las líneas',
  match: 'Une las parejas',
  flash: 'Tarjeta',
};

export const TYPE_ICONS = {
  quiz: '❓',
  output: '🖨️',
  fill: '🧩',
  tf: '⚖️',
  bug: '🐛',
  order: '🔢',
  match: '🔗',
  flash: '🎴',
};

export const isMultipleChoice = (type) => type === 'quiz' || type === 'output' || type === 'fill';

// `given` depende del tipo:
//   quiz/output/fill -> índice elegido | tf -> boolean | bug -> número de línea
//   order -> array con los índices originales en el orden elegido
//   match -> { mistakes: n } | flash -> 'know' | 'almost' | 'no'
export function isCorrect(ex, given) {
  switch (ex.type) {
    case 'quiz':
    case 'output':
    case 'fill':
    case 'tf':
      return given === ex.answer;
    case 'bug':
      return [].concat(ex.answer).includes(given);
    case 'order':
      return Array.isArray(given) && given.length === ex.items.length && given.every((v, i) => v === i);
    case 'match':
      return !!given && given.mistakes === 0;
    case 'flash':
      return given === 'know';
    default:
      return false;
  }
}

// Devuelve la lista de problemas de un ejercicio (vacía si está bien formado).
export function validateExercise(ex) {
  const p = [];
  const need = (cond, msg) => {
    if (!cond) p.push(msg);
  };
  if (!ex || typeof ex !== 'object') return ['no es un objeto'];
  need(TYPES.includes(ex.type), `tipo desconocido: ${ex.type}`);
  need(typeof ex.prompt === 'string' && ex.prompt.trim().length > 0 || ex.type === 'output', 'falta prompt');

  if (isMultipleChoice(ex.type)) {
    need(Array.isArray(ex.options) && ex.options.length >= 2 && ex.options.length <= 5, 'options debe tener 2 a 5 opciones');
    need(Number.isInteger(ex.answer) && ex.answer >= 0 && ex.answer < (ex.options?.length || 0), 'answer fuera de rango');
    need(new Set(ex.options || []).size === (ex.options || []).length, 'opciones repetidas');
    if (ex.type !== 'quiz') need(typeof ex.code === 'string' && ex.code.length > 0, 'falta code');
    if (ex.type === 'fill') need(/_{3,}/.test(ex.code || ''), 'fill necesita ____ en el código');
  }
  if (ex.type === 'tf') need(typeof ex.answer === 'boolean', 'answer debe ser true/false');
  if (ex.type === 'bug') {
    need(typeof ex.code === 'string', 'falta code');
    const lines = (ex.code || '').replace(/\n+$/, '').split('\n').length;
    const answers = [].concat(ex.answer);
    need(answers.length > 0 && answers.every((n) => Number.isInteger(n) && n >= 1 && n <= lines), 'línea de bug fuera de rango');
  }
  if (ex.type === 'order') {
    need(Array.isArray(ex.items) && ex.items.length >= 3 && ex.items.length <= 8, 'items debe tener 3 a 8 líneas');
    need(new Set(ex.items || []).size === (ex.items || []).length, 'items repetidos');
  }
  if (ex.type === 'match') {
    need(Array.isArray(ex.pairs) && ex.pairs.length >= 3 && ex.pairs.length <= 6, 'pairs debe tener 3 a 6 parejas');
    need((ex.pairs || []).every((x) => Array.isArray(x) && x.length === 2 && x[0] && x[1]), 'pareja mal formada');
  }
  if (ex.type === 'flash') need(typeof ex.answer === 'string' && ex.answer.length > 0, 'flash necesita answer (texto)');
  else need(typeof ex.explain === 'string' && ex.explain.length >= 10, 'falta explain');
  return p;
}
