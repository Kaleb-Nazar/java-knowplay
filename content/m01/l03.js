const j = String.raw;

export default {
  id: 'm01-l03',
  emoji: '🧵',
  title: 'Strings: inmutables, equals y StringBuilder',
  minutes: 6,
  cards: [
    {
      title: 'Un String no se modifica: se reemplaza',
      kid: 'Un texto en Java es como una frase tallada en una piedra. Si quieres cambiarla, no la borras: talles otra piedra nueva y dejas la vieja como estaba.',
      tech: 'Los `String` son **inmutables**: cada "cambio" crea un objeto nuevo. Por eso `s.toUpperCase()` devuelve un texto nuevo y no modifica `s`.',
      code: j`String s = "java";
s.toUpperCase();              // el resultado se tira a la basura
System.out.println(s);        // java
s = s.toUpperCase();          // ahora sí guardamos el nuevo
System.out.println(s);        // JAVA`,
    },
    {
      title: '== contra equals',
      kid: '`==` pregunta: "¿son LA MISMA casa?". `equals` pregunta: "¿son casas IGUALES por dentro?". Dos casas gemelas son iguales, pero no son la misma.',
      tech: '`==` compara **referencias** (si es el mismo objeto). `equals` compara el **contenido**. Para textos, usa siempre `equals`.',
      code: j`String a = new String("hola");
String b = new String("hola");
System.out.println(a == b);       // false
System.out.println(a.equals(b));  // true`,
      tip: 'Pon el literal primero para evitar errores con null: `"admin".equals(usuario)` nunca lanza NullPointerException, pero `usuario.equals("admin")` sí si usuario es null.',
    },
    {
      title: 'El string pool: el álbum sin repetidos',
      kid: 'Java guarda las frases repetidas una sola vez, como un álbum de estampas que no repite ninguna: si escribes "hola" dos veces, ambas apuntan a la misma estampa.',
      tech: 'Los **literales** (`"hola"`) viven en el *string pool* y se reutilizan. Con `new String("hola")` se crea un objeto aparte, fuera del pool.',
      code: j`String x = "hola";
String y = "hola";
System.out.println(x == y);   // true (mismo literal en el pool)`,
      warn: 'Que `==` funcione con literales es un detalle interno. No te apoyes en eso: compara siempre con `equals`.',
    },
    {
      title: 'Métodos que usarás todo el tiempo',
      kid: 'Son como las herramientas de una navaja suiza para cortar, medir y buscar dentro de un texto.',
      tech: 'Los más comunes: `length()`, `charAt()`, `substring()`, `contains()`, `split()`, `strip()`/`trim()`, `isBlank()`, `String.join()`. Recuerda: todos devuelven un valor nuevo.',
      code: j`String t = "  Hola Mundo  ";
t.length();                 // 14
t.strip();                  // "Hola Mundo"
"Java".charAt(1);           // 'a'
"Java".substring(1, 3);     // "av"  (del 1 al 2)
"a,b,c".split(",");         // ["a", "b", "c"]
String.join("-", "a", "b"); // "a-b"
"  ".isBlank();             // true`,
    },
    {
      title: 'StringBuilder: el cuaderno en vez de la piedra',
      kid: 'Si cada palabra que añades te obliga a tallar una piedra nueva, terminas agotado. Con un cuaderno (StringBuilder) escribes encima sin empezar de cero.',
      tech: '`StringBuilder` es **mutable**. En bucles o al armar textos largos evita concatenar con `+`, que crea un String nuevo en cada vuelta.',
      code: j`StringBuilder sb = new StringBuilder();
for (int i = 0; i < 3; i++) {
    sb.append(i).append(",");
}
System.out.println(sb);       // 0,1,2,`,
    },
    {
      title: 'Bloques de texto: carteles largos sin dolor',
      kid: 'Para escribir un cartel largo con varias líneas sin tener que dibujar a mano cada salto de renglón.',
      tech: 'Los **text blocks** (Java 15) se escriben con tres comillas `"""`. Son ideales para JSON, SQL o HTML dentro del código.',
      code: j`String json = """
    {
      "nombre": "Ana",
      "edad": 25
    }
    """;`,
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`String s = "java";
s.toUpperCase();
System.out.println(s);`,
      options: ['java', 'JAVA', 'Error de compilación', 'null'],
      answer: 0,
      explain: 'Los Strings son inmutables: `toUpperCase()` devuelve un texto nuevo y aquí no se guarda en ningún lado.',
    },
    {
      type: 'output',
      code: j`String a = new String("hola");
String b = new String("hola");
System.out.println(a == b);
System.out.println(a.equals(b));`,
      options: ['false y luego true', 'true y luego true', 'false y luego false', 'true y luego false'],
      answer: 0,
      explain: '`new` crea dos objetos distintos, así que `==` da false. Pero su contenido es igual, así que `equals` da true.',
    },
    {
      type: 'tf',
      prompt: 'Para comparar el contenido de dos Strings se debe usar `==`.',
      answer: false,
      explain: '`==` compara referencias (si es el mismo objeto). Para comparar el contenido se usa `equals`.',
    },
    {
      type: 'quiz',
      prompt: '¿Por qué conviene `StringBuilder` en lugar de `+` dentro de un bucle largo?',
      options: [
        '`+` crea un String nuevo en cada vuelta; StringBuilder modifica un mismo buffer',
        'StringBuilder es más corto de escribir',
        '`+` no funciona dentro de bucles',
        'StringBuilder es inmutable',
      ],
      answer: 0,
      explain: 'Como los String son inmutables, cada `+` crea un objeto nuevo. `StringBuilder` es mutable y evita ese trabajo extra.',
    },
    {
      type: 'fill',
      prompt: 'Completa para evitar un NullPointerException cuando `usuario` es null.',
      code: j`String usuario = null;
if (____.equals(usuario)) {
    System.out.println("Es admin");
}`,
      options: ['"admin"', 'usuario', 'usuario.length()', 'null'],
      answer: 0,
      explain: 'Con el literal primero, `"admin".equals(null)` simplemente da false. Si fuera `usuario.equals("admin")` con usuario null, lanzaría NullPointerException.',
    },
    {
      type: 'output',
      code: j`String t = "Java";
System.out.println(t.substring(1, 3));`,
      options: ['av', 'ava', 'Ja', 'va'],
      answer: 0,
      explain: '`substring(1, 3)` toma desde el índice 1 hasta el 3 **sin incluirlo**: posiciones 1 y 2, o sea "av".',
    },
    {
      type: 'bug',
      prompt: 'Este método casi nunca detecta el comando "salir". ¿Dónde está el error?',
      code: j`static void saludar(String comando) {
    if (comando == "salir") {
        System.out.println("Adiós");
    }
}`,
      answer: 2,
      explain: 'Compara con `==` en lugar de `equals`. Con textos que vienen de fuera (teclado, red, base de datos) casi nunca serán el mismo objeto.',
    },
    {
      type: 'order',
      prompt: 'Ordena el código para imprimir a-b-c con un StringBuilder.',
      items: [
        'StringBuilder sb = new StringBuilder();',
        'sb.append("a");',
        'sb.append("-b");',
        'sb.append("-c");',
        'System.out.println(sb);',
      ],
      explain: 'Primero se crea el builder, luego se agregan las partes en orden y al final se imprime.',
    },
    {
      type: 'match',
      prompt: 'Une cada método con lo que hace.',
      pairs: [
        ['strip()', 'Quita espacios al inicio y al final'],
        ['split(",")', 'Parte el texto en un arreglo'],
        ['isBlank()', 'true si está vacío o solo tiene espacios'],
        ['substring(1, 3)', 'Toma del índice 1 al 2'],
        ['contains("av")', 'true si incluye ese texto'],
      ],
      explain: 'Ten presente que todos devuelven un resultado: el String original nunca cambia.',
    },
    {
      type: 'flash',
      prompt: '¿Por qué String es inmutable y qué ventajas trae?',
      answer: 'Una vez creado, su contenido no cambia. Eso permite compartirlo de forma segura entre hilos, usarlo como clave de un HashMap (su hashCode no varía), reutilizarlo en el string pool y evita que alguien lo altere por accidente.',
      explain: 'Cierra con: "por eso, para armar textos largos, se usa StringBuilder".',
    },
  ],
  glossary: [
    { term: 'Inmutable', def: 'Que no puede cambiar después de creado. Los String lo son.' },
    { term: 'String pool', def: 'Zona de memoria donde Java reutiliza los textos literales repetidos.' },
    { term: 'equals', def: 'Método que compara el contenido de dos objetos (no su dirección).' },
    { term: 'StringBuilder', def: 'Texto mutable, pensado para armar cadenas largas eficientemente.' },
    { term: 'Text block', def: 'Texto de varias líneas escrito entre tres comillas (Java 15).' },
  ],
  pc: {
    title: 'Practica con textos',
    steps: [
      'Prueba `==` y `equals` con `new String` y con literales.',
      'Arma con StringBuilder una cadena de 1 a 10 separada por comas.',
      'Escribe un JSON con un text block e imprímelo.',
      'Usa `split` y `String.join` para convertir "a,b,c" en "a-b-c".',
    ],
  },
};
