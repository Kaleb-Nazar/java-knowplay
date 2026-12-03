import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokenize, highlight, highlightLines, codeBlock } from '../js/highlight.js';

test('clasifica palabras clave, tipos, cadenas, números y métodos', () => {
  const t = tokenize('public static void main(String[] args) { int n = 42; System.out.println("hola"); }');
  const cls = (text) => t.find((x) => x.text === text)?.cls;
  assert.equal(cls('public'), 'tk-k');
  assert.equal(cls('String'), 'tk-t');
  assert.equal(cls('42'), 'tk-n');
  assert.equal(cls('"hola"'), 'tk-s');
  assert.equal(cls('println'), 'tk-m');
});

test('escapa HTML (los genéricos no rompen la página)', () => {
  const html = highlight('List<String> xs = new ArrayList<>();');
  assert.ok(html.includes('&lt;'));
  assert.ok(!html.includes('<String'));
});

test('comentarios y anotaciones', () => {
  const t = tokenize('@Override // texto\nint x;');
  assert.equal(t[0].cls, 'tk-a');
  assert.ok(t.some((x) => x.cls === 'tk-c' && x.text.startsWith('// texto')));
});

test('el texto reconstruido es idéntico al original', () => {
  const code = 'var s = """\n  hola "mundo"\n  """;\n// fin';
  assert.equal(tokenize(code).map((x) => x.text).join(''), code);
});

test('highlightLines parte bloques de varias líneas', () => {
  const lines = highlightLines('/* a\nb */\nint x;');
  assert.equal(lines.length, 3);
  assert.ok(lines[0].includes('tk-c'));
  assert.ok(lines[1].includes('tk-c'));
});

test('codeBlock numerado marca cada línea', () => {
  const html = codeBlock('a\nb\nc', { numbered: true, pick: true });
  assert.equal((html.match(/data-line=/g) || []).length, 3);
  assert.ok(html.includes('pick'));
});
