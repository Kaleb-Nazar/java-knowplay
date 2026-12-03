#!/usr/bin/env node
// Verifica con un JDK real que los ejercicios de código del contenido son correctos:
//   output -> compila, ejecuta y compara la salida con la opción marcada como correcta
//   fill   -> sustituye el hueco por la opción correcta y comprueba que compila
//   bug    -> comprueba que NO compila y que el error cae en la línea indicada
//            (si compila, es un bug "lógico" y se lista aparte para revisión manual)
//
//   node tools/verify-java.mjs [m01-l03 ...]     (sin argumentos: todo el contenido)
//
// Requiere javac/java en el PATH (JDK 17 o superior). No forma parte de `npm test`.

import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { LOADERS } from '../content/index.js';

const run = promisify(execFile);
const IMPORTS = 'import java.util.*;\nimport java.io.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n';

// Métodos "de mentira" que algunos ejercicios usan sin definirlos.
const STUBS = `
    static void leerArchivo() throws java.io.FileNotFoundException {}
    static void procesar() throws java.io.IOException {}
    static void abrirConexion() {}
    static void cerrarConexion() {}
    static void registrar(Exception e) {}
`;

const TOP_LEVEL = /(^|\n)(public\s+)?(final\s+|abstract\s+|sealed\s+|non-sealed\s+)*(class|interface|enum|record)\s/;
const MEMBER = /^\s*(public\s+|private\s+|protected\s+)?(static\s+)?(final\s+)?[\w<>\[\],.? ]+\s+\w+\s*\([^)]*\)\s*(throws [\w., ]+)?\s*\{/;

function wrap(code, extraMembers = '') {
  const clean = code.replace(/\n+$/, '');
  const pub = clean.match(/public\s+(?:final\s+|abstract\s+)*(?:class|interface|enum|record)\s+(\w+)/);
  if (TOP_LEVEL.test(clean) && /(^|\n)(public\s+)?(final\s+|abstract\s+|sealed\s+)*(class|interface|enum|record)\s/.test(clean.split('\n')[0] + '\n')) {
    // archivo completo (empieza con una declaración de tipo)
    const name = pub ? pub[1] : 'Main';
    return { file: `${name}.java`, main: hasMain(clean) ? name : null, text: IMPORTS + clean + `\n`, offset: IMPORTS.split('\n').length - 1, extra: extraMembers };
  }
  if (TOP_LEVEL.test(clean)) {
    // declaraciones de tipo mezcladas con sentencias: lo envolvemos en una clase Main
    return { file: 'Main.java', main: 'Main', text: IMPORTS + `public class Main {\n${STUBS}\n    public static void main(String[] args) throws Exception {\n${clean}\n    }\n}\n`, offset: IMPORTS.split('\n').length - 1 + STUBS.split('\n').length + 2, extra: '' };
  }
  const lines = clean.split('\n');
  if (MEMBER.test(lines[0]) && !/^\s*(if|for|while|switch|try|catch)\b/.test(lines[0])) {
    const head = `${IMPORTS}public class Main {\n${STUBS}`;
    return { file: 'Main.java', main: hasMain(clean) ? 'Main' : null, text: head + clean + '\n}\n', offset: head.split('\n').length - 1, extra: '' };
  }
  const head = `${IMPORTS}public class Main {\n${STUBS}\n    public static void main(String[] args) throws Exception {\n`;
  return { file: 'Main.java', main: 'Main', text: head + clean + '\n    }\n}\n', offset: head.split('\n').length - 1, extra: '' };
}

const hasMain = (code) => /void\s+main\s*\(/.test(code);

async function compileAndRun(code, { execute }) {
  const w = wrap(code);
  const dir = mkdtempSync(join(tmpdir(), 'kp-java-'));
  try {
    writeFileSync(join(dir, w.file), w.text);
    let compileErr = null;
    try {
      await run('javac', ['-encoding', 'UTF-8', '-Xlint:none', '-proc:none', w.file], { cwd: dir, timeout: 60000 });
    } catch (e) {
      compileErr = e.stderr || String(e);
    }
    if (compileErr) {
      const lines = [...compileErr.matchAll(/\.java:(\d+): error/g)].map((m) => Number(m[1]) - w.offset);
      return { compiled: false, errorLines: lines, message: compileErr.split('\n').filter((l) => l.includes('error')).slice(0, 2).join(' | ') };
    }
    if (!execute || !w.main) return { compiled: true, stdout: '' };
    try {
      const { stdout } = await run('java', ['-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', '-cp', dir, w.main], { timeout: 20000 });
      return { compiled: true, stdout };
    } catch (e) {
      return { compiled: true, stdout: e.stdout || '', runtimeError: (e.stderr || '').split('\n').filter((l) => /Exception|Error/.test(l))[0] || 'error en ejecución' };
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const norm = (s) => s.replace(/\s+y luego\s+/g, '\n').trim().split(/\s+/).join(' ');
const plain = (s) => s.replace(/[`]/g, '');

// Ejercicios que dependen de librerías externas (JUnit, Mockito) o que no son Java (XML del pom)
// no se pueden compilar solos: se omiten.
const SKIP = /^\s*</m;
const NEEDS_LIBS = /@Test|@ParameterizedTest|@Mock\b|@InjectMocks|@BeforeEach|@ExtendWith|org\.junit|org\.mockito|\bassert(Equals|True|False|Throws|All|Null|NotNull)\b|\bwhen\(|\bverify\(/;

async function checkExercise(lessonId, i, ex) {
  const tag = `${lessonId} #${i} (${ex.type})`;
  if (ex.code && (SKIP.test(ex.code) || NEEDS_LIBS.test(ex.code))) return null;
  if (ex.type === 'output') {
    const expected = plain(ex.options[ex.answer]);
    const r = await compileAndRun(ex.code, { execute: true });
    if (/^Error de compilaci/i.test(expected)) return r.compiled ? { tag, ok: false, why: 'se esperaba error de compilación pero compila' } : { tag, ok: true };
    if (!r.compiled) return { tag, ok: false, why: `no compila: ${r.message}` };
    const actual = norm(r.stdout);
    if (r.runtimeError && !/Excepci|Exception|Error/i.test(expected)) return { tag, ok: false, why: `falla al ejecutar: ${r.runtimeError}` };
    return norm(expected) === actual ? { tag, ok: true } : { tag, ok: false, why: `salida real «${actual}» ≠ respuesta «${norm(expected)}»` };
  }
  if (ex.type === 'fill') {
    const filled = ex.code.replace(/_{3,}/, plain(ex.options[ex.answer]));
    if (NEEDS_LIBS.test(filled)) return null;
    const r = await compileAndRun(filled, { execute: false });
    return r.compiled ? { tag, ok: true } : { tag, ok: false, why: `con la respuesta correcta no compila: ${r.message}` };
  }
  if (ex.type === 'bug') {
    const r = await compileAndRun(ex.code, { execute: false });
    if (r.compiled) return { tag, ok: true, note: 'bug lógico (compila): revisar a mano' };
    const answers = [].concat(ex.answer);
    return r.errorLines.some((l) => answers.includes(l)) ? { tag, ok: true } : { tag, ok: false, why: `el error está en la(s) línea(s) ${r.errorLines.join(',')} y la respuesta es ${answers.join(',')}: ${r.message}` };
  }
  return null;
}

async function main() {
  try {
    await run('javac', ['-version']);
  } catch {
    console.log('javac no está disponible: se omite la verificación con JDK.');
    return;
  }
  const only = new Set(process.argv.slice(2));
  const jobs = [];
  for (const [modId, load] of Object.entries(LOADERS)) {
    const mod = (await load()).default;
    for (const l of mod.lessons) {
      if (only.size && !only.has(l.id)) continue;
      l.exercises.forEach((ex, i) => jobs.push([l.id, i, ex]));
    }
  }
  const results = [];
  const queue = [...jobs];
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const [lid, i, ex] = queue.shift();
      const r = await checkExercise(lid, i, ex);
      if (r) results.push(r);
    }
  });
  await Promise.all(workers);
  results.sort((a, b) => a.tag.localeCompare(b.tag, 'es', { numeric: true }));
  const bad = results.filter((r) => !r.ok);
  for (const r of results.filter((x) => x.ok && x.note)) console.log(`ℹ️  ${r.tag}: ${r.note}`);
  for (const r of bad) console.log(`❌ ${r.tag}: ${r.why}`);
  console.log(`\n${results.length - bad.length}/${results.length} ejercicios de código verificados con el JDK${bad.length ? ` (${bad.length} con problemas)` : ' ✅'}`);
  if (bad.length) process.exit(1);
}

main();
