const j = String.raw;

export default {
  id: 'm02-l07',
  emoji: '🛡️',
  title: 'JUnit 5: pruebas que te cuidan',
  minutes: 7,
  cards: [
    {
      title: 'Una prueba es un vigilante automático',
      kid: 'Cada vez que cambias algo en tu proyecto, un vigilante revisa que todo lo que antes funcionaba siga funcionando. Si algo se rompió, te avisa de inmediato, antes que tus usuarios.',
      tech: 'Una **prueba unitaria** verifica una pequeña parte (un método, una clase) de forma aislada, rápida y automática. **JUnit 5** (*Jupiter*) es el estándar en Java; Maven la ejecuta en la fase `test`.',
      code: j`class CalculadoraTest {
    @Test
    void sumaDosNumeros() {
        Calculadora c = new Calculadora();
        assertEquals(4, c.suma(2, 2));
    }
}`,
    },
    {
      title: 'Arrange, Act, Assert',
      kid: 'Toda buena prueba cuenta una mini historia: preparas el escenario, haces la acción y compruebas el resultado.',
      tech: 'El patrón **AAA**: *Arrange* (preparar datos y objetos), *Act* (llamar al método que pruebas) y *Assert* (comprobar el resultado). Una prueba debe comprobar **una cosa** y tener un nombre que explique el caso.',
      code: j`@Test
void retirarMasDelSaldoLanzaExcepcion() {
    // Arrange
    Cuenta cuenta = new Cuenta(100);
    // Act + Assert
    assertThrows(SaldoInsuficienteException.class,
        () -> cuenta.retirar(500));
}`,
    },
    {
      title: 'Las aserciones más usadas',
      kid: 'Son las preguntas que le haces al resultado: "¿es igual a esto?", "¿es verdadero?", "¿lanzó un error?".',
      tech: '`assertEquals(esperado, real)` (**primero el esperado**), `assertTrue`, `assertFalse`, `assertNull`, `assertNotNull`, `assertThrows(Clase.class, () -> ...)`, y `assertAll(...)` para agrupar varias comprobaciones y ver todos los fallos juntos.',
      code: j`assertEquals(4, c.suma(2, 2));
assertTrue(lista.isEmpty());
assertThrows(IllegalArgumentException.class, () -> c.dividir(1, 0));
assertAll(
    () -> assertEquals("Ana", p.nombre()),
    () -> assertEquals(30, p.edad())
);`,
    },
    {
      title: 'Preparar y limpiar: el ciclo de vida de una prueba',
      kid: 'Antes de cada partida se acomoda el tablero; después se guarda todo. Cada partida empieza limpia.',
      tech: '`@BeforeEach` corre **antes de cada** prueba (crea un objeto nuevo). `@AfterEach` corre después. `@BeforeAll`/`@AfterAll` corren una sola vez (métodos `static`). JUnit crea una instancia nueva de la clase por cada prueba, así que las pruebas **no deben depender entre sí**.',
      code: j`class PilaTest {
    private Pila pila;

    @BeforeEach
    void preparar() {
        pila = new Pila();      // una pila nueva para cada @Test
    }

    @Test void empiezaVacia() { assertTrue(pila.estaVacia()); }
}`,
    },
    {
      title: 'Pruebas parametrizadas',
      kid: 'En vez de escribir diez veces la misma prueba con números distintos, escribes una y le pasas una lista de casos.',
      tech: '`@ParameterizedTest` ejecuta la misma prueba con varios datos: `@ValueSource` (un valor), `@CsvSource` (varias columnas), `@MethodSource` (datos desde un método). `@DisplayName` pone un nombre legible.',
      code: j`@ParameterizedTest
@CsvSource({ "2,3,5", "0,0,0", "-1,1,0" })
void suma(int a, int b, int esperado) {
    assertEquals(esperado, new Calculadora().suma(a, b));
}`,
      tip: 'Un buen test es F.I.R.S.T.: Fast (rápido), Independent (independiente), Repeatable (repetible), Self-validating (se valida solo) y Timely (escrito a tiempo).',
    },
  ],
  exercises: [
    {
      type: 'quiz',
      prompt: 'En `assertEquals(a, b)`, ¿qué valor va primero?',
      options: ['El esperado', 'El real', 'El que sea más grande', 'Da igual: el mensaje de error es idéntico'],
      answer: 0,
      explain: 'Por convención va primero el valor esperado y después el real; así el mensaje de fallo ("expected X but was Y") sale correcto.',
    },
    {
      type: 'fill',
      prompt: 'Completa la aserción para verificar que se lanza la excepción.',
      code: j`____(IllegalArgumentException.class,
    () -> calculadora.dividir(1, 0));`,
      options: ['assertThrows', 'assertEquals', 'assertNull', 'assertTrue'],
      answer: 0,
      explain: '`assertThrows` ejecuta la lambda y comprueba que lanza ese tipo de excepción.',
    },
    {
      type: 'order',
      prompt: 'Ordena una prueba siguiendo el patrón Arrange-Act-Assert.',
      items: [
        '@Test',
        'void sumaDosNumeros() {',
        '    Calculadora c = new Calculadora();',
        '    int r = c.suma(2, 2);',
        '    assertEquals(4, r);',
        '}',
      ],
      explain: 'Se prepara el objeto (Arrange), se llama al método (Act) y se comprueba el resultado (Assert).',
    },
    {
      type: 'quiz',
      prompt: 'En esta clase, ¿qué método NO se ejecutará como prueba?\n\n@Test void suma() {...}\nvoid resta() {...}\n@Test void multiplica() {...}',
      options: ['resta(): le falta @Test', 'suma()', 'multiplica()', 'Ninguno: JUnit corre todos'],
      answer: 0,
      explain: 'JUnit solo ejecuta los métodos anotados con `@Test` (o `@ParameterizedTest`). Es un error clásico olvidar la anotación y creer que todo pasa.',
    },
    {
      type: 'quiz',
      prompt: '¿Cuándo se ejecuta un método anotado con `@BeforeEach`?',
      options: ['Antes de cada prueba', 'Una vez antes de todas', 'Después de cada prueba', 'Solo si la prueba falla'],
      answer: 0,
      explain: 'Sirve para dejar el escenario limpio en cada prueba. `@BeforeAll` es el que corre una sola vez.',
    },
    {
      type: 'tf',
      prompt: 'Una buena suite de pruebas debe depender del orden en que se ejecutan los tests.',
      answer: false,
      explain: 'Las pruebas deben ser independientes entre sí: el orden de ejecución no está garantizado.',
    },
    {
      type: 'match',
      prompt: 'Une cada anotación con su función.',
      pairs: [
        ['@Test', 'Marca un método como prueba'],
        ['@BeforeEach', 'Se ejecuta antes de cada prueba'],
        ['@AfterEach', 'Se ejecuta después de cada prueba'],
        ['@ParameterizedTest', 'Repite una prueba con varios datos'],
        ['@DisplayName', 'Da un nombre legible a la prueba'],
      ],
      explain: 'Con estas cinco anotaciones escribes casi cualquier prueba unitaria.',
    },
    {
      type: 'quiz',
      prompt: '¿Cuál es un buen nombre para una prueba?',
      options: [
        'retirarMasDelSaldoLanzaExcepcion',
        'test1',
        'prueba',
        'funciona',
      ],
      answer: 0,
      explain: 'El nombre debe contar qué caso se prueba y qué se espera, para entender un fallo sin abrir el código.',
    },
    {
      type: 'flash',
      prompt: '¿Qué características tiene una buena prueba unitaria?',
      answer: 'Es rápida, independiente de otras pruebas y del orden, repetible (mismo resultado siempre), se valida sola con aserciones y prueba una sola cosa con un nombre claro (F.I.R.S.T. y patrón Arrange-Act-Assert).',
      explain: 'Menciona también que un test que falla a veces (flaky) es peor que no tener test.',
    },
  ],
  glossary: [
    { term: 'Prueba unitaria', def: 'Prueba rápida y aislada de una pequeña pieza de código.' },
    { term: 'JUnit 5', def: 'Framework estándar para escribir pruebas en Java.' },
    { term: 'Aserción', def: 'Comprobación que hace fallar la prueba si no se cumple (assertEquals...).' },
    { term: 'AAA', def: 'Arrange, Act, Assert: estructura típica de una prueba.' },
    { term: 'Prueba parametrizada', def: 'Misma prueba ejecutada con varios conjuntos de datos.' },
    { term: 'Flaky', def: 'Prueba que a veces pasa y a veces falla sin cambiar el código.' },
  ],
  pc: {
    title: 'Escribe tus primeras pruebas',
    steps: [
      'En un proyecto Maven con `junit-jupiter` (scope test), crea `Calculadora` con `suma` y `dividir`.',
      'Escribe pruebas para `suma` con tres casos usando `@ParameterizedTest` y `@CsvSource`.',
      'Escribe una prueba con `assertThrows` para dividir entre cero.',
      'Rompe a propósito el código, ejecuta `mvn test` y lee el mensaje del fallo.',
    ],
  },
};
