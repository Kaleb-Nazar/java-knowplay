import test from 'node:test';
import assert from 'node:assert/strict';
import { rich } from '../js/ui.js';

test('rich: código, negrita y cursiva', () => {
  assert.equal(rich('usa `x` y **ojo** con *esto*'), 'usa <code>x</code> y <b>ojo</b> con <em>esto</em>');
});

test('rich: no toca asteriscos dentro de código ni multiplicaciones con espacios', () => {
  assert.equal(rich('`a * b * c`'), '<code>a * b * c</code>');
  assert.equal(rich('2 * 3 = 6 y 4 * 5 = 20'), '2 * 3 = 6 y 4 * 5 = 20');
});

test('rich: escapa HTML', () => {
  assert.equal(rich('<b>hola</b>'), '&lt;b&gt;hola&lt;/b&gt;');
});
