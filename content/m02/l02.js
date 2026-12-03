const j = String.raw;

export default {
  id: 'm02-l02',
  emoji: 'λ',
  title: 'Lambdas e interfaces funcionales',
  minutes: 7,
  cards: [
    {
      title: 'Una lambda es una receta corta sin nombre',
      kid: 'Imagina que quieres darle una instrucción a alguien: "al terminar, apaga la luz". No hace falta escribir un manual con título; la dices en una frase y listo. Eso es una lambda.',
      tech: 'Una **lambda** es una función anónima: `(parámetros) -> expresión`. Permite pasar comportamiento como si fuera un dato. Es la base de los Streams y de gran parte de Spring.',
      code: j`Runnable r = () -> System.out.println("hola");
r.run();

Comparator<String> porLargo = (a, b) -> a.length() - b.length();`,
    },
    {
      title: 'Interfaz funcional: una sola pregunta posible',
      kid: 'Una lambda necesita saber qué "forma" tiene la receta. Esa forma es una interfaz con un único método pendiente por definir.',
      tech: 'Una **interfaz funcional** tiene exactamente **un** método abstracto. La lambda es su implementación. `@FunctionalInterface` es opcional pero hace que el compilador valide que sigue teniendo uno solo.',
      code: j`@FunctionalInterface
interface Saludo {
    String decir(String nombre);
}
Saludo s = nombre -> "Hola " + nombre;
s.decir("Ana");   // Hola Ana`,
    },
    {
      title: 'Las cuatro grandes de java.util.function',
      kid: 'Casi todas las recetas caen en cuatro tipos: una que responde sí/no, una que transforma, una que solo hace algo, y una que fabrica algo.',
      tech: '`Predicate<T>`: T → boolean (`test`). `Function<T,R>`: T → R (`apply`). `Consumer<T>`: T → nada (`accept`). `Supplier<T>`: nada → T (`get`). Además `UnaryOperator<T>` (T → T) y `BiFunction<A,B,R>`.',
      code: j`Predicate<Integer> par = n -> n % 2 == 0;
Function<String, Integer> largo = s -> s.length();
Consumer<String> imprimir = s -> System.out.println(s);
Supplier<Double> azar = () -> Math.random();

par.test(4);        // true
largo.apply("hola");// 4`,
    },
    {
      title: 'Referencias a método: la versión aún más corta',
      kid: 'Si la receta es solo "llama a esta herramienta que ya existe", basta con señalar la herramienta.',
      tech: 'Si la lambda solo llama a un método existente, se abrevia con `::`. Formas: `String::length` (método de instancia), `System.out::println` (de un objeto concreto), `Integer::parseInt` (estático), `Persona::new` (constructor).',
      code: j`Function<String, Integer> f1 = s -> s.length();
Function<String, Integer> f2 = String::length;     // equivalente

list.forEach(System.out::println);`,
    },
    {
      title: 'Combinar funciones',
      kid: 'Puedes encadenar recetas: "primero duplica, luego suma uno".',
      tech: '`andThen` ejecuta una y luego otra; `compose` lo hace al revés. En `Predicate` hay `and`, `or` y `negate`. `Comparator` se arma con `comparing(...)` y `thenComparing(...)`.',
      code: j`Function<Integer,Integer> doble = x -> x * 2;
Function<Integer,Integer> mas1  = x -> x + 1;
doble.andThen(mas1).apply(5);   // 11  (5*2, luego +1)
doble.compose(mas1).apply(5);   // 12  (5+1, luego *2)

people.sort(Comparator.comparing(Persona::edad).thenComparing(Persona::nombre));`,
    },
    {
      title: 'Capturar variables: deben ser "efectivamente finales"',
      kid: 'La receta se escribe ahora, pero se ejecuta después. Si el ingrediente cambiara en medio, nadie sabría con cuál versión cocinar. Por eso lo que captura no puede cambiar.',
      tech: 'Una lambda solo puede usar variables locales que **no se reasignen** (*effectively final*). Sí puede modificar el contenido de un objeto (por ejemplo, agregar a una lista). Para contar, usa `AtomicInteger` o un Stream.',
      code: j`int contador = 0;
lista.forEach(x -> contador++);       // ERROR de compilación

AtomicInteger c = new AtomicInteger();
lista.forEach(x -> c.incrementAndGet());   // ok`,
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`Predicate<Integer> par = n -> n % 2 == 0;
System.out.println(par.test(4) + " " + par.test(7));`,
      options: ['true false', 'false true', 'true true', 'Error de compilación'],
      answer: 0,
      explain: '`test` aplica la condición: 4 es par (true), 7 no (false).',
    },
    {
      type: 'output',
      code: j`Function<Integer, Integer> doble = x -> x * 2;
Function<Integer, Integer> mas1 = x -> x + 1;
System.out.println(doble.andThen(mas1).apply(5));`,
      options: ['11', '12', '10', '7'],
      answer: 0,
      explain: '`andThen` ejecuta primero `doble` (5 → 10) y después `mas1` (10 → 11).',
    },
    {
      type: 'output',
      code: j`Function<Integer, Integer> doble = x -> x * 2;
Function<Integer, Integer> mas1 = x -> x + 1;
System.out.println(doble.compose(mas1).apply(5));`,
      options: ['12', '11', '10', '7'],
      answer: 0,
      explain: '`compose` va al revés: primero `mas1` (5 → 6) y luego `doble` (6 → 12).',
    },
    {
      type: 'output',
      code: j`List<String> l = new ArrayList<>(List.of("kiwi", "fig", "banana"));
l.sort(Comparator.comparing(String::length));
System.out.println(l);`,
      options: ['[fig, kiwi, banana]', '[banana, kiwi, fig]', '[fig, banana, kiwi]', '[kiwi, fig, banana]'],
      answer: 0,
      explain: 'Se ordena por longitud ascendente: fig (3), kiwi (4), banana (6).',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿En qué línea está el error?',
      code: j`int contador = 0;
List<Integer> lista = List.of(1, 2, 3);
lista.forEach(n -> contador++);
System.out.println(contador);`,
      answer: 3,
      explain: 'La lambda intenta modificar una variable local capturada. Debe ser efectivamente final: usa `AtomicInteger` o `lista.size()`.',
    },
    {
      type: 'fill',
      prompt: 'Completa la referencia a método equivalente a `s -> s.length()`.',
      code: j`Function<String, Integer> f = String::____;`,
      options: ['length', 'size', 'count', 'len'],
      answer: 0,
      explain: '`String::length` apunta al método `length()` de String. Los otros nombres no existen en `String`.',
    },
    {
      type: 'tf',
      prompt: 'Una lambda se puede usar con cualquier interfaz de Java.',
      answer: false,
      explain: 'Solo con interfaces funcionales: las que tienen **un único** método abstracto.',
    },
    {
      type: 'match',
      prompt: 'Une cada interfaz con su "forma".',
      pairs: [
        ['Predicate<T>', 'T → boolean'],
        ['Function<T,R>', 'T → R'],
        ['Consumer<T>', 'T → nada'],
        ['Supplier<T>', 'nada → T'],
        ['UnaryOperator<T>', 'T → T'],
      ],
      explain: 'Si reconoces la forma, sabes qué interfaz necesitas.',
    },
    {
      type: 'quiz',
      prompt: '¿Cuál de estas lambdas encaja en `Supplier<String>`?',
      options: ['() -> "hola"', 's -> "hola"', '(a, b) -> "hola"', 's -> System.out.println(s)'],
      answer: 0,
      explain: 'Un `Supplier` no recibe nada y devuelve algo: `() -> valor`.',
    },
    {
      type: 'flash',
      prompt: '¿Qué es una interfaz funcional y para qué sirve @FunctionalInterface?',
      answer: 'Una interfaz con exactamente un método abstracto, por lo que se puede implementar con una lambda o referencia a método. La anotación es opcional: hace que el compilador falle si alguien agrega un segundo método abstracto.',
      explain: 'Ejemplos: Runnable, Comparator, Predicate, Function.',
    },
  ],
  glossary: [
    { term: 'Lambda', def: 'Función anónima: (parámetros) -> cuerpo.' },
    { term: 'Interfaz funcional', def: 'Interfaz con un solo método abstracto; se puede implementar con una lambda.' },
    { term: 'Predicate', def: 'Función T → boolean, método test.' },
    { term: 'Function', def: 'Función T → R, método apply.' },
    { term: 'Referencia a método', def: 'Forma corta con :: de una lambda que solo llama a un método.' },
    { term: 'Effectively final', def: 'Variable local que nunca se reasigna; la única que puede capturar una lambda.' },
  ],
  pc: {
    title: 'Practica lambdas y comparadores',
    steps: [
      'Crea un `record Persona(String nombre, int edad)` y una lista con 5 personas.',
      'Ordénala por edad, y luego por nombre, con `Comparator.comparing(...).thenComparing(...)`.',
      'Escribe un `Predicate<Persona>` para mayores de 18 y combínalo con `and` / `negate`.',
      'Reescribe una lambda como referencia a método con `::`.',
    ],
  },
};
