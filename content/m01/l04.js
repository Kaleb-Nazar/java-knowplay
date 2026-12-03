const j = String.raw;

export default {
  id: 'm01-l04',
  emoji: '🔀',
  title: 'Flujo de control y switch moderno',
  minutes: 6,
  cards: [
    {
      title: 'if/else y el operador ternario',
      kid: 'Es un semáforo: si está en verde, pasas; si no, esperas. El ternario es la versión de una sola línea.',
      tech: '`if/else` decide qué bloque ejecutar según una condición `boolean`. El **ternario** `cond ? a : b` devuelve `a` o `b` y sirve para asignar valores en una línea.',
      code: j`int edad = 20;
if (edad >= 18) {
    System.out.println("Mayor");
} else {
    System.out.println("Menor");
}
String tipo = edad >= 18 ? "Mayor" : "Menor";`,
    },
    {
      title: 'Bucles: repetir sin cansarse',
      kid: 'Un bucle es como decir "da 3 vueltas a la cancha" en lugar de repetir "da una vuelta" tres veces.',
      tech: '`for` cuando sabes cuántas vueltas. `for-each` para recorrer colecciones y arreglos. `while` mientras se cumpla una condición. `break` sale del bucle; `continue` salta a la siguiente vuelta.',
      code: j`for (int i = 0; i < 3; i++) {
    System.out.print(i + " ");        // 0 1 2
}
int[] nums = {4, 5, 6};
for (int n : nums) {
    System.out.print(n + " ");        // 4 5 6
}
int k = 3;
while (k > 0) {
    k--;
}`,
    },
    {
      title: 'El switch clásico y su trampa',
      kid: 'Es un letrero con flechas hacia puertas. Si olvidas cerrar una puerta con `break`, sigues de largo y entras también a la siguiente.',
      tech: 'En el `switch` clásico, sin `break` se ejecutan los casos siguientes aunque no coincidan. Ese comportamiento se llama **fall-through** y es fuente de errores.',
      code: j`int n = 2;
switch (n) {
    case 1: System.out.print("A");
    case 2: System.out.print("B");   // entra aquí...
    case 3: System.out.print("C");   // ...y cae aquí también
        break;
    default: System.out.print("D");
}                                    // imprime BC`,
      warn: 'Olvidar un `break` es uno de los errores clásicos. Por eso existe la versión moderna.',
    },
    {
      title: 'switch moderno: con flechas y que devuelve valor',
      kid: 'Ahora cada flecha lleva directo a su puerta y la cierra sola. Y el letrero te entrega el resultado.',
      tech: 'Con `->` **no hay fall-through**, el switch puede devolver un valor (es una **expresión**), acepta varios valores por caso y es estable desde Java 14. Debe cubrir todos los casos.',
      code: j`String dia = "SAB";
String tipo = switch (dia) {
    case "SAB", "DOM" -> "Fin de semana";
    case "LUN", "MAR", "MIE", "JUE", "VIE" -> "Entre semana";
    default -> "Desconocido";
};`,
    },
    {
      title: 'Cuando un caso necesita varias líneas: yield',
      kid: 'Si la puerta lleva a un cuarto con varias cosas por hacer, al final tienes que decir cuál es tu resultado.',
      tech: 'Dentro de un bloque `{ }` de un switch-expresión se usa `yield` para devolver el valor. No se usa `return`.',
      code: j`int puntos = switch (nivel) {
    case 1 -> 10;
    case 2 -> {
        int bono = 5;
        yield 20 + bono;
    }
    default -> 0;
};`,
    },
    {
      title: 'Pattern matching: preguntar y convertir a la vez',
      kid: 'En vez de preguntar "¿es un gato?" y luego volver a decir "pues trátalo como gato", lo haces todo en un solo paso.',
      tech: '`instanceof` con patrón (Java 16) pregunta y declara la variable ya convertida. El **switch con patrones** (estable en Java 21) elige según el tipo del objeto.',
      code: j`Object o = "hola";
if (o instanceof String s && s.length() > 3) {
    System.out.println(s.toUpperCase());
}
String r = switch (o) {
    case Integer i -> "entero " + i;
    case String s -> "texto " + s;
    default -> "otra cosa";
};`,
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`for (int i = 0; i < 3; i++) {
    System.out.print(i + " ");
}`,
      options: ['0 1 2', '1 2 3', '0 1 2 3', 'No imprime nada'],
      answer: 0,
      explain: 'Empieza en 0 y se detiene cuando `i < 3` deja de cumplirse, así que imprime 0, 1 y 2.',
    },
    {
      type: 'output',
      code: j`int n = 2;
switch (n) {
    case 1: System.out.print("A");
    case 2: System.out.print("B");
    case 3: System.out.print("C");
        break;
    default: System.out.print("D");
}`,
      options: ['BC', 'B', 'ABC', 'BCD'],
      answer: 0,
      explain: 'Entra en `case 2`, imprime B y, como no hay `break`, cae al `case 3` e imprime C. Ahí el `break` detiene todo.',
    },
    {
      type: 'output',
      code: j`int n = 2;
String r = switch (n) {
    case 1 -> "A";
    case 2 -> "B";
    default -> "C";
};
System.out.println(r);`,
      options: ['B', 'BC', 'A', 'C'],
      answer: 0,
      explain: 'En el switch moderno solo se ejecuta la rama que coincide: no hay fall-through.',
    },
    {
      type: 'tf',
      prompt: 'En un switch con flechas (`->`) también hay fall-through si olvidas el `break`.',
      answer: false,
      explain: 'Las flechas eliminan el fall-through y ni siquiera necesitan `break`.',
    },
    {
      type: 'fill',
      prompt: 'Completa el pattern matching de `instanceof`.',
      code: j`Object o = "hola";
if (o instanceof ____ s) {
    System.out.println(s.length());
}`,
      options: ['String', 'Object', 'int', 's'],
      answer: 0,
      explain: '`o instanceof String s` comprueba el tipo y, si coincide, deja `s` ya convertido a String.',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿En qué línea está el error?',
      code: j`int edad = 20;
if (edad = 18) {
    System.out.println("Tienes 18");
}`,
      answer: 2,
      explain: 'Usa `=` (asignar) en lugar de `==` (comparar). Una condición debe ser `boolean`, y `edad = 18` es un `int`.',
    },
    {
      type: 'order',
      prompt: 'Ordena el código que suma 1 + 2 + 3 con un for.',
      items: [
        'int suma = 0;',
        'for (int i = 1; i <= 3; i++) {',
        '    suma += i;',
        '}',
        'System.out.println(suma);',
      ],
      explain: 'Se declara el acumulador, se abre el bucle, se suma en cada vuelta, se cierra el bloque y se imprime el resultado (6).',
    },
    {
      type: 'quiz',
      prompt: '¿Qué palabra se usa dentro de un bloque `{ }` de un switch moderno para devolver un valor?',
      options: ['yield', 'return', 'break', 'emit'],
      answer: 0,
      explain: '`yield` devuelve el valor de la rama del switch. `return` saldría del método completo.',
    },
    {
      type: 'flash',
      prompt: '¿Qué ventajas tiene el switch moderno (con ->) sobre el clásico?',
      answer: 'No tiene fall-through, puede usarse como expresión que devuelve un valor, acepta varios valores por caso y el compilador verifica que se cubran todos los casos.',
      explain: 'Menciona que con enums y sealed types el compilador exige exhaustividad: si falta un caso, no compila.',
    },
  ],
  glossary: [
    { term: 'Operador ternario', def: 'condición ? valorSiSí : valorSiNo. Un if de una sola línea que devuelve valor.' },
    { term: 'Fall-through', def: 'En el switch clásico, seguir ejecutando los casos siguientes por falta de break.' },
    { term: 'Switch expression', def: 'Switch que devuelve un valor, con flechas y sin fall-through (Java 14).' },
    { term: 'yield', def: 'Devuelve el valor desde un bloque dentro de una switch expression.' },
    { term: 'Pattern matching', def: 'Comprobar el tipo y convertirlo en un solo paso, con instanceof o switch.' },
  ],
  pc: {
    title: 'Practica el flujo de control',
    steps: [
      'Escribe un FizzBuzz del 1 al 30 con for e if.',
      'Reescribe un switch clásico de días de la semana como switch moderno.',
      'Crea un método `describe(Object o)` con switch de patrones para Integer, String y null.',
      'Quita el `default` de un switch expresión sobre un int y lee el error del compilador.',
    ],
  },
};
