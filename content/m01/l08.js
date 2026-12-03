const j = String.raw;

export default {
  id: 'm01-l08',
  emoji: '🗂️',
  title: 'Colecciones: List, Set, Map y equals/hashCode',
  minutes: 7,
  cards: [
    {
      title: 'List: una fila ordenada',
      kid: 'Una lista es una fila para entrar al cine: cada persona tiene su lugar y puede haber dos con el mismo nombre.',
      tech: '`List` mantiene el **orden** de inserción, admite **repetidos** y se accede por posición (índice desde 0). La implementación más usada es `ArrayList`.',
      code: j`List<String> l = new ArrayList<>();
l.add("a");
l.add("b");
l.add(0, "c");           // inserta al inicio
System.out.println(l);   // [c, a, b]
l.get(1);                // "a"
l.size();                // 3`,
    },
    {
      title: 'Set: una bolsa sin repetidos',
      kid: 'Es una bolsa de canicas donde, si intentas meter dos iguales, solo se queda una. No importa el orden.',
      tech: '`Set` **no admite duplicados**. `HashSet` es rápido (búsqueda ~O(1)) pero sin orden garantizado; `LinkedHashSet` conserva el orden de inserción; `TreeSet` los mantiene ordenados.',
      code: j`Set<Integer> s = new HashSet<>(List.of(1, 2, 2, 3));
System.out.println(s.size());     // 3
s.contains(2);                    // true`,
    },
    {
      title: 'Map: un diccionario',
      kid: 'Un diccionario: buscas una palabra (la clave) y te da su significado (el valor). No puede haber dos entradas con la misma palabra.',
      tech: '`Map<K,V>` guarda pares **clave → valor**. Las claves son únicas. `HashMap` es el más usado; `TreeMap` ordena las claves; `LinkedHashMap` conserva el orden.',
      code: j`Map<String, Integer> m = new HashMap<>();
m.put("ana", 25);
m.put("luis", 30);
m.get("ana");                    // 25
m.get("zoe");                    // null
m.getOrDefault("zoe", 0);        // 0
m.merge("ana", 1, Integer::sum); // suma 1 al valor existente`,
    },
    {
      title: 'Listas inmutables con List.of',
      kid: 'Es una lista pegada con superpegamento: la puedes mirar, pero no agregarle ni quitarle nada.',
      tech: '`List.of(...)`, `Set.of(...)` y `Map.of(...)` crean colecciones **inmutables**. Intentar modificarlas lanza `UnsupportedOperationException`. Tampoco aceptan `null`.',
      code: j`List<String> fija = List.of("a", "b");
fija.add("c");       // UnsupportedOperationException

List<String> editable = new ArrayList<>(fija);
editable.add("c");   // ok`,
    },
    {
      title: 'equals y hashCode: cuándo dos objetos son "iguales"',
      kid: 'Si no le explicas a Java qué significa "iguales", dos hermanos gemelos nunca lo son: para él cada uno es una persona distinta.',
      tech: 'Los `HashSet` y `HashMap` usan `hashCode` para elegir un cajón y `equals` para confirmar. **Contrato**: si dos objetos son `equals`, deben tener el mismo `hashCode`. Si sobrescribes uno, sobrescribe el otro. Los `record` ya lo hacen bien.',
      code: j`class P { String n; P(String n) { this.n = n; } }   // sin equals

Set<P> s = new HashSet<>();
s.add(new P("a"));
s.add(new P("a"));
System.out.println(s.size());    // 2  (para Java son distintos)`,
      warn: 'Un objeto usado como clave de un HashMap que cambia después de insertarse puede "perderse": el mapa ya no lo encuentra.',
    },
    {
      title: 'Cómo elegir',
      kid: '¿Necesitas orden y posiciones? Una fila. ¿Quieres evitar repetidos? Una bolsa. ¿Buscar algo rápido por un nombre? Un diccionario.',
      tech: 'Orden/posición → `List`. Unicidad → `Set`. Búsqueda por clave → `Map`. Programa contra la **interfaz** (`List<String> l = new ArrayList<>()`), no contra la clase concreta.',
      tip: 'Los genéricos (`List<String>`) solo aceptan objetos, nunca primitivos: se escribe `List<Integer>`, no `List<int>`.',
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`List<String> l = new ArrayList<>();
l.add("a");
l.add("b");
l.add(0, "c");
System.out.println(l);`,
      options: ['[c, a, b]', '[a, b, c]', '[a, c, b]', '[c, b, a]'],
      answer: 0,
      explain: '`add(0, "c")` inserta en la posición 0 y empuja los demás hacia la derecha.',
    },
    {
      type: 'output',
      code: j`Set<Integer> s = new HashSet<>(List.of(1, 2, 2, 3));
System.out.println(s.size());`,
      options: ['3', '4', '2', 'Error de ejecución'],
      answer: 0,
      explain: 'El `Set` descarta el 2 repetido: quedan 1, 2 y 3.',
    },
    {
      type: 'output',
      code: j`Map<String, Integer> m = new HashMap<>();
m.put("ana", 25);
System.out.println(m.getOrDefault("zoe", 0));`,
      options: ['0', 'null', '25', 'Error de ejecución'],
      answer: 0,
      explain: '`zoe` no existe, así que `getOrDefault` devuelve el valor por omisión (0) en lugar de `null`.',
    },
    {
      type: 'output',
      code: j`List<String> l = List.of("a");
try {
    l.add("b");
} catch (UnsupportedOperationException e) {
    System.out.println("inmutable");
}`,
      options: ['inmutable', '[a, b]', 'Error de compilación', '[a]'],
      answer: 0,
      explain: '`List.of` crea una lista inmutable: cualquier intento de modificarla lanza `UnsupportedOperationException`.',
    },
    {
      type: 'output',
      code: j`class P {
    String n;
    P(String n) { this.n = n; }
}
public class Main {
    public static void main(String[] args) {
        Set<P> s = new HashSet<>();
        s.add(new P("a"));
        s.add(new P("a"));
        System.out.println(s.size());
    }
}`,
      options: ['2', '1', '0', 'Error de compilación'],
      answer: 0,
      explain: 'Sin `equals` ni `hashCode`, Java compara por identidad: dos objetos `new P("a")` son distintos. Con un `record P(String n)` daría 1.',
    },
    {
      type: 'output',
      code: j`record P(String n) {}
public class Main {
    public static void main(String[] args) {
        Set<P> s = new HashSet<>();
        s.add(new P("a"));
        s.add(new P("a"));
        System.out.println(s.size());
    }
}`,
      options: ['1', '2', '0', 'Error de compilación'],
      answer: 0,
      explain: 'El record genera `equals` y `hashCode` por contenido, así que el segundo `add` se considera repetido.',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿Qué línea tiene el error?',
      code: j`List<String> nombres = new ArrayList<>();
nombres.add("Ana");
List<int> edades = new ArrayList<>();
edades.add(30);`,
      answer: 3,
      explain: 'Los genéricos no aceptan primitivos. Se usa el wrapper: `List<Integer>`.',
    },
    {
      type: 'order',
      prompt: 'Ordena el código que cuenta cuántas veces aparece cada palabra.',
      items: [
        'String[] palabras = {"a", "b", "a"};',
        'Map<String, Integer> conteo = new HashMap<>();',
        'for (String p : palabras) {',
        '    conteo.merge(p, 1, Integer::sum);',
        '}',
        'System.out.println(conteo);',
      ],
      explain: 'Se preparan los datos y el mapa, se recorre sumando 1 por cada palabra con `merge`, y al final se imprime ({a=2, b=1}).',
    },
    {
      type: 'match',
      prompt: 'Une cada colección con su característica.',
      pairs: [
        ['List', 'Ordenada, admite repetidos'],
        ['Set', 'No admite repetidos'],
        ['Map', 'Pares clave → valor'],
        ['TreeMap', 'Mantiene las claves ordenadas'],
        ['List.of(...)', 'Lista inmutable'],
      ],
      explain: 'Elegir bien la colección simplifica mucho el código.',
    },
    {
      type: 'quiz',
      prompt: 'Necesitas buscar rápidamente a una persona por su número de empleado. ¿Qué eliges?',
      options: ['HashMap<Integer, Persona>', 'ArrayList<Persona>', 'HashSet<Persona>', 'Persona[]'],
      answer: 0,
      explain: 'Un `HashMap` busca por clave en tiempo casi constante. En una lista tendrías que recorrerla completa.',
    },
    {
      type: 'flash',
      prompt: '¿Cuál es el contrato entre equals y hashCode?',
      answer: 'Si dos objetos son iguales según equals, deben devolver el mismo hashCode. Lo contrario no es obligatorio (puede haber colisiones). Si sobrescribes uno debes sobrescribir el otro, o las colecciones basadas en hash (HashSet, HashMap) fallarán.',
      explain: 'Es una de las preguntas más frecuentes en entrevistas de Java.',
    },
  ],
  glossary: [
    { term: 'List', def: 'Colección ordenada que admite repetidos y acceso por índice.' },
    { term: 'Set', def: 'Colección sin elementos repetidos.' },
    { term: 'Map', def: 'Colección de pares clave → valor con claves únicas.' },
    { term: 'hashCode', def: 'Número que ayuda a las colecciones hash a ubicar un objeto rápidamente.' },
    { term: 'Contrato equals/hashCode', def: 'Objetos iguales deben tener el mismo hashCode.' },
    { term: 'Inmutable', def: 'Colección que no se puede modificar después de crearse (List.of).' },
  ],
  pc: {
    title: 'Cuenta palabras',
    steps: [
      'Escribe un programa que cuente cuántas veces aparece cada palabra de un texto con un `HashMap`.',
      'Elimina los repetidos de una lista pasándola por un `LinkedHashSet` y conserva el orden.',
      'Crea una clase `Alumno` sin equals/hashCode, guárdala dos veces en un HashSet y mira el tamaño; luego conviértela en `record`.',
      'Intenta modificar un `List.of(...)` y observa la excepción.',
    ],
  },
};
