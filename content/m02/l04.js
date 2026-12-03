const j = String.raw;

export default {
  id: 'm02-l04',
  emoji: '🧮',
  title: 'Streams II: groupingBy, reduce y trampas',
  minutes: 7,
  cards: [
    {
      title: 'reduce: aplastar muchos en uno',
      kid: 'Tienes una montaña de monedas y quieres saber cuánto dinero hay: las vas sumando de una en una hasta tener un solo número.',
      tech: '`reduce(identidad, operación)` combina todos los elementos en un solo valor. Para sumas y conteos suele ser más claro usar `sum()`, `count()`, `min()` o `max()`.',
      code: j`Stream.of(1, 2, 3, 4).reduce(0, Integer::sum);   // 10
Stream.of(3, 9, 2).max(Integer::compare);       // Optional[9]`,
    },
    {
      title: 'groupingBy: separar en montoncitos',
      kid: 'Tienes una caja de calcetines y los separas en montones por color. El resultado es un diccionario: color → calcetines de ese color.',
      tech: '`Collectors.groupingBy(clasificador)` agrupa en un `Map<K, List<T>>`. Con un segundo parámetro (*downstream collector*) puedes contar, sumar o transformar cada grupo.',
      code: j`List<String> palabras = List.of("a", "bb", "cc", "d", "eee");
Map<Integer, List<String>> porLargo =
    palabras.stream().collect(Collectors.groupingBy(String::length));
// {1=[a, d], 2=[bb, cc], 3=[eee]}

Map<Integer, Long> cuantas = palabras.stream()
    .collect(Collectors.groupingBy(String::length, Collectors.counting()));
// {1=2, 2=2, 3=1}`,
    },
    {
      title: 'partitioningBy, joining y toMap',
      kid: '`partitioningBy` hace solo dos montones: sí y no. `joining` pega textos con un separador. `toMap` arma un diccionario.',
      tech: '`partitioningBy(Predicate)` devuelve un `Map<Boolean, List<T>>`. `joining(sep, prefijo, sufijo)` concatena Strings. `toMap(claveFn, valorFn)` arma un Map y **lanza `IllegalStateException` si hay claves repetidas** (a menos que pases una función de mezcla).',
      code: j`Stream.of("a", "b", "c").collect(Collectors.joining(", ", "[", "]"));   // [a, b, c]

IntStream.rangeClosed(1, 6).boxed()
    .collect(Collectors.partitioningBy(n -> n % 2 == 0));
// {false=[1, 3, 5], true=[2, 4, 6]}`,
      warn: '`toMap` con claves duplicadas rompe con `IllegalStateException: Duplicate key`. Pasa un tercer argumento `(a, b) -> a` para decidir qué hacer.',
    },
    {
      title: 'flatMap: aplanar listas de listas',
      kid: 'Tienes varias cajas pequeñas con juguetes. Vacías todas en una sola caja grande y sigues desde ahí.',
      tech: '`map` transforma 1 elemento en 1. `flatMap` transforma 1 elemento en **un stream** de elementos y los junta todos en uno solo. Es la herramienta para "lista de listas".',
      code: j`Stream.of(List.of(1, 2), List.of(3))
    .flatMap(List::stream)
    .toList();            // [1, 2, 3]`,
    },
    {
      title: 'Trampas comunes',
      kid: 'Una máquina poderosa también se puede usar mal: si cambias cosas de la fábrica mientras la banda corre, hay desorden.',
      tech: '**1)** No modifiques variables externas dentro de la tubería (efectos secundarios): es frágil, y peligroso en paralelo. **2)** `parallelStream()` no siempre es más rápido: tiene sobrecoste y solo conviene con muchos datos y tareas independientes. **3)** No abuses: un `for` sencillo a veces es más legible. **4)** `findFirst()`, `max()` devuelven `Optional`: gestiona el caso vacío.',
      tip: 'Regla de oro: cada paso del stream debe ser una **función pura**: depende solo de su entrada y no cambia nada fuera de sí misma.',
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`System.out.println(Stream.of(1, 2, 3, 4).reduce(0, Integer::sum));`,
      options: ['10', '24', '4', '0'],
      answer: 0,
      explain: 'Parte de 0 y va sumando: 0+1+2+3+4 = 10.',
    },
    {
      type: 'output',
      code: j`System.out.println(
    Stream.of("a", "b", "c").collect(Collectors.joining(", ", "[", "]"))
);`,
      options: ['[a, b, c]', 'a, b, c', '[abc]', '[a][b][c]'],
      answer: 0,
      explain: '`joining(separador, prefijo, sufijo)` une los textos y les pone corchetes al inicio y al final.',
    },
    {
      type: 'output',
      code: j`List<String> palabras = List.of("a", "bb", "cc", "d", "eee");
Map<Integer, Long> m = palabras.stream()
    .collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.counting()));
System.out.println(m);`,
      options: ['{1=2, 2=2, 3=1}', '{1=1, 2=1, 3=1}', '{a=1, bb=2, eee=3}', '{1=[a, d], 2=[bb, cc], 3=[eee]}'],
      answer: 0,
      explain: 'Se agrupa por longitud y cada grupo se cuenta: dos de largo 1, dos de largo 2 y uno de largo 3.',
    },
    {
      type: 'output',
      code: j`System.out.println(
    IntStream.rangeClosed(1, 6).boxed()
        .collect(Collectors.partitioningBy(n -> n % 2 == 0))
);`,
      options: ['{false=[1, 3, 5], true=[2, 4, 6]}', '{true=[1, 3, 5], false=[2, 4, 6]}', '[2, 4, 6]', '{even=[2, 4, 6]}'],
      answer: 0,
      explain: '`partitioningBy` siempre devuelve dos claves, `false` y `true`, en ese orden.',
    },
    {
      type: 'output',
      code: j`System.out.println(
    Stream.of(List.of(1, 2), List.of(3)).flatMap(List::stream).toList()
);`,
      options: ['[1, 2, 3]', '[[1, 2], [3]]', '[3]', 'Error de compilación'],
      answer: 0,
      explain: '`flatMap` convierte cada lista en un stream y junta todos los elementos en uno solo.',
    },
    {
      type: 'output',
      code: j`try {
    Stream.of("a", "b", "a").collect(Collectors.toMap(s -> s, s -> 1));
} catch (IllegalStateException e) {
    System.out.println("clave duplicada");
}`,
      options: ['clave duplicada', 'No imprime nada', '{a=1, b=1}', 'Error de compilación'],
      answer: 0,
      explain: 'La clave "a" aparece dos veces y `toMap` no sabe cuál conservar, así que lanza `IllegalStateException`.',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿En qué línea está el error?',
      code: j`List<Integer> l = List.of(1, 2, 3);
int total = l.stream().sum();
System.out.println(total);`,
      answer: 2,
      explain: '`Stream<Integer>` no tiene `sum()`. Hay que convertir a `IntStream`: `l.stream().mapToInt(Integer::intValue).sum()`.',
    },
    {
      type: 'tf',
      prompt: '`parallelStream()` siempre es más rápido que `stream()`.',
      answer: false,
      explain: 'Paralelizar tiene un coste. Con pocos datos o tareas dependientes puede ser más lento, y con efectos secundarios puede dar resultados incorrectos.',
    },
    {
      type: 'match',
      prompt: 'Une cada colector con su resultado.',
      pairs: [
        ['groupingBy', 'Map de clave → lista de elementos'],
        ['partitioningBy', 'Map con solo true y false'],
        ['joining', 'Un solo String'],
        ['counting', 'Cuántos hay en el grupo'],
        ['toMap', 'Map; falla si hay claves repetidas'],
      ],
      explain: 'Los Collectors son la caja de herramientas final de un stream.',
    },
    {
      type: 'flash',
      prompt: '¿Qué diferencia hay entre map y flatMap?',
      answer: 'map transforma cada elemento en exactamente otro elemento (1 a 1). flatMap transforma cada elemento en un Stream de elementos y los aplana en un único Stream; sirve para listas de listas o para expandir un elemento en varios.',
      explain: 'Ejemplo corto: lista de pedidos → flatMap(pedido -> pedido.lineas().stream()) → todas las líneas.',
    },
  ],
  glossary: [
    { term: 'reduce', def: 'Combina todos los elementos de un stream en un solo valor.' },
    { term: 'Collector', def: 'Receta que dice cómo reunir el resultado de un stream (toList, groupingBy...).' },
    { term: 'groupingBy', def: 'Agrupa elementos en un Map según una clasificación.' },
    { term: 'flatMap', def: 'Aplana: convierte cada elemento en un stream y los une en uno.' },
    { term: 'Efecto secundario', def: 'Cambiar algo fuera de la función. En streams conviene evitarlo.' },
  ],
  pc: {
    title: 'Analiza datos de ventas',
    steps: [
      'Crea un `record Venta(String producto, String ciudad, double monto)` y una lista de 8 ventas inventadas.',
      'Calcula el total vendido por ciudad con `groupingBy` y `summingDouble`.',
      'Obtén la venta más grande con `max(Comparator.comparingDouble(...))` y maneja el `Optional`.',
      'Prueba `toMap` con una clave repetida y luego arréglalo con una función de mezcla.',
    ],
  },
};
