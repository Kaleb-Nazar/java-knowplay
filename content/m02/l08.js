const j = String.raw;

export default {
  id: 'm02-l08',
  emoji: '🎭',
  title: 'Mockito: dobles de prueba',
  minutes: 7,
  cards: [
    {
      title: 'El doble de cine',
      kid: 'En las películas, para las escenas peligrosas, usan a un doble. Si quieres probar a un actor, no necesitas hacer que se lance de un edificio de verdad. En código, si pruebas un servicio, no necesitas la base de datos real: usas un doble.',
      tech: 'Un servicio suele depender de otros (repositorio, API externa, correo). Para probarlo **aislado** se reemplazan esas dependencias por **dobles**: objetos falsos que controlas. **Mockito** es la librería estándar para crearlos.',
      code: j`class UsuarioService {
    private final UsuarioRepository repo;
    UsuarioService(UsuarioRepository repo) { this.repo = repo; }

    String nombreDe(long id) {
        return repo.buscar(id).map(Usuario::nombre).orElse("desconocido");
    }
}`,
    },
    {
      title: 'Mock, stub, spy: no es lo mismo',
      kid: 'El **mock** es un actor falso que solo finge. El **stub** es un actor falso al que le diste un guion con respuestas. El **spy** es el actor real, pero alguien lo vigila y anota todo lo que hace.',
      tech: 'Un **mock** reemplaza al objeto completo y por defecto no ejecuta código real (devuelve `null`, `0`, `false` o colecciones/Optional vacíos). **Stubbing** es programar sus respuestas. Un **spy** envuelve un objeto **real**: llama al código real salvo lo que reemplaces.',
      code: j`UsuarioRepository repo = mock(UsuarioRepository.class);
repo.buscar(1L);        // devuelve Optional.empty(): no hay guion todavía`,
    },
    {
      title: 'when / thenReturn: escribir el guion',
      kid: 'Le dices al doble: "si te preguntan por el usuario 1, responde Ana".',
      tech: '`when(llamada).thenReturn(valor)` programa la respuesta. También `thenThrow(...)` para simular fallos y `any()`, `eq(...)` como comodines de argumentos.',
      code: j`when(repo.buscar(1L)).thenReturn(Optional.of(new Usuario("Ana")));
when(repo.buscar(99L)).thenThrow(new IllegalStateException("BD caída"));

UsuarioService service = new UsuarioService(repo);
assertEquals("Ana", service.nombreDe(1L));`,
    },
    {
      title: 'verify: comprobar que pasó lo que debía pasar',
      kid: 'Además de revisar el resultado, preguntas al vigilante: "¿llamaron a esta puerta? ¿cuántas veces?".',
      tech: '`verify(mock).metodo(...)` comprueba que se invocó (1 vez por defecto). Con `times(n)`, `never()`, `atLeastOnce()`. `ArgumentCaptor` captura el argumento exacto que se pasó. Útil para efectos como "se envió un correo".',
      code: j`verify(correo, times(1)).enviar(any());
verify(correo, never()).reportarError(any());

ArgumentCaptor<String> captor = ArgumentCaptor.forClass(String.class);
verify(correo).enviar(captor.capture());
assertEquals("ana@mail.com", captor.getValue());`,
    },
    {
      title: 'Anotaciones y buenas prácticas',
      kid: 'No hace falta disfrazar a cada doble a mano: con etiquetas Mockito lo hace por ti. Y no disfraces a todo el mundo, o ya no estás probando nada real.',
      tech: 'Con `@ExtendWith(MockitoExtension.class)`: `@Mock` crea el doble e `@InjectMocks` crea la clase que pruebas e **inyecta** los mocks en ella. **No** mockees tipos simples (`String`, records, listas) ni lo que no controlas; y evita verificar detalles internos (tests frágiles).',
      code: j`@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {
    @Mock UsuarioRepository repo;
    @InjectMocks UsuarioService service;

    @Test
    void devuelveElNombre() {
        when(repo.buscar(1L)).thenReturn(Optional.of(new Usuario("Ana")));
        assertEquals("Ana", service.nombreDe(1L));
    }
}`,
      warn: 'Si tu prueba tiene más mocks y `verify` que lógica, probablemente estés probando la implementación y no el comportamiento.',
    },
  ],
  exercises: [
    {
      type: 'fill',
      prompt: 'Completa para que el mock devuelva el usuario.',
      code: j`when(repo.buscar(1L)).____(Optional.of(usuario));`,
      options: ['thenReturn', 'doReturn', 'thenGive', 'thenDo'],
      answer: 0,
      explain: '`when(...).thenReturn(...)` programa la respuesta del mock.',
    },
    {
      type: 'fill',
      prompt: 'Comprueba que el correo se envió exactamente una vez.',
      code: j`verify(correo, ____(1)).enviar(any());`,
      options: ['times', 'once', 'only', 'exact'],
      answer: 0,
      explain: '`times(n)` verifica cuántas veces se llamó. También existen `never()` y `atLeastOnce()`.',
    },
    {
      type: 'tf',
      prompt: 'Por defecto, un mock ejecuta el código real de la clase que simula.',
      answer: false,
      explain: 'Un mock no ejecuta código real: devuelve valores por defecto (null, 0, false, colecciones vacías) hasta que lo programes. El que sí ejecuta código real es un spy.',
    },
    {
      type: 'quiz',
      prompt: '¿Para qué sirve `@InjectMocks`?',
      options: [
        'Crea la clase a probar e inyecta en ella los @Mock',
        'Crea un mock de cualquier clase',
        'Ejecuta la prueba varias veces',
        'Verifica que se llamó a un método',
      ],
      answer: 0,
      explain: '`@Mock` crea los dobles y `@InjectMocks` arma el objeto real que estás probando usando esos dobles.',
    },
    {
      type: 'quiz',
      prompt: 'Un mock no programado recibe una llamada a un método que devuelve `Optional<Usuario>`. ¿Qué devuelve?',
      options: ['Optional.empty()', 'null', 'Una excepción', 'Un Usuario vacío'],
      answer: 0,
      explain: 'Mockito devuelve valores "vacíos" razonables: `Optional.empty()`, listas vacías, `0`, `false`; y `null` para otros objetos.',
    },
    {
      type: 'order',
      prompt: 'Ordena los pasos de una prueba con Mockito.',
      items: [
        '@Mock UsuarioRepository repo;',
        'when(repo.buscar(1L)).thenReturn(Optional.of(new Usuario("Ana")));',
        'String nombre = service.nombreDe(1L);',
        'assertEquals("Ana", nombre);',
        'verify(repo).buscar(1L);',
      ],
      explain: 'Se declara el doble, se programa su respuesta, se ejecuta lo que se prueba, se comprueba el resultado y por último se verifica la interacción.',
    },
    {
      type: 'match',
      prompt: 'Une cada término con su significado.',
      pairs: [
        ['Mock', 'Doble que reemplaza por completo a un objeto'],
        ['Stub', 'Respuesta programada de un doble'],
        ['Spy', 'Objeto real vigilado, con partes reemplazables'],
        ['verify', 'Comprueba que se llamó a un método'],
        ['ArgumentCaptor', 'Captura el argumento con que se llamó'],
      ],
      explain: 'Distinguir mock, stub y spy es pregunta frecuente de entrevista.',
    },
    {
      type: 'quiz',
      prompt: '¿Cuál de estos NO conviene mockear?',
      options: [
        'Un record o un String: es mejor crear uno real',
        'Un repositorio de base de datos',
        'Un cliente HTTP externo',
        'Un servicio de envío de correos',
      ],
      answer: 0,
      explain: 'Los objetos de datos simples son baratos de crear. Se mockea lo lento, externo o no determinista: BD, red, correo, reloj.',
    },
    {
      type: 'flash',
      prompt: '¿Qué diferencia hay entre un mock y un spy?',
      answer: 'Un mock reemplaza completamente al objeto: no ejecuta código real y devuelve valores por defecto salvo lo que programes. Un spy envuelve un objeto real: ejecuta su código real y solo reemplaza los métodos que indiques. El mock es lo habitual; el spy es para casos puntuales.',
      explain: 'Añade: "prefiero mocks y diseñar con inyección de dependencias para que sea fácil probar".',
    },
  ],
  glossary: [
    { term: 'Mock', def: 'Objeto falso que reemplaza una dependencia para probar en aislamiento.' },
    { term: 'Stubbing', def: 'Programar la respuesta de un mock con when().thenReturn().' },
    { term: 'Spy', def: 'Envoltura sobre un objeto real que permite reemplazar solo parte de su comportamiento.' },
    { term: 'verify', def: 'Comprueba que un método del mock se invocó (y cuántas veces).' },
    { term: 'ArgumentCaptor', def: 'Captura el argumento real pasado a un mock para inspeccionarlo.' },
    { term: 'Inyección de dependencias', def: 'Recibir las dependencias desde afuera, lo que permite sustituirlas por dobles.' },
  ],
  pc: {
    title: 'Prueba un servicio sin base de datos',
    steps: [
      'Agrega `mockito-core` y `mockito-junit-jupiter` (scope test) a tu pom.',
      'Crea una interfaz `UsuarioRepository` y un `UsuarioService` que la reciba por constructor.',
      'Escribe pruebas con `@Mock`, `@InjectMocks`, `when/thenReturn` y un `verify`.',
      'Simula un fallo con `thenThrow` y comprueba cómo reacciona tu servicio.',
    ],
  },
};
