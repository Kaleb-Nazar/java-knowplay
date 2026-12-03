const j = String.raw;

export default {
  id: 'm02-l01',
  emoji: '🏷️',
  title: 'Genéricos: cajas con etiqueta',
  minutes: 6,
  cards: [
    {
      title: 'El problema: una caja que acepta cualquier cosa',
      kid: 'Imagina una caja de juguetes sin etiqueta. Un día metes un zapato, otro un pez... y cuando buscas un juguete sacas el pez por error. Una etiqueta que diga "solo juguetes" evita el desastre.',
      tech: 'Antes de los genéricos, una colección guardaba `Object` y había que convertir (cast) al sacar, con riesgo de `ClassCastException` en tiempo de ejecución. Los **genéricos** (`<T>`) mueven ese error al **compilador**.',
      code: j`List<String> nombres = new ArrayList<>();
nombres.add("Ana");
nombres.add(5);          // ERROR de compilación, no de ejecución
String s = nombres.get(0);   // sin cast`,
    },
    {
      title: 'Tu propia caja genérica',
      kid: 'La `T` es un hueco en la etiqueta: "esta caja guarda cosas de tipo ___". Quien la usa decide qué va en el hueco.',
      tech: '`T` es un **parámetro de tipo**. Al usar la clase se concreta: `Caja<String>`, `Caja<Integer>`. Por convención: `T` (type), `E` (element), `K`/`V` (key/value), `R` (result).',
      code: j`class Caja<T> {
    private T valor;
    void set(T v) { valor = v; }
    T get() { return valor; }
}

Caja<String> c = new Caja<>();
c.set("hola");
String s = c.get();`,
      tip: 'El `<>` (operador *diamante*) hace que Java deduzca el tipo del lado izquierdo: no hace falta repetirlo.',
    },
    {
      title: 'Métodos genéricos y límites',
      kid: 'Puedes pedir: "acepto cualquier tipo, pero que sepa compararse". Es como decir "cualquier concursante, siempre que pueda recibir un puntaje".',
      tech: 'Un método puede declarar su propio `<T>`. Con `extends` se pone un **límite superior** (*bounded type*) y así puedes usar los métodos de ese tipo.',
      code: j`static <T extends Comparable<T>> T max(T a, T b) {
    return a.compareTo(b) >= 0 ? a : b;
}
max(3, 9);              // 9
max("pera", "manzana"); // "pera"`,
    },
    {
      title: 'Una trampa: List<Object> no es padre de List<String>',
      kid: 'Una jaula de perros no es una jaula de animales: en una jaula de animales podrías meter un gato, y la jaula de perros no lo permite.',
      tech: 'Los genéricos son **invariantes**: aunque `String` sea hijo de `Object`, `List<String>` **no** es subtipo de `List<Object>`. Para aceptar "una lista de cualquier hijo de Number" se usan **comodines**: `List<? extends Number>`.',
      code: j`List<Object> o = new ArrayList<String>();   // ERROR

static double suma(List<? extends Number> nums) {
    double t = 0;
    for (Number n : nums) t += n.doubleValue();
    return t;
}
suma(List.of(1, 2, 3));      // acepta List<Integer>`,
    },
    {
      title: 'Borrado de tipos (type erasure)',
      kid: 'La etiqueta de la caja solo la lee el vigilante antes de entrar (el compilador). Una vez dentro, la etiqueta desaparece.',
      tech: 'Java **borra** la información genérica al compilar: en ejecución `List<String>` y `List<Integer>` son simplemente `List`. Por eso no puedes hacer `new T()`, `T.class`, ni `instanceof List<String>`, y por eso los genéricos **no admiten primitivos**: usa `List<Integer>`.',
      warn: '`List<int>` no compila. Siempre se usan los wrappers (`Integer`, `Double`...).',
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`class Caja<T> {
    private T valor;
    void set(T v) { valor = v; }
    T get() { return valor; }
}
public class Main {
    public static void main(String[] args) {
        Caja<String> c = new Caja<>();
        c.set("hola");
        System.out.println(c.get());
    }
}`,
      options: ['hola', 'null', 'Error de compilación', 'Caja@1'],
      answer: 0,
      explain: 'La caja se creó para `String`, se guardó "hola" y `get()` lo devuelve sin necesidad de cast.',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿Qué línea tiene el error?',
      code: j`class Caja<T> {
    private T valor;
    void set(T v) { valor = v; }
    T get() { return valor; }
}
public class Main {
    public static void main(String[] args) {
        Caja<String> c = new Caja<>();
        c.set(5);
    }
}`,
      answer: 9,
      explain: 'La caja es `Caja<String>`: solo acepta textos. El compilador rechaza el `5`, y eso es justo lo que queremos: el error se detecta antes de ejecutar.',
    },
    {
      type: 'output',
      code: j`public class Main {
    static <T extends Comparable<T>> T max(T a, T b) {
        return a.compareTo(b) >= 0 ? a : b;
    }
    public static void main(String[] args) {
        System.out.println(max(3, 9) + " " + max("pera", "manzana"));
    }
}`,
      options: ['9 pera', '3 manzana', '9 manzana', 'Error de compilación'],
      answer: 0,
      explain: 'Entre 3 y 9 gana 9. Entre "pera" y "manzana" gana la que va después alfabéticamente: "pera".',
    },
    {
      type: 'bug',
      prompt: '¿Qué línea no compila?',
      code: j`List<String> textos = new ArrayList<>();
List<Object> objetos = new ArrayList<>();
objetos.add("hola");
List<Object> otra = textos;`,
      answer: 4,
      explain: 'Los genéricos son invariantes: `List<String>` no es una `List<Object>`, aunque `String` sea un `Object`.',
    },
    {
      type: 'tf',
      prompt: '`List<int>` es válido: así se crea una lista de enteros primitivos.',
      answer: false,
      explain: 'Los genéricos solo aceptan tipos de referencia. Para enteros se usa `List<Integer>` (autoboxing).',
    },
    {
      type: 'fill',
      prompt: 'Completa el límite para poder usar `compareTo`.',
      code: j`static <T ____ Comparable<T>> T menor(T a, T b) {
    return a.compareTo(b) <= 0 ? a : b;
}`,
      options: ['extends', 'implements', 'super', 'is'],
      answer: 0,
      explain: 'En un parámetro de tipo se usa `extends` incluso para interfaces: "T es cualquier cosa que sea Comparable".',
    },
    {
      type: 'quiz',
      prompt: '¿Qué ocurre con `List<String>` en tiempo de ejecución?',
      options: [
        'Se borra a List: la información genérica solo vive en compilación',
        'La JVM verifica cada elemento como String',
        'Se crea una clase nueva ListString',
        'Se convierte en un arreglo de String',
      ],
      answer: 0,
      explain: 'Es el *type erasure*: por compatibilidad con versiones antiguas de Java, los genéricos se comprueban al compilar y luego se borran.',
    },
    {
      type: 'match',
      prompt: 'Une cada símbolo con su convención.',
      pairs: [
        ['T', 'Type: un tipo cualquiera'],
        ['E', 'Element: elemento de una colección'],
        ['K, V', 'Key y Value de un Map'],
        ['<>', 'Diamante: Java deduce el tipo'],
        ['? extends Number', 'Cualquier tipo hijo de Number'],
      ],
      explain: 'Verás estas letras en toda la documentación de Java y Spring.',
    },
    {
      type: 'flash',
      prompt: '¿Qué ventajas aportan los genéricos?',
      answer: 'Seguridad de tipos en compilación (los errores salen antes de ejecutar), eliminan casts manuales y permiten escribir código reutilizable para varios tipos, como las colecciones.',
      explain: 'Si te preguntan por limitaciones: no admiten primitivos y sufren type erasure.',
    },
  ],
  glossary: [
    { term: 'Genérico', def: 'Clase o método que trabaja con un tipo que se decide al usarlo (<T>).' },
    { term: 'Parámetro de tipo', def: 'El hueco <T> que se rellena con un tipo concreto.' },
    { term: 'Diamante', def: 'El <> que deja a Java deducir el tipo.' },
    { term: 'Comodín', def: '? extends X o ? super X: acepta una familia de tipos.' },
    { term: 'Type erasure', def: 'Borrado de la información genérica al compilar.' },
    { term: 'Invariancia', def: 'List<String> no es subtipo de List<Object>.' },
  ],
  pc: {
    title: 'Crea tus propias estructuras genéricas',
    steps: [
      'Escribe `Par<A, B>` con dos campos y sus getters, y úsalo con `Par<String, Integer>`.',
      'Escribe un método genérico `static <T> void imprimir(List<T> lista)`.',
      'Escribe `static <T extends Comparable<T>> T mayor(List<T> lista)` y pruébalo con Strings y Integers.',
      'Intenta hacer `List<Object> o = new ArrayList<String>();` y lee el error.',
    ],
  },
};
