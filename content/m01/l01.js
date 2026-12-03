const j = String.raw; // el código Java se escribe tal cual, sin escapes

export default {
  id: 'm01-l01',
  emoji: '⚙️',
  title: 'Cómo corre Java: JDK, JVM y bytecode',
  minutes: 5,
  cards: [
    {
      title: 'Java en una frase',
      kid: 'Escribes una receta en tu idioma. Un traductor la convierte a un idioma universal, y en cualquier cocina del mundo hay un cocinero que entiende ese idioma. Así la misma receta funciona en todas partes.',
      tech: 'Java se **compila** a **bytecode** (archivos `.class`) y la **JVM** (Java Virtual Machine) lo ejecuta. Por eso se dice "escribe una vez, ejecuta donde sea": el bytecode es el mismo en Windows, Linux o macOS; lo que cambia es la JVM.',
    },
    {
      title: 'JDK, JRE y JVM',
      kid: 'La JVM es el cocinero. El JRE es la cocina con su cocinero. El JDK es la cocina con cocinero y además todas las herramientas para inventar recetas nuevas.',
      tech: 'La **JVM** ejecuta bytecode. El **JRE** = JVM + librerías base. El **JDK** = JRE + herramientas de desarrollo (`javac`, `jar`, `jshell`...). Para programar instalas un **JDK**; desde Java 11 casi ya no se distribuye el JRE por separado.',
    },
    {
      title: 'Tu primer programa',
      kid: 'Todo cuento necesita una primera página. En Java esa primera página se llama `main`: ahí empieza todo.',
      tech: '`main` es el **punto de entrada**. Su firma es `public static void main(String[] args)`. La clase pública debe llamarse igual que el archivo: la clase `Hola` vive en `Hola.java`.',
      code: j`public class Hola {
    public static void main(String[] args) {
        System.out.println("¡Hola, Java!");
    }
}`,
      codeNote: '`System.out.println` imprime una línea en la consola.',
    },
    {
      title: 'Compilar y ejecutar',
      kid: 'Primero le pides al traductor que convierta tu receta (compilar). Después le pides al cocinero que la cocine (ejecutar).',
      tech: '`javac` compila `.java` a `.class`. `java` arranca la JVM y ejecuta la clase. Verás los dos pasos en cualquier proyecto, aunque Maven o tu IDE los hacen por ti.',
      code: j`javac Hola.java   // genera Hola.class (bytecode)
java Hola         // la JVM ejecuta Hola.class`,
      tip: 'Desde Java 11 puedes ejecutar un solo archivo directamente: `java Hola.java`. Es perfecto para probar ideas rápido.',
    },
    {
      title: 'Versiones y LTS',
      kid: 'Java saca un modelo nuevo cada 6 meses, como los teléfonos. Pero solo algunos modelos son "de larga vida": esos son los que las empresas usan durante años.',
      tech: 'Sale una versión cada 6 meses. Las **LTS** (Long-Term Support) son **8, 11, 17, 21 y 25**. En las vacantes piden sobre todo 11, 17 y 21, así que aprende con 21 y conoce las diferencias con las anteriores.',
      warn: 'Muchas empresas siguen en Java 8 o 11. No te sorprendas si tu primer trabajo no tiene los últimos juguetes.',
    },
    {
      title: 'La JVM hace más de lo que parece',
      kid: 'El cocinero aprende tus costumbres: lo que cocina muchas veces lo hace cada vez más rápido. Y además hay un ayudante que recoge solo los platos sucios para que la mesa no se llene.',
      tech: 'El **JIT** (Just-In-Time) compila a código máquina las partes que más se ejecutan, para ir más rápido. El **Garbage Collector** libera la memoria de los objetos que ya nadie usa, así no tienes que liberarla a mano como en C.',
    },
  ],
  exercises: [
    {
      type: 'quiz',
      prompt: '¿Qué genera `javac` al compilar Hola.java?',
      options: ['Hola.class con bytecode', 'Hola.exe para Windows', 'Hola.jar con una JVM dentro', 'Código máquina solo para tu computadora'],
      answer: 0,
      explain: 'El compilador produce bytecode en un archivo `.class`. No es código máquina: lo ejecuta la JVM, y por eso funciona en cualquier sistema que tenga una.',
    },
    {
      type: 'match',
      prompt: 'Une cada concepto con su significado.',
      pairs: [
        ['JVM', 'Ejecuta el bytecode'],
        ['JDK', 'Incluye el compilador javac y herramientas'],
        ['Bytecode', 'Lo que contiene un archivo .class'],
        ['Garbage Collector', 'Libera memoria de objetos sin uso'],
        ['JIT', 'Compila a código máquina lo más usado'],
      ],
      explain: 'Estos cinco términos aparecen en casi toda entrevista de Java. Si los puedes explicar con tus palabras, vas muy bien.',
    },
    {
      type: 'tf',
      prompt: 'Un archivo .class puede ejecutarse en Windows, Linux y macOS sin recompilar, siempre que haya una JVM.',
      answer: true,
      explain: 'Esa es la gracia del bytecode: es independiente del sistema operativo. Lo que cambia es la JVM instalada en cada uno.',
    },
    {
      type: 'fill',
      prompt: 'Completa la firma del método de entrada.',
      code: j`public class App {
    public ____ void main(String[] args) {
        System.out.println("Listo");
    }
}`,
      options: ['static', 'final', 'abstract', 'private'],
      answer: 0,
      explain: '`main` es `static` para que la JVM pueda llamarlo sin tener que crear antes un objeto de la clase.',
    },
    {
      type: 'bug',
      prompt: 'Este programa no compila. ¿En qué línea está el error?',
      code: j`public class Hola {
    public static void main(String[] args) {
        System.out.println("¡Hola!")
    }
}`,
      answer: 3,
      explain: 'Falta el punto y coma (`;`) al final de la instrucción. En Java casi toda instrucción termina con `;`.',
    },
    {
      type: 'quiz',
      prompt: '¿Cuál de estas versiones de Java es LTS?',
      options: ['Java 17', 'Java 18', 'Java 19', 'Java 20'],
      answer: 0,
      explain: 'Las LTS son 8, 11, 17, 21 y 25. Las demás duran solo 6 meses de soporte, por eso las empresas casi no las usan en producción.',
    },
    {
      type: 'order',
      prompt: 'Ordena el camino de tu código hasta que se imprime el saludo.',
      items: [
        'Escribes el código en Hola.java',
        'javac lo compila a Hola.class',
        'La JVM carga el bytecode',
        'La JVM ejecuta main y se imprime el saludo',
      ],
      explain: 'Código fuente → compilador → bytecode → JVM → ejecución.',
    },
    {
      type: 'quiz',
      prompt: '¿Qué necesitas instalar para COMPILAR programas Java?',
      options: ['Un JDK', 'Solo una JVM', 'Solo un navegador', 'Maven'],
      answer: 0,
      explain: 'El JDK trae `javac`. Con solo una JVM puedes ejecutar programas ya compilados, pero no compilarlos. Maven es una herramienta que usa un JDK por debajo.',
    },
    {
      type: 'flash',
      prompt: '¿Qué diferencia hay entre JDK, JRE y JVM?',
      answer: 'La JVM ejecuta bytecode. El JRE es la JVM más las librerías base para correr programas. El JDK es el JRE más las herramientas de desarrollo, como el compilador javac.',
      explain: 'Añade que desde Java 11 normalmente solo se instala el JDK. Eso demuestra que estás al día.',
    },
  ],
  glossary: [
    { term: 'JVM', def: 'La máquina virtual de Java: el programa que ejecuta el bytecode.' },
    { term: 'Bytecode', def: 'El "idioma universal" al que se compila Java; vive en archivos .class.' },
    { term: 'JDK', def: 'Kit para desarrollar: incluye el compilador javac y las herramientas.' },
    { term: 'JIT', def: 'Compilador "justo a tiempo": optimiza en caliente lo que más se ejecuta.' },
    { term: 'Garbage Collector', def: 'El recolector que libera la memoria de objetos que ya nadie usa.' },
    { term: 'LTS', def: 'Versión de soporte prolongado de Java (8, 11, 17, 21, 25).' },
  ],
  pc: {
    title: 'Tu primer "Hola, mundo" de verdad',
    steps: [
      'Instala un JDK 21 (por ejemplo Eclipse Temurin).',
      'Crea `Hola.java` con el programa de la lección.',
      'Ejecuta `javac Hola.java` y luego `java Hola`.',
      'Prueba la ejecución directa con `java Hola.java` y compara.',
    ],
  },
};
