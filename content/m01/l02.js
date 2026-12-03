const j = String.raw;

export default {
  id: 'm01-l02',
  emoji: '📦',
  title: 'Tipos y variables: primitivos, referencias y var',
  minutes: 6,
  cards: [
    {
      title: 'Una variable es una caja con etiqueta',
      kid: 'Imagina una caja con una etiqueta. La etiqueta dice qué tipo de cosa guarda (un número, una palabra) y el nombre de la caja. Si dice "números", no puedes meter una palabra.',
      tech: 'Una variable tiene **tipo**, **nombre** y **valor**. Java es de **tipado estático**: el tipo se decide al declarar la variable y ya no cambia.',
      code: j`int edad = 25;
String nombre = "Ana";
double precio = 19.99;
boolean activo = true;`,
    },
    {
      title: 'Los primitivos: monedas sueltas',
      kid: 'Un primitivo es una moneda: el valor está directo dentro de la caja, sin intermediarios.',
      tech: 'Hay 8 tipos **primitivos**: `byte`, `short`, `int`, `long`, `float`, `double`, `char` y `boolean`. Los que más usarás: `int`, `long`, `double` y `boolean`. Guardan el valor directamente.',
      code: j`int pequeno = 2_000_000_000;
long grande = 3_000_000_000L;   // la L final es obligatoria
float f = 1.5f;                 // la f final también
char letra = 'A';               // comillas simples`,
      warn: 'Un `int` llega solo hasta 2,147,483,647. Si te pasas, Java no avisa: da la vuelta y se vuelve negativo (overflow).',
    },
    {
      title: 'Las referencias: la dirección de una casa',
      kid: 'Un objeto, como un texto, es una casa. La variable no guarda la casa: guarda su dirección. Dos variables pueden tener la misma dirección y entonces comparten la misma casa.',
      tech: 'Las variables de clases (`String`, `List`, tus propias clases) guardan una **referencia** a un objeto en el *heap*. `null` significa "no apunta a nada"; usar una referencia nula lanza `NullPointerException`.',
      code: j`String a = "hola";
String b = a;       // b apunta al mismo objeto
String c = null;    // no apunta a nada
c.length();         // NullPointerException`,
    },
    {
      title: 'var: deja que Java ponga la etiqueta',
      kid: 'Si ya es obvio qué hay en la caja, no hace falta escribir la etiqueta: Java la escribe sola.',
      tech: '`var` (Java 10) **infiere** el tipo a partir del valor. Sigue siendo tipado estático: no es como las variables de JavaScript. Solo sirve en variables **locales** (no en campos ni parámetros).',
      code: j`var lista = new ArrayList<String>();   // ArrayList<String>
var total = 10;                       // int
total = "hola";                       // ERROR: ya es int`,
      tip: 'Úsalo cuando el tipo salta a la vista. Si hace el código más difícil de leer, escribe el tipo completo.',
    },
    {
      title: 'Wrappers: la moneda dentro de una cajita',
      kid: 'Algunas bolsas (las listas) solo aceptan cajitas, no monedas sueltas. Por eso cada moneda tiene su cajita: la de `int` es `Integer`.',
      tech: 'Cada primitivo tiene su **wrapper**: `Integer`, `Long`, `Double`, `Boolean`... Java convierte solo entre ambos (**autoboxing**). Las colecciones solo guardan objetos, así que usan wrappers.',
      code: j`Integer a = 127, b = 127;
Integer c = 1000, d = 1000;
System.out.println(a == b);       // true
System.out.println(c == d);       // false
System.out.println(c.equals(d));  // true`,
      warn: 'Con wrappers, `==` compara referencias. Java reutiliza los Integer entre -128 y 127, y por eso el primer caso "funciona". Compara siempre con `equals`.',
    },
    {
      title: 'Conversiones y la división que sorprende',
      kid: 'Pasar agua de un vaso grande a uno chico puede derramar. Y si repartes 5 galletas entre 2 niños sin partir galletas, a cada uno le tocan 2.',
      tech: 'Ir a un tipo más grande es automático (`int` → `long`). Ir a uno más chico requiere un **cast** y puede perder datos. Dividir dos enteros da un entero: `5 / 2` es `2`.',
      code: j`double d = 9.99;
int i = (int) d;            // 9 (trunca, no redondea)
int x = 5 / 2;              // 2
double y = 5 / 2.0;         // 2.5`,
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`int a = 7;
int b = 2;
System.out.println(a / b);`,
      options: ['3', '3.5', '4', 'Error de compilación'],
      answer: 0,
      explain: 'Dividir dos `int` da un `int`: se descarta la parte decimal. Para obtener 3.5 habría que usar `7 / 2.0`.',
    },
    {
      type: 'output',
      code: j`double d = 9.99;
int i = (int) d;
System.out.println(i);`,
      options: ['9', '10', '9.99', 'Error de compilación'],
      answer: 0,
      explain: 'El cast a `int` **trunca**: corta los decimales, no redondea.',
    },
    {
      type: 'quiz',
      prompt: '¿Cuál de estos NO es un tipo primitivo de Java?',
      options: ['String', 'int', 'boolean', 'char'],
      answer: 0,
      explain: '`String` es una clase (un tipo de referencia). Se escribe con mayúscula inicial, igual que las demás clases.',
    },
    {
      type: 'tf',
      prompt: '`var` hace que Java sea de tipado dinámico.',
      answer: false,
      explain: 'El tipo se infiere al compilar y ya no cambia. `var total = 10; total = "hola";` no compila.',
    },
    {
      type: 'output',
      code: j`Integer a = 127, b = 127;
Integer c = 1000, d = 1000;
System.out.println((a == b) + " " + (c == d));`,
      options: ['true false', 'true true', 'false false', 'false true'],
      answer: 0,
      explain: 'Java reutiliza los objetos `Integer` entre -128 y 127, así que `a == b` es true. Con 1000 son objetos distintos. Moraleja: usa `equals`.',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿Qué línea tiene el problema?',
      code: j`int edad = 30;
String nombre = "Ana";
boolean mayor = "true";
System.out.println(nombre + mayor);`,
      answer: 3,
      explain: 'A un `boolean` solo se le pueden asignar `true` o `false`, no el texto `"true"`.',
    },
    {
      type: 'fill',
      prompt: '¿Qué tipo le corresponde a un precio con decimales?',
      code: j`____ precio = 19.99;
System.out.println(precio);`,
      options: ['double', 'int', 'String', 'boolean'],
      answer: 0,
      explain: '`double` guarda decimales de 64 bits. Es el tipo decimal por defecto en Java.',
    },
    {
      type: 'match',
      prompt: 'Une cada tipo con lo que guarda.',
      pairs: [
        ['int', 'Entero de 32 bits'],
        ['double', 'Decimal de 64 bits'],
        ['boolean', 'true o false'],
        ['char', 'Un solo carácter'],
        ['null', 'Referencia que no apunta a nada'],
      ],
      explain: 'Estos son los tipos que verás todos los días.',
    },
    {
      type: 'flash',
      prompt: '¿Qué diferencia hay entre un tipo primitivo y un tipo de referencia?',
      answer: 'Un primitivo (int, double, boolean...) guarda el valor directamente. Una variable de referencia guarda la dirección de un objeto en el heap, y puede ser null.',
      explain: 'Suma puntos mencionando los wrappers (Integer, Double...) y el autoboxing.',
    },
  ],
  glossary: [
    { term: 'Primitivo', def: 'Tipo que guarda el valor directo: int, long, double, boolean, char, byte, short, float.' },
    { term: 'Referencia', def: 'La "dirección" de un objeto en memoria. Puede ser null.' },
    { term: 'var', def: 'Deja que Java infiera el tipo de una variable local. Sigue siendo tipado estático.' },
    { term: 'Autoboxing', def: 'Conversión automática entre un primitivo y su wrapper (int ↔ Integer).' },
    { term: 'NullPointerException', def: 'Error al usar una referencia que es null.' },
    { term: 'Cast', def: 'Conversión explícita a otro tipo, por ejemplo (int) 9.99.' },
  ],
  pc: {
    title: 'Explora los tipos con tus propias manos',
    steps: [
      'Crea `Tipos.java` y declara un int, long, double, boolean y char.',
      'Imprime `Integer.MAX_VALUE` y `Integer.MAX_VALUE + 1` y observa el overflow.',
      'Prueba `5 / 2`, `5 / 2.0` y `(double) 5 / 2`.',
      'Compara dos Integer de 127 y de 1000 con `==` y con `equals`.',
    ],
  },
};
