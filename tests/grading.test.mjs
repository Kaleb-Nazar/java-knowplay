import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isCorrect, validateExercise } from '../js/grading.js';

test('opción múltiple, verdadero/falso y bug', () => {
  assert.ok(isCorrect({ type: 'quiz', answer: 2 }, 2));
  assert.ok(!isCorrect({ type: 'quiz', answer: 2 }, 1));
  assert.ok(isCorrect({ type: 'tf', answer: false }, false));
  assert.ok(!isCorrect({ type: 'tf', answer: false }, true));
  assert.ok(isCorrect({ type: 'bug', answer: 3 }, 3));
  assert.ok(isCorrect({ type: 'bug', answer: [2, 4] }, 4));
  assert.ok(!isCorrect({ type: 'bug', answer: [2, 4] }, 3));
});

test('order exige el orden exacto', () => {
  const ex = { type: 'order', items: ['a', 'b', 'c'] };
  assert.ok(isCorrect(ex, [0, 1, 2]));
  assert.ok(!isCorrect(ex, [0, 2, 1]));
  assert.ok(!isCorrect(ex, [0, 1]));
});

test('match y flash', () => {
  assert.ok(isCorrect({ type: 'match' }, { mistakes: 0 }));
  assert.ok(!isCorrect({ type: 'match' }, { mistakes: 2 }));
  assert.ok(isCorrect({ type: 'flash' }, 'know'));
  assert.ok(!isCorrect({ type: 'flash' }, 'almost'));
});

const GOOD_QUIZ = { type: 'quiz', prompt: '¿Qué es una clase?', options: ['Un molde', 'Una galleta'], answer: 0, explain: 'Una clase es el molde de los objetos.' };

test('validateExercise acepta ejercicios bien formados', () => {
  assert.deepEqual(validateExercise(GOOD_QUIZ), []);
  assert.deepEqual(validateExercise({ type: 'tf', prompt: 'Java es compilado.', answer: true, explain: 'Se compila a bytecode.' }), []);
  assert.deepEqual(validateExercise({ type: 'bug', prompt: 'Encuentra el bug', code: 'int x = 1;\nint y = "a";', answer: 2, explain: 'String no cabe en int.' }), []);
  assert.deepEqual(validateExercise({ type: 'flash', prompt: '¿Qué es la JVM?', answer: 'La máquina que ejecuta bytecode.' }), []);
});

test('validateExercise detecta errores comunes', () => {
  assert.ok(validateExercise({ ...GOOD_QUIZ, answer: 5 }).length > 0);
  assert.ok(validateExercise({ ...GOOD_QUIZ, options: ['x', 'x'] }).length > 0);
  assert.ok(validateExercise({ ...GOOD_QUIZ, explain: '' }).length > 0);
  assert.ok(validateExercise({ type: 'raro', prompt: 'x' }).length > 0);
  assert.ok(validateExercise({ type: 'fill', prompt: 'x', code: 'sin hueco', options: ['a', 'b'], answer: 0, explain: 'texto largo ok' }).length > 0);
  assert.ok(validateExercise({ type: 'bug', prompt: 'x', code: 'a\nb', answer: 9, explain: 'texto largo ok' }).length > 0);
  assert.ok(validateExercise({ type: 'order', prompt: 'x', items: ['a', 'b'], explain: 'texto largo ok' }).length > 0);
  assert.ok(validateExercise({ type: 'match', prompt: 'x', pairs: [['a', 'b']], explain: 'texto largo ok' }).length > 0);
});
