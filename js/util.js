// Utilidades sin dependencias del navegador (se usan también en las pruebas con Node).

export function shuffle(arr, rnd = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const sum = (arr) => arr.reduce((a, b) => a + b, 0);

export function plural(n, one, many) {
  return n === 1 ? one : many;
}
