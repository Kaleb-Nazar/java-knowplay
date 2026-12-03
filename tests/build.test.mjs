import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectFiles, computeVersion, renderSw } from '../tools/build.mjs';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');

test('sw.js está sincronizado con los archivos (ejecuta `node tools/build.mjs` si falla)', () => {
  const files = collectFiles(ROOT);
  const current = readFileSync(join(ROOT, 'sw.js'), 'utf8');
  const expected = renderSw(current, files, computeVersion(files, ROOT));
  assert.equal(current, expected);
});

test('todos los archivos del precache existen', () => {
  for (const f of collectFiles(ROOT)) assert.ok(existsSync(join(ROOT, f)), f);
});

test('el manifest apunta a íconos que existen', () => {
  const m = JSON.parse(readFileSync(join(ROOT, 'manifest.webmanifest'), 'utf8'));
  for (const icon of m.icons) assert.ok(existsSync(join(ROOT, icon.src)), icon.src);
  assert.equal(m.display, 'standalone');
});

test('index.html referencia archivos que existen', () => {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:href|src)="([^"#:]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length >= 4);
  for (const r of refs) assert.ok(existsSync(join(ROOT, r)), r);
});
