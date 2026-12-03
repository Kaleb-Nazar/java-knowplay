const j = String.raw;

export default {
  id: 'm02-l03',
  emoji: '🌊',
  title: 'Streams I: map, filter y collect',
  minutes: 7,
  cards: [
    {
      title: 'Un stream es una línea de producción',
      kid: 'Imagina una banda de fábrica: las naranjas entran, una máquina descarta las feas, otra las exprime y al final se llena una jarra. Cada máquina hace una sola cosa.',
      tech: 'Un **Stream** procesa datos en una *tubería* (pipeline): una **fuente** (`list.stream()`), varias **operaciones intermedias** (`filter`, `map`, `sorted`...) y una **operación terminal** (`toList()`, `forEach`, `count`...). No modifica la fuente.',
      code: j`List<Integer> r = List.of(1, 2, 3, 4, 5, 6).stream()
    .filter(n -> n % 2 == 0)   // 2, 4, 6
    .map(n -> n * n)           // 4, 16, 36
    .toList();
System.out.println(r);         // [4, 16, 36]`,
    },
    {
      title: 'filter y map: las dos más usadas',
      kid: '`filter` es el portero: deja pasar solo a quien cumple la regla. `map` es el disfraz: transforma a cada uno en otra cosa.',
      tech: '`filter(Predicate)` conserva los elementos que cumplen la condición. `map(Function)` transforma cada elemento (puede cambiar de tipo). Devuelven otro Stream: por eso se encadenan.',
      code: j`List<String> nombres = List.of("ana", "luis", "zoe");
nombres.stream()
    .filter(n -> n.length() > 3)
    .map(String::toUpperCase)
    .toList();                 // [LUIS]`,
    },
    {
      title: 'Es perezoso: sin terminal, no pasa nada',
      kid: 'Si pones las máquinas pero nunca abres la compuerta, la banda no se mueve. Solo trabaja cuando alguien pide el resultado.',
      tech: 'Las operaciones intermedias son **lazy**: no se ejecutan hasta que llega una operación terminal. Además, un stream **se consume una sola vez**: reusarlo lanza `IllegalStateException`.',
      code: j`Stream<String> s = Stream.of("a", "b")
    .filter(x -> { System.out.println("filtrando"); return true; });
// no imprime nada todavía

s.toList();   // ahora sí corre la tubería
s.toList();   // IllegalStateException: ya fue usado`,
      warn: 'No guardes un stream en una variable para reutilizarlo. Crea uno nuevo cada vez.',
    },
    {
      title: 'Más piezas: sorted, distinct, limit',
      kid: 'Más máquinas para la banda: una que ordena, una que quita repetidos y una que corta cuando ya tienes suficientes.',
      tech: '`sorted()` ordena (o `sorted(comparator)`). `distinct()` quita repetidos usando `equals`. `limit(n)` toma los primeros n; `skip(n)` se salta n. `IntStream.range(a, b)` genera números.',
      code: j`Stream.of(5, 3, 5, 1, 3)
    .distinct()     // 5, 3, 1
    .sorted()       // 1, 3, 5
    .limit(2)       // 1, 3
    .toList();      // [1, 3]

IntStream.rangeClosed(1, 5).sum();   // 15`,
    },
    {
      title: 'Terminales: dónde termina la tubería',
      kid: 'Al final de la banda alguien debe recibir las naranjas: una jarra (lista), un conteo, o simplemente verlas pasar (imprimir).',
      tech: '`toList()` (Java 16) y `collect(Collectors.toList())` arman una lista. `count()`, `sum()` (en `IntStream`), `min`/`max`, `anyMatch`/`allMatch`/`noneMatch`, `findFirst()` (devuelve `Optional`) y `forEach`.',
      code: j`List<Integer> base = List.of(1, 2, 3);
long cuantos = base.stream().filter(n -> n > 1).count();   // 2
boolean alguno = base.stream().anyMatch(n -> n == 3);      // true
int suma = base.stream().mapToInt(Integer::intValue).sum();// 6`,
      tip: 'Para sumar una lista de `Integer`, primero conviértela con `mapToInt` y luego `sum()`.',
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`System.out.println(
    List.of(1, 2, 3, 4, 5, 6).stream()
        .filter(n -> n % 2 == 0)
        .map(n -> n * n)
        .toList()
);`,
      options: ['[4, 16, 36]', '[2, 4, 6]', '[1, 9, 25]', '[4, 8, 12]'],
      answer: 0,
      explain: '`filter` deja 2, 4 y 6; `map` los eleva al cuadrado: 4, 16 y 36.',
    },
    {
      type: 'output',
      code: j`Stream.of("a", "b", "c")
    .filter(s -> { System.out.print("f" + s + " "); return true; });
System.out.println("fin");`,
      options: ['fin', 'fa fb fc fin', 'fin fa fb fc', 'Error de compilación'],
      answer: 0,
      explain: 'No hay operación terminal, así que la tubería nunca se ejecuta: el stream es perezoso.',
    },
    {
      type: 'output',
      code: j`Stream<Integer> s = Stream.of(1, 2, 3);
s.forEach(x -> {});
try {
    s.forEach(x -> {});
} catch (IllegalStateException e) {
    System.out.println("ya usado");
}`,
      options: ['ya usado', 'No imprime nada', 'Error de compilación', '[1, 2, 3]'],
      answer: 0,
      explain: 'Un stream solo se puede consumir una vez; el segundo `forEach` lanza `IllegalStateException`.',
    },
    {
      type: 'output',
      code: j`System.out.println(
    Stream.of(5, 3, 5, 1, 3).distinct().sorted().limit(2).toList()
);`,
      options: ['[1, 3]', '[5, 3]', '[1, 3, 5]', '[3, 5]'],
      answer: 0,
      explain: '`distinct` deja 5, 3, 1; `sorted` los ordena 1, 3, 5; `limit(2)` toma los dos primeros.',
    },
    {
      type: 'output',
      code: j`System.out.println(IntStream.rangeClosed(1, 5).sum());`,
      options: ['15', '10', '5', '12'],
      answer: 0,
      explain: '`rangeClosed(1, 5)` incluye el 5: 1+2+3+4+5 = 15. (`range(1, 5)` no lo incluiría.)',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿Qué línea falla?',
      code: j`List<Integer> base = List.of(1, 2, 3);
List<Integer> dobles = base.stream().map(n -> n * 2);
System.out.println(dobles);`,
      answer: 2,
      explain: '`map` devuelve otro `Stream`, no una lista. Falta la operación terminal: `.toList()`.',
    },
    {
      type: 'fill',
      prompt: 'Completa para quedarnos solo con los mayores que 1.',
      code: j`List<Integer> base = List.of(1, 2, 3);
List<Integer> r = base.stream().____(n -> n > 1).toList();`,
      options: ['filter', 'map', 'reduce', 'forEach'],
      answer: 0,
      explain: '`filter` conserva los elementos que cumplen la condición; `map` los transformaría.',
    },
    {
      type: 'match',
      prompt: 'Une cada operación con su función.',
      pairs: [
        ['filter', 'Conserva los que cumplen una condición'],
        ['map', 'Transforma cada elemento'],
        ['distinct', 'Quita repetidos'],
        ['limit', 'Toma solo los primeros n'],
        ['count', 'Terminal: cuenta elementos'],
      ],
      explain: 'Con estas seis piezas resuelves la mayoría de transformaciones de datos.',
    },
    {
      type: 'quiz',
      prompt: '¿Cuál de estas es una operación terminal?',
      options: ['collect / toList', 'map', 'filter', 'sorted'],
      answer: 0,
      explain: '`toList()` y `collect` cierran la tubería y disparan la ejecución. `map`, `filter` y `sorted` son intermedias.',
    },
    {
      type: 'flash',
      prompt: '¿Qué significa que un Stream sea perezoso (lazy)?',
      answer: 'Las operaciones intermedias no se ejecutan al declararlas: solo se ejecutan cuando se invoca una operación terminal. Eso permite optimizar, por ejemplo cortar con limit o findFirst sin procesar todos los elementos.',
      explain: 'Añade que un Stream no almacena datos ni modifica la fuente, y que solo se puede consumir una vez.',
    },
  ],
  glossary: [
    { term: 'Stream', def: 'Secuencia de elementos procesada en una tubería de operaciones.' },
    { term: 'Operación intermedia', def: 'filter, map, sorted...: devuelven otro Stream y son perezosas.' },
    { term: 'Operación terminal', def: 'toList, count, forEach...: ejecutan la tubería y cierran el Stream.' },
    { term: 'Lazy', def: 'Que no se ejecuta hasta que alguien necesita el resultado.' },
    { term: 'map', def: 'Transforma cada elemento aplicando una función.' },
    { term: 'filter', def: 'Conserva solo los elementos que cumplen un Predicate.' },
  ],
  pc: {
    title: 'Procesa datos con streams',
    steps: [
      'Con una lista de 10 números, obtén los pares elevados al cuadrado y súmalos.',
      'Con una lista de nombres, obtén los de más de 3 letras en mayúsculas y ordenados.',
      'Pon un `peek(System.out::println)` en medio de una tubería y observa el orden en que se procesan los elementos.',
      'Guarda un stream en una variable e intenta usarlo dos veces.',
    ],
  },
};
