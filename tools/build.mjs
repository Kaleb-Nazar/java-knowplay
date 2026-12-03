#!/usr/bin/env node
// Genera la versión y la lista de archivos que el service worker guarda para funcionar offline.
//
//   node tools/build.mjs          -> actualiza sw.js
//   node tools/build.mjs --check  -> falla (exit 1) si sw.js está desactualizado
//
// Hay que ejecutarlo antes de cada commit que cambie archivos de la app o del contenido.

import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const INCLUDE_DIRS = ['css', 'js', 'content', 'icons'];
const INCLUDE_FILES = ['index.html', 'manifest.webmanifest'];

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

export function collectFiles(root = ROOT) {
  const files = [...INCLUDE_FILES.map((f) => join(root, f))];
  for (const d of INCLUDE_DIRS) {
    try {
      files.push(...walk(join(root, d)));
    } catch {
      /* carpeta aún no existe */
    }
  }
  return files
    .map((f) => relative(root, f).split(sep).join('/'))
    .filter((f) => !f.endsWith('.map'))
    .sort();
}

export function computeVersion(files, root = ROOT) {
  const h = createHash('sha1');
  for (const f of files) {
    h.update(f);
    h.update(readFileSync(join(root, f)));
  }
  return 'kp-' + h.digest('hex').slice(0, 10);
}

export function renderSw(source, files, version) {
  const list = ['./', ...files.map((f) => `./${f}`)].map((f) => `  '${f}',`).join('\n');
  return source
    .replace(/const VERSION = '[^']*'; \/\/ @build:version/, `const VERSION = '${version}'; // @build:version`)
    .replace(
      /( *\/\/ @build:precache:start\n)[\s\S]*?( *\/\/ @build:precache:end)/,
      `  // @build:precache:start\n${list}\n  // @build:precache:end`
    );
}

function main() {
  const check = process.argv.includes('--check');
  const files = collectFiles();
  const version = computeVersion(files);
  const swPath = join(ROOT, 'sw.js');
  const current = readFileSync(swPath, 'utf8');
  const next = renderSw(current, files, version);
  if (check) {
    if (current !== next) {
      console.error('sw.js está desactualizado. Ejecuta: node tools/build.mjs');
      process.exit(1);
    }
    console.log(`sw.js al día (${version}, ${files.length} archivos)`);
    return;
  }
  if (current !== next) writeFileSync(swPath, next);
  console.log(`sw.js ${current !== next ? 'actualizado' : 'sin cambios'}: ${version}, ${files.length} archivos`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
