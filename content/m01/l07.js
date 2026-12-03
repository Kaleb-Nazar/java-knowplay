const j = String.raw;

export default {
  id: 'm01-l07',
  emoji: '🧩',
  title: 'Records, enums y sealed',
  minutes: 6,
  cards: [
    {
      title: 'Record: una ficha de datos lista para usar',
      kid: 'Una ficha de alumno solo guarda datos: nombre y edad. No hace falta escribir a mano cómo leerla, compararla o imprimirla; el record lo hace por ti.',
      tech: 'Un `record` (Java 16) declara una clase de datos **inmutable** en una línea. Java genera constructor, getters (`p.x()`), `equals`, `hashCode` y `toString`.',
      code: j`record Punto(int x, int y) {}

Punto p = new Punto(1, 2);
System.out.println(p);                          // Punto[x=1, y=2]
System.out.println(p.x());                      // 1
System.out.println(p.equals(new Punto(1, 2)));  // true`,
    },
    {
      title: 'Validar dentro del record',
      kid: 'Puedes poner un guardia en la puerta de la ficha que revisa que los datos tengan sentido antes de guardarlos.',
      tech: 'Un **constructor compacto** valida (o normaliza) los datos sin repetir la lista de parámetros. Los records no pueden extender otra clase, pero sí implementar interfaces y tener métodos.',
      code: j`record Persona(String nombre, int edad) {
    Persona {
        if (edad < 0) {
            throw new IllegalArgumentException("edad inválida");
        }
    }
    String saludo() { return "Hola " + nombre; }
}`,
      tip: 'Los records son perfectos para DTOs, respuestas de APIs y claves de mapas.',
    },
    {
      title: 'Enum: una lista cerrada de opciones',
      kid: 'Los días de la semana son solo siete, y no existe un octavo. Un enum es esa lista cerrada: nadie puede inventar un valor nuevo.',
      tech: 'Un `enum` define un conjunto fijo de constantes. Cada una es un objeto único. Sirve para estados, tipos y roles; es mucho más seguro que usar textos o números sueltos.',
      code: j`enum Dia { LUN, MAR, MIE }

Dia d = Dia.MAR;
d.ordinal();            // 1 (posición)
d.name();               // "MAR"
Dia.valueOf("MIE");     // Dia.MIE
Dia.values();           // arreglo con todos`,
    },
    {
      title: 'Enums con datos y comportamiento',
      kid: 'Cada opción de la lista puede llevar su propia etiqueta de precio, o saber hacer su trabajo.',
      tech: 'Un enum puede tener campos, constructor y métodos. Con un `switch` sobre un enum, el compilador exige cubrir **todas** las constantes cuando se usa como expresión.',
      code: j`enum Plan {
    BASICO(0), PRO(99);
    private final int precio;
    Plan(int precio) { this.precio = precio; }
    int precio() { return precio; }
}
String s = switch (plan) {
    case BASICO -> "gratis";
    case PRO    -> "de pago";
};`,
    },
    {
      title: 'Sealed: una familia cerrada',
      kid: 'En una fiesta con lista de invitados, solo entran los que están en la lista. Una interfaz sellada dice exactamente quién puede ser parte de la familia.',
      tech: '`sealed ... permits` limita qué clases pueden implementar o extender un tipo. Gracias a eso, el compilador sabe **todos** los casos posibles y exige que un `switch` los cubra.',
      code: j`sealed interface Forma permits Circulo, Cuadrado {}
record Circulo(double r) implements Forma {}
record Cuadrado(double l) implements Forma {}

static double area(Forma f) {
    return switch (f) {
        case Circulo c   -> 3.14 * c.r() * c.r();
        case Cuadrado q  -> q.l() * q.l();
    };   // sin default: el compilador sabe que no hay más
}`,
      warn: 'Si agregas una nueva forma a `permits` y olvidas actualizar el switch, **el código deja de compilar**. Eso es una ventaja: los errores salen antes de ejecutar.',
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`record Punto(int x, int y) {}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Punto(1, 2));
    }
}`,
      options: ['Punto[x=1, y=2]', 'Punto@1b6d3586', 'Punto(1, 2)', '(1, 2)'],
      answer: 0,
      explain: 'El record genera un `toString` legible con el nombre del tipo y sus campos.',
    },
    {
      type: 'output',
      code: j`record Punto(int x, int y) {}
public class Main {
    public static void main(String[] args) {
        Punto a = new Punto(1, 2);
        Punto b = new Punto(1, 2);
        System.out.println((a == b) + " " + a.equals(b));
    }
}`,
      options: ['false true', 'true true', 'false false', 'true false'],
      answer: 0,
      explain: 'Son dos objetos distintos (`==` da false), pero el record genera un `equals` que compara los valores (true).',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿Qué línea tiene el problema?',
      code: j`record Punto(int x, int y) {}
public class Main {
    public static void main(String[] args) {
        Punto p = new Punto(1, 2);
        p.x = 5;
    }
}`,
      answer: 5,
      explain: 'Los records son inmutables: sus campos son `private final`. Para "cambiar" un punto se crea otro nuevo.',
    },
    {
      type: 'output',
      code: j`enum Dia { LUN, MAR, MIE }
public class Main {
    public static void main(String[] args) {
        System.out.println(Dia.MAR.ordinal() + " " + Dia.valueOf("MIE"));
    }
}`,
      options: ['1 MIE', '2 MIE', '1 MAR', '0 MIE'],
      answer: 0,
      explain: '`ordinal()` empieza en 0: LUN=0, MAR=1. Y `valueOf("MIE")` devuelve la constante `MIE`.',
    },
    {
      type: 'fill',
      prompt: '¿Qué palabra convierte esto en una clase de datos inmutable de una línea?',
      code: j`public ____ Punto(int x, int y) {}`,
      options: ['record', 'class', 'enum', 'interface'],
      answer: 0,
      explain: '`record` genera constructor, getters, equals, hashCode y toString automáticamente.',
    },
    {
      type: 'output',
      code: j`sealed interface Forma permits Circulo, Cuadrado {}
record Circulo(double r) implements Forma {}
record Cuadrado(double l) implements Forma {}
public class Main {
    static double area(Forma f) {
        return switch (f) {
            case Circulo c -> 3 * c.r() * c.r();
            case Cuadrado q -> q.l() * q.l();
        };
    }
    public static void main(String[] args) {
        System.out.println(area(new Cuadrado(3)));
    }
}`,
      options: ['9.0', '9', '27.0', 'Error de compilación'],
      answer: 0,
      explain: 'Es un `Cuadrado` de lado 3: 3 × 3 = 9, y como el tipo es `double`, se imprime `9.0`.',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿En qué línea está el error?',
      code: j`sealed interface Forma permits Circulo, Cuadrado {}
record Circulo(double r) implements Forma {}
record Cuadrado(double l) implements Forma {}
public class Main {
    static double area(Forma f) {
        return switch (f) {
            case Circulo c -> 3 * c.r() * c.r();
        };
    }
}`,
      answer: 6,
      explain: 'El switch no cubre `Cuadrado`. Con tipos sellados el compilador exige exhaustividad: no hace falta `default`, pero sí cubrir todos los casos.',
    },
    {
      type: 'tf',
      prompt: 'Un `record` puede extender (`extends`) otra clase.',
      answer: false,
      explain: 'Los records ya extienden implícitamente `java.lang.Record`. Sí pueden implementar interfaces.',
    },
    {
      type: 'match',
      prompt: 'Une cada herramienta con su mejor uso.',
      pairs: [
        ['record', 'Datos inmutables (DTO)'],
        ['enum', 'Lista cerrada de valores fijos'],
        ['sealed', 'Limitar quién puede heredar'],
        ['ordinal()', 'Posición de la constante en el enum'],
        ['permits', 'Lista de subtipos autorizados'],
      ],
      explain: 'Juntos permiten modelar datos con muy poco código y con seguridad.',
    },
    {
      type: 'flash',
      prompt: '¿Qué ventajas tiene un record frente a una clase normal para guardar datos?',
      answer: 'Con una línea se obtienen constructor, accesores, equals, hashCode y toString correctos. Son inmutables, lo que evita errores y los hace seguros entre hilos; son ideales para DTOs, claves de Map y valores devueltos.',
      explain: 'Menciona que no pueden heredar de otra clase y que su constructor compacto permite validar.',
    },
  ],
  glossary: [
    { term: 'Record', def: 'Clase de datos inmutable con constructor, equals, hashCode y toString generados.' },
    { term: 'Enum', def: 'Tipo con un conjunto fijo de constantes.' },
    { term: 'Sealed', def: 'Tipo que limita, con permits, qué clases pueden heredarlo.' },
    { term: 'Exhaustividad', def: 'El compilador exige que un switch cubra todos los casos posibles.' },
    { term: 'DTO', def: 'Objeto simple que solo transporta datos entre capas o sistemas.' },
  ],
  pc: {
    title: 'Modela un carrito de compras',
    steps: [
      'Crea un `record Producto(String nombre, double precio)` y valida que el precio no sea negativo.',
      'Crea un `enum Estado { PENDIENTE, PAGADO, ENVIADO }` y un switch que devuelva un mensaje para cada uno.',
      'Define `sealed interface Pago permits Tarjeta, Efectivo` con dos records y calcula una comisión con switch.',
      'Quita un caso del switch y lee el mensaje de error del compilador.',
    ],
  },
};
