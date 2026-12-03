import { test } from 'node:test';
import assert from 'node:assert/strict';
import CURRICULUM from '../content/curriculum.js';
import { LOADERS } from '../content/index.js';
import { validateExercise } from '../js/grading.js';
import { buildCatalog } from '../js/catalog.js';

const contents = {};
for (const [id, load] of Object.entries(LOADERS)) contents[id] = (await load()).default;

test('el temario cubre las 13 semanas sin huecos ni repeticiones', () => {
  const weeks = CURRICULUM.flatMap((m) => m.weeks);
  assert.deepEqual([...weeks].sort((a, b) => a - b), Array.from({ length: 13 }, (_, i) => i + 1));
  const ids = CURRICULUM.map((m) => m.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('todo módulo con contenido existe en el temario y viceversa en los ids de lecciones', () => {
  for (const id of Object.keys(contents)) assert.ok(CURRICULUM.some((m) => m.id === id), `módulo ${id} no está en curriculum.js`);
  for (const m of CURRICULUM) {
    if (contents[m.id]) continue;
    assert.ok(m.outline.length >= 5, `${m.id} sin contenido debe traer un esquema de al menos 5 lecciones`);
  }
});

test('ids de lecciones únicos y con el prefijo de su módulo', () => {
  const seen = new Set();
  for (const [modId, mod] of Object.entries(contents)) {
    for (const l of mod.lessons) {
      assert.ok(l.id.startsWith(`${modId}-l`), `${l.id} debe empezar con ${modId}-l`);
      assert.ok(!seen.has(l.id), `id repetido: ${l.id}`);
      seen.add(l.id);
    }
  }
});

for (const [modId, mod] of Object.entries(contents)) {
  for (const l of mod.lessons) {
    test(`lección ${l.id}: estructura y calidad mínima`, () => {
      assert.ok(l.title && l.emoji, 'falta título o emoji');
      assert.ok(l.minutes >= 3 && l.minutes <= 12, 'minutes fuera de rango');
      assert.ok(l.cards.length >= 4, 'mínimo 4 tarjetas');
      assert.ok(l.exercises.filter((e) => e.type !== 'flash').length >= 5, 'mínimo 5 ejercicios (sin contar flash)');
      assert.ok(Array.isArray(l.glossary) && l.glossary.length >= 3, 'mínimo 3 términos de glosario');
      assert.ok(l.pc?.title && l.pc.steps?.length >= 2, 'falta reto para la compu');
      for (const [i, c] of l.cards.entries()) {
        assert.ok(c.title, `tarjeta ${i}: falta título`);
        assert.ok(c.kid && c.tech, `tarjeta ${i}: necesita explicación simple (kid) y técnica (tech)`);
        for (const key of ['kid', 'tech', 'tip', 'warn', 'codeNote', 'title']) {
          if (c[key]) assert.ok(!/\$\{|undefined|\[object/.test(c[key]), `tarjeta ${i}.${key} con residuos`);
        }
      }
      const types = new Set(l.exercises.map((e) => e.type));
      assert.ok(types.size >= 3, 'usa al menos 3 tipos de ejercicio distintos');
    });

    test(`lección ${l.id}: todos los ejercicios son válidos`, () => {
      l.exercises.forEach((ex, i) => {
        const problems = validateExercise(ex);
        assert.deepEqual(problems, [], `${l.id} ejercicio #${i} (${ex.type}): ${problems.join('; ')}`);
      });
    });
  }
}

test('el catálogo arma ids de ejercicio únicos en todo el contenido', () => {
  const catalog = buildCatalog(CURRICULUM, contents);
  const ids = [...catalog.exerciseById.keys()];
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.length > 0);
});
