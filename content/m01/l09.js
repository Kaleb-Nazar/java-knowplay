const j = String.raw;

export default {
  id: 'm01-l09',
  emoji: '🚨',
  title: 'Excepciones: checked, unchecked y try-with-resources',
  minutes: 7,
  cards: [
    {
      title: 'Una excepción es una alarma',
      kid: 'Cuando algo sale mal (como dividir entre cero), suena una alarma que interrumpe lo que hacías. Si nadie la atiende, el programa se detiene. Con un `try/catch` dejas a alguien listo para apagar la alarma.',
      tech: 'Una **excepción** es un objeto que representa un error en tiempo de ejecución. Se *lanza* con `throw`, y se *atrapa* con `try/catch`. Lo que está en `finally` se ejecuta **siempre**.',
      code: j`try {
    int x = 1 / 0;
} catch (ArithmeticException e) {
    System.out.println("no se puede dividir entre cero");
} finally {
    System.out.println("esto siempre corre");
}`,
    },
    {
      title: 'Checked contra unchecked',
      kid: 'Algunas alarmas son predecibles (un archivo puede no existir): el compilador te obliga a decir qué harás. Otras son errores tuyos (usar algo vacío): no te obliga, pero debes evitarlas.',
      tech: '**Checked** (extienden `Exception` sin ser `RuntimeException`, p. ej. `IOException`): el compilador exige atraparlas o declararlas con `throws`. **Unchecked** (`RuntimeException` y sus hijas, p. ej. `NullPointerException`): no son obligatorias. Los `Error` (`OutOfMemoryError`) indican problemas graves de la JVM.',
      code: j`static void leer() throws Exception {   // checked: se declara
    throw new Exception("fallo");
}
public static void main(String[] args) {
    leer();        // ERROR: hay que atraparla o declararla
}`,
    },
    {
      title: 'Las excepciones más comunes',
      kid: 'Son los errores que más vas a ver, como señales de tránsito que ya conoces.',
      tech: '`NullPointerException` (usar null), `ArithmeticException` (/0), `ArrayIndexOutOfBoundsException` (índice fuera de rango), `NumberFormatException` (texto no numérico), `ClassCastException` (conversión inválida), `IllegalArgumentException` (argumento inválido).',
      code: j`try {
    Integer.parseInt("abc");
} catch (NumberFormatException e) {
    System.out.println("inválido");
}`,
    },
    {
      title: 'El orden de los catch importa',
      kid: 'Si pones primero al guardia que detiene a todos, el guardia especializado nunca tendrá trabajo.',
      tech: 'Los `catch` se evalúan de arriba abajo. Los más específicos van primero y los generales (`Exception`) al final. Si el hijo va después del padre, no compila. Con `|` puedes atrapar varios tipos en un solo bloque.',
      code: j`try {
    // ...
} catch (NumberFormatException | NullPointerException e) {
    // dos tipos, mismo tratamiento
} catch (Exception e) {
    // el general, siempre al final
}`,
    },
    {
      title: 'throw y excepciones propias',
      kid: 'Tú también puedes tocar la alarma cuando alguien te da algo inválido, para que nadie siga trabajando con datos rotos.',
      tech: 'Se lanza con `throw new ...`. Para errores de tu negocio crea una excepción propia heredando de `RuntimeException` (unchecked, la preferida en Spring) o de `Exception` (checked).',
      code: j`class SaldoInsuficienteException extends RuntimeException {
    SaldoInsuficienteException(String msg) { super(msg); }
}
void retirar(double monto) {
    if (monto > saldo) {
        throw new SaldoInsuficienteException("saldo: " + saldo);
    }
    saldo -= monto;
}`,
    },
    {
      title: 'try-with-resources: cerrar siempre lo que abriste',
      kid: 'Si abres el grifo, debes cerrarlo aunque te hayas resbalado. El `try` con paréntesis lo cierra automáticamente por ti.',
      tech: 'Los recursos que implementan `AutoCloseable` (archivos, conexiones, streams) se declaran entre paréntesis del `try` y Java llama a `close()` al terminar, incluso si hubo una excepción. Reemplaza al antiguo `finally` manual.',
      code: j`class Recurso implements AutoCloseable {
    public void close() { System.out.println("cerrado"); }
}
try (Recurso r = new Recurso()) {
    System.out.println("uso");
}   // imprime: uso, cerrado`,
      warn: 'Nunca dejes un `catch` vacío ni un `catch (Exception e) {}` que se "traga" el error: perderás horas buscándolo después. Como mínimo regístralo.',
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`try {
    System.out.print("A");
    int x = 1 / 0;
    System.out.print("B");
} catch (ArithmeticException e) {
    System.out.print("C");
} finally {
    System.out.print("D");
}`,
      options: ['ACD', 'ABCD', 'ABD', 'ACD seguido de un error'],
      answer: 0,
      explain: 'Imprime A, falla la división, salta al catch (C) y finalmente corre el `finally` (D). La B nunca se alcanza.',
    },
    {
      type: 'output',
      code: j`public class Main {
    static int f() {
        try {
            return 1;
        } finally {
            System.out.println("fin");
        }
    }
    public static void main(String[] args) {
        System.out.println(f());
    }
}`,
      options: ['fin y luego 1', '1 y luego fin', 'Solo 1', 'Solo fin'],
      answer: 0,
      explain: 'El `finally` se ejecuta antes de que el método realmente regrese. Primero sale "fin" y luego se imprime el 1.',
    },
    {
      type: 'output',
      code: j`try {
    Integer.parseInt("abc");
} catch (NumberFormatException e) {
    System.out.println("inválido");
}`,
      options: ['inválido', '0', 'abc', 'Error de compilación'],
      answer: 0,
      explain: '`parseInt` lanza `NumberFormatException` cuando el texto no es un número, y el catch la atrapa.',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿Qué línea tiene el problema?',
      code: j`public class Main {
    static void leer() throws Exception {
        throw new Exception("fallo");
    }
    public static void main(String[] args) {
        leer();
    }
}`,
      answer: 6,
      explain: '`Exception` es checked: quien llama a `leer()` debe atraparla con try/catch o declarar `throws Exception`.',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿En qué línea está el error?',
      code: j`try {
    int x = 10 / 0;
} catch (Exception e) {
    System.out.println("general");
} catch (ArithmeticException e) {
    System.out.println("aritmética");
}`,
      answer: 5,
      explain: '`ArithmeticException` es hija de `Exception`: ya fue atrapada por el catch anterior. Los más específicos van primero.',
    },
    {
      type: 'output',
      code: j`class Recurso implements AutoCloseable {
    public void close() { System.out.println("cerrado"); }
}
public class Main {
    public static void main(String[] args) {
        try (Recurso r = new Recurso()) {
            System.out.println("uso");
        }
    }
}`,
      options: ['uso y luego cerrado', 'cerrado y luego uso', 'Solo uso', 'Solo cerrado'],
      answer: 0,
      explain: 'Al terminar el bloque `try`, Java llama automáticamente a `close()`.',
    },
    {
      type: 'tf',
      prompt: '`RuntimeException` y sus subclases son excepciones checked: el compilador obliga a atraparlas.',
      answer: false,
      explain: 'Son unchecked: no es obligatorio atraparlas ni declararlas. Las checked son las que heredan de `Exception` sin ser `RuntimeException`.',
    },
    {
      type: 'quiz',
      prompt: '¿Cuál de estas es una excepción checked?',
      options: ['IOException', 'NullPointerException', 'IllegalArgumentException', 'ArithmeticException'],
      answer: 0,
      explain: '`IOException` hereda de `Exception` y obliga a manejarla o declararla. Las otras tres son `RuntimeException`.',
    },
    {
      type: 'match',
      prompt: 'Une cada excepción con su causa típica.',
      pairs: [
        ['NullPointerException', 'Usar una referencia null'],
        ['ArithmeticException', 'Dividir enteros entre cero'],
        ['ArrayIndexOutOfBoundsException', 'Índice fuera del arreglo'],
        ['NumberFormatException', 'Convertir texto no numérico'],
        ['ClassCastException', 'Conversión de tipo inválida'],
      ],
      explain: 'Conocerlas te ahorra mucho tiempo al leer un stack trace.',
    },
    {
      type: 'flash',
      prompt: '¿Cuál es la diferencia entre excepciones checked y unchecked?',
      answer: 'Las checked (Exception sin ser RuntimeException) obligan al compilador a exigir try/catch o throws. Las unchecked (RuntimeException) no se exigen y suelen indicar errores de programación. Frameworks como Spring prefieren unchecked para no ensuciar las firmas.',
      explain: 'Añade que Error (OutOfMemoryError) representa fallos graves de la JVM que normalmente no se atrapan.',
    },
  ],
  glossary: [
    { term: 'Excepción', def: 'Objeto que representa un error ocurrido mientras el programa corre.' },
    { term: 'Checked', def: 'Excepción que el compilador obliga a atrapar o declarar con throws.' },
    { term: 'Unchecked', def: 'RuntimeException y subclases: no se exigen en tiempo de compilación.' },
    { term: 'finally', def: 'Bloque que se ejecuta siempre, haya o no excepción.' },
    { term: 'try-with-resources', def: 'try que cierra automáticamente los recursos AutoCloseable.' },
    { term: 'Stack trace', def: 'Lista de llamadas que muestra dónde ocurrió el error.' },
  ],
  pc: {
    title: 'Convierte errores en mensajes claros',
    steps: [
      'Escribe un método `dividir(int a, int b)` que lance `IllegalArgumentException` si `b` es 0 y pruébalo con try/catch.',
      'Crea tu propia excepción `SaldoInsuficienteException` y úsala en una cuenta bancaria.',
      'Lee un archivo inexistente con `Files.readString` dentro de un try-with-resources o try/catch de `IOException`.',
      'Provoca a propósito un `NullPointerException`, un `ArrayIndexOutOfBoundsException` y lee cada stack trace.',
    ],
  },
};
