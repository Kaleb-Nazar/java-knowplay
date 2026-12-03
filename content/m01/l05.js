const j = String.raw;

export default {
  id: 'm01-l05',
  emoji: '🏗️',
  title: 'Clases y objetos: constructores, encapsulación y static',
  minutes: 7,
  cards: [
    {
      title: 'La clase es el molde; el objeto, la galleta',
      kid: 'Una clase es el molde de galletas. Un objeto es cada galleta que sale del molde. Todas tienen la misma forma, pero cada una puede llevar chispas distintas.',
      tech: 'Una **clase** define qué datos (campos) y qué comportamiento (métodos) tendrán sus objetos. Un **objeto** (o instancia) se crea con `new`.',
      code: j`public class Persona {
    String nombre;
    int edad;
}

Persona p = new Persona();
p.nombre = "Ana";
p.edad = 25;`,
    },
    {
      title: 'El constructor: quien arma la galleta',
      kid: 'El constructor es la persona que te entrega la galleta ya con sus chispas puestas, listas desde el primer segundo.',
      tech: 'Se llama igual que la clase y no tiene tipo de retorno. Si no escribes ninguno, Java crea uno vacío. En cuanto escribes uno con parámetros, **ese constructor vacío deja de existir**. `this` se refiere al objeto actual.',
      code: j`public class Persona {
    private final String nombre;
    private int edad;

    public Persona(String nombre, int edad) {
        this.nombre = nombre;   // this distingue el campo del parámetro
        this.edad = edad;
    }
}`,
    },
    {
      title: 'Encapsulación: bolsillos con cierre',
      kid: 'Tu mochila tiene bolsillos con cierre. Nadie mete la mano a lo que quiera: te piden las cosas y tú decides si se las das.',
      tech: 'Los campos se declaran `private` y se exponen con métodos públicos que pueden **validar** antes de cambiar algo. Así nadie deja un objeto en un estado inválido.',
      code: j`public int getEdad() {
    return edad;
}

public void setEdad(int edad) {
    if (edad < 0) {
        throw new IllegalArgumentException("Edad inválida");
    }
    this.edad = edad;
}`,
    },
    {
      title: 'static: lo que es del molde, no de la galleta',
      kid: 'El letrero que dice "galletas hechas hoy: 12" no pertenece a una galleta, pertenece al molde y todas lo comparten.',
      tech: 'Un miembro `static` pertenece a la **clase**, no a cada objeto. Se usa con el nombre de la clase: `Contador.total`.',
      code: j`class Contador {
    static int total = 0;
    Contador() { total++; }
}
new Contador();
new Contador();
System.out.println(Contador.total);  // 2`,
    },
    {
      title: 'Quién puede ver qué: modificadores de acceso',
      kid: 'Hay cuartos privados (solo tú), cuartos de la familia, cuartos del edificio y la plaza pública (todos).',
      tech: '`private`: solo la misma clase. *Sin modificador*: el mismo paquete. `protected`: el paquete y las subclases. `public`: cualquiera. Regla práctica: empieza todo en `private` y abre solo lo necesario.',
      tip: 'Entre menos expongas, menos cosas pueden romperte. Cambiar algo privado no afecta a nadie fuera de la clase.',
    },
    {
      title: 'final: una vez asignado, no se mueve',
      kid: 'Es como escribir tu nombre con plumón permanente: ya no lo cambias.',
      tech: 'Un campo o variable `final` solo se asigna una vez. Una clase `final` no se puede heredar y un método `final` no se puede sobrescribir.',
      warn: '`final` fija la **referencia**, no el contenido. Una lista `final` sigue permitiendo agregarle elementos; lo que no puedes es apuntar a otra lista.',
    },
  ],
  exercises: [
    {
      type: 'quiz',
      prompt: '¿Qué es un objeto en Java?',
      options: ['Una instancia creada a partir de una clase', 'Un archivo con extensión .java', 'Un tipo primitivo', 'Una carpeta de paquetes'],
      answer: 0,
      explain: 'Un objeto es una instancia de una clase: la "galleta" que sale del "molde".',
    },
    {
      type: 'output',
      code: j`class Contador {
    static int total = 0;
    Contador() { total++; }
}
public class Main {
    public static void main(String[] args) {
        new Contador();
        new Contador();
        System.out.println(Contador.total);
    }
}`,
      options: ['2', '1', '0', 'Error de compilación'],
      answer: 0,
      explain: '`total` es `static`: lo comparten todos los objetos. Cada `new Contador()` lo incrementa, y se crearon dos.',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿Qué línea falla?',
      code: j`class Persona {
    private String nombre;
    Persona(String nombre) { this.nombre = nombre; }
}
public class Main {
    public static void main(String[] args) {
        Persona p = new Persona();
    }
}`,
      answer: 7,
      explain: 'Al escribir un constructor con parámetros, Java ya no genera el constructor vacío. Hay que llamar a `new Persona("Ana")`.',
    },
    {
      type: 'tf',
      prompt: 'Si declaras un constructor con parámetros, Java sigue creando el constructor vacío automáticamente.',
      answer: false,
      explain: 'El constructor por defecto solo se crea cuando no escribes ningún constructor.',
    },
    {
      type: 'fill',
      prompt: '¿Qué modificador debe llevar el campo para respetar la encapsulación?',
      code: j`public class Cuenta {
    ____ double saldo;

    public double getSaldo() { return saldo; }
}`,
      options: ['private', 'public', 'static', 'abstract'],
      answer: 0,
      explain: 'Con el campo `private`, el saldo solo se cambia a través de métodos que tú controlas, por ejemplo uno que impida saldos negativos.',
    },
    {
      type: 'output',
      code: j`class Caja {
    int valor = 1;
    Caja(int valor) {
        valor = valor;
    }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Caja(9).valor);
    }
}`,
      options: ['1', '9', '0', 'Error de compilación'],
      answer: 0,
      explain: '`valor = valor` asigna el parámetro a sí mismo; el campo nunca se toca. Faltó `this.valor = valor`.',
    },
    {
      type: 'match',
      prompt: 'Une cada modificador con su significado.',
      pairs: [
        ['private', 'Solo dentro de la misma clase'],
        ['protected', 'Mismo paquete y subclases'],
        ['public', 'Desde cualquier parte'],
        ['static', 'Pertenece a la clase, no al objeto'],
        ['final', 'No se puede reasignar'],
      ],
      explain: 'Estos modificadores aparecen en casi cada línea de código Java.',
    },
    {
      type: 'quiz',
      prompt: '¿Qué significa `private final String nombre;` en un campo?',
      options: [
        'Solo se asigna una vez y solo la propia clase lo ve',
        'Se puede cambiar desde cualquier clase',
        'Pertenece a la clase y no a cada objeto',
        'Es una constante global',
      ],
      answer: 0,
      explain: '`private` limita quién lo ve; `final` impide reasignarlo. Combinados dan campos seguros e inmutables.',
    },
    {
      type: 'flash',
      prompt: '¿Qué es la encapsulación y por qué importa?',
      answer: 'Es ocultar los datos internos de un objeto (campos privados) y exponer solo métodos controlados. Importa porque permite validar los cambios, modificar la implementación sin romper a quien la usa y proteger el estado del objeto.',
      explain: 'Un ejemplo corto ayuda mucho: un setter que rechaza una edad negativa.',
    },
  ],
  glossary: [
    { term: 'Clase', def: 'El molde que define campos y métodos de un tipo de objeto.' },
    { term: 'Objeto', def: 'Una instancia concreta de una clase, creada con new.' },
    { term: 'Constructor', def: 'Método especial que inicializa un objeto al crearlo.' },
    { term: 'Encapsulación', def: 'Ocultar el estado interno y exponer solo lo necesario.' },
    { term: 'static', def: 'Miembro que pertenece a la clase, no a cada objeto.' },
    { term: 'this', def: 'Referencia al objeto actual dentro de sus métodos.' },
  ],
  pc: {
    title: 'Tu primera clase con reglas',
    steps: [
      'Crea `CuentaBancaria` con saldo privado y los métodos `depositar` y `retirar`.',
      'Haz que `retirar` lance `IllegalArgumentException` si no alcanza el saldo.',
      'Agrega un campo `static` que cuente cuántas cuentas se crearon.',
      'Prueba el error clásico `valor = valor` y compáralo con `this.valor = valor`.',
    ],
  },
};
