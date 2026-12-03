const j = String.raw;

export default {
  id: 'm02-l05',
  emoji: '🎁',
  title: 'Optional: adiós a los NullPointerException',
  minutes: 6,
  cards: [
    {
      title: 'El problema del null',
      kid: 'Te dicen "tráeme la caja de la repisa" y la repisa está vacía. Si intentas abrir la caja que no existe, te caes. Un `Optional` es una caja que dice claramente: "puede que adentro haya algo o puede que no".',
      tech: '`null` significa "ausencia", pero nada en el tipo lo avisa, y usarlo lanza `NullPointerException`. `Optional<T>` es un contenedor que **obliga** a considerar el caso vacío. Se usa sobre todo como **tipo de retorno** de métodos que pueden no encontrar nada.',
      code: j`Optional<String> o1 = Optional.of("hola");        // tiene valor
Optional<String> o2 = Optional.empty();          // vacío
Optional<String> o3 = Optional.ofNullable(null); // vacío si es null`,
      warn: '`Optional.of(null)` lanza `NullPointerException`. Si el valor puede ser null, usa `ofNullable`.',
    },
    {
      title: 'Sacar el valor sin romper nada',
      kid: 'En vez de abrir la caja a ciegas, tienes un plan B: "si está vacía, usa esto otro".',
      tech: '`orElse(valor)` da un valor por defecto. `orElseGet(supplier)` lo calcula solo si hace falta. `orElseThrow(...)` lanza tu excepción si está vacío. Evita `get()` a ciegas: lanza `NoSuchElementException`.',
      code: j`Optional<String> o = Optional.empty();
o.orElse("sin dato");                        // "sin dato"
o.orElseGet(() -> calcular());               // solo calcula si está vacío
o.orElseThrow(() -> new IllegalStateException("falta"));
o.get();                                     // NoSuchElementException`,
    },
    {
      title: 'orElse contra orElseGet',
      kid: '`orElse` prepara el plan B siempre, aunque no lo necesites. `orElseGet` solo lo prepara si de verdad hace falta.',
      tech: 'El argumento de `orElse(x)` **se evalúa siempre**, incluso con el Optional lleno. Si crear ese valor es costoso (consulta, objeto grande), usa `orElseGet(() -> ...)`, que es perezoso.',
      code: j`static String crear() { System.out.print("creando "); return "x"; }

Optional.of("a").orElse(crear());          // imprime "creando"
Optional.of("b").orElseGet(() -> crear()); // no imprime nada`,
    },
    {
      title: 'Transformar sin preguntar si es null',
      kid: 'Puedes pedirle a la caja "si hay algo, conviértelo en esto", y si estaba vacía, simplemente sigue vacía sin romperse.',
      tech: '`map` transforma el valor si existe. `filter` lo conserva solo si cumple una condición. `flatMap` se usa cuando la función ya devuelve un Optional. `ifPresent` y `ifPresentOrElse` ejecutan una acción.',
      code: j`Optional.of("hola").map(String::toUpperCase).orElse("vacío");   // HOLA
Optional.<String>empty().map(String::length).orElse(-1);       // -1

usuario.ifPresentOrElse(
    u -> System.out.println(u),
    () -> System.out.println("no existe"));`,
    },
    {
      title: 'Cuándo usarlo y cuándo no',
      kid: 'La caja de "quizá hay algo" sirve para lo que te devuelven, no para guardarla en todas partes.',
      tech: '**Sí**: como retorno (`Optional<Usuario> buscarPorId(...)`, y es lo que usan Spring Data y los streams con `findFirst`). **No**: como campo de una clase, parámetro de método o elemento de una colección; no se serializa bien y añade ruido.',
      tip: 'Nunca devuelvas un `Optional` que sea `null`. Si es "sin valor", devuelve `Optional.empty()`.',
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`System.out.println(
    Optional.of("hola").map(String::toUpperCase).orElse("vacío")
);`,
      options: ['HOLA', 'vacío', 'hola', 'Optional[HOLA]'],
      answer: 0,
      explain: 'Tiene valor, así que `map` lo transforma y `orElse` no se usa.',
    },
    {
      type: 'output',
      code: j`Optional<String> o = Optional.ofNullable(null);
System.out.println(o.map(String::length).orElse(-1));`,
      options: ['-1', '0', 'null', 'NullPointerException'],
      answer: 0,
      explain: 'El Optional está vacío, `map` no hace nada y `orElse` entrega -1.',
    },
    {
      type: 'output',
      code: j`public class Main {
    static String crear() {
        System.out.print("creando ");
        return "x";
    }
    public static void main(String[] args) {
        Optional.of("a").orElse(crear());
        Optional.of("b").orElseGet(() -> crear());
        System.out.println("fin");
    }
}`,
      options: ['creando fin', 'fin', 'creando creando fin', 'Error de compilación'],
      answer: 0,
      explain: '`orElse(crear())` evalúa `crear()` siempre; `orElseGet` solo lo ejecuta si el Optional está vacío, y aquí no lo está.',
    },
    {
      type: 'output',
      code: j`Optional<String> o = Optional.empty();
try {
    o.get();
} catch (NoSuchElementException e) {
    System.out.println("vacío");
}`,
      options: ['vacío', 'null', 'No imprime nada', 'NullPointerException'],
      answer: 0,
      explain: '`get()` sobre un Optional vacío lanza `NoSuchElementException`. Por eso es mejor usar `orElse`, `orElseGet` u `orElseThrow`.',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿En qué línea está el error?',
      code: j`Optional<String> a = Optional.of("hola");
Optional<String> b = "hola";
System.out.println(a.isPresent() + " " + b.isPresent());`,
      answer: 2,
      explain: 'Un `String` no es un `Optional<String>`. Hay que envolverlo: `Optional.of("hola")`.',
    },
    {
      type: 'fill',
      prompt: 'El valor puede ser null. ¿Qué método debes usar para crear el Optional?',
      code: j`String valor = System.getProperty("app.nombre");   // puede ser null
Optional<String> o = Optional.____(valor);`,
      options: ['ofNullable', 'of', 'empty', 'wrap'],
      answer: 0,
      explain: '`ofNullable` devuelve un Optional vacío si el valor es null. `of` lanzaría NullPointerException.',
    },
    {
      type: 'tf',
      prompt: 'Es buena práctica usar `Optional` como campo de una entidad o como parámetro de un método.',
      answer: false,
      explain: 'Está pensado para valores de **retorno**. Como campo o parámetro añade ruido y no se serializa bien.',
    },
    {
      type: 'quiz',
      prompt: '¿Qué devuelve `list.stream().findFirst()`?',
      options: ['Optional<T>', 'T', 'Stream<T>', 'List<T>'],
      answer: 0,
      explain: 'Como la lista podría estar vacía, devuelve un `Optional` para obligarte a manejar la ausencia.',
    },
    {
      type: 'match',
      prompt: 'Une cada método con su comportamiento.',
      pairs: [
        ['orElse(x)', 'Valor por defecto, se evalúa siempre'],
        ['orElseGet(fn)', 'Valor por defecto, solo si hace falta'],
        ['orElseThrow(fn)', 'Lanza tu excepción si está vacío'],
        ['ifPresent(fn)', 'Ejecuta una acción si hay valor'],
        ['isPresent()', 'true si contiene un valor'],
      ],
      explain: 'Casi nunca necesitarás `get()` si usas bien estas.',
    },
    {
      type: 'flash',
      prompt: '¿Por qué conviene Optional y cuándo no usarlo?',
      answer: 'Hace explícito en el tipo que un resultado puede estar ausente y obliga a tratarlo, reduciendo NullPointerException. Se usa como tipo de retorno; no como campo, parámetro ni dentro de colecciones.',
      explain: 'Menciona map/orElse/orElseThrow como forma idiomática de usarlo.',
    },
  ],
  glossary: [
    { term: 'Optional', def: 'Contenedor que puede tener un valor o estar vacío.' },
    { term: 'NullPointerException', def: 'Error por usar una referencia null.' },
    { term: 'orElse', def: 'Entrega un valor por defecto si el Optional está vacío (se evalúa siempre).' },
    { term: 'orElseGet', def: 'Igual que orElse, pero calcula el valor solo cuando hace falta.' },
    { term: 'orElseThrow', def: 'Lanza una excepción si el Optional está vacío.' },
  ],
  pc: {
    title: 'Un buscador sin null',
    steps: [
      'Crea un método `Optional<Usuario> buscar(List<Usuario> lista, String nombre)` con streams y `findFirst`.',
      'Muestra el correo del usuario o "sin correo" con `map` y `orElse`.',
      'Lanza una excepción propia con `orElseThrow` si no se encuentra.',
      'Prueba `Optional.of(null)` y compara con `ofNullable(null)`.',
    ],
  },
};
