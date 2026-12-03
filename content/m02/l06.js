const j = String.raw;

export default {
  id: 'm02-l06',
  emoji: '📦',
  title: 'Maven: pom, dependencias y ciclo de vida',
  minutes: 7,
  cards: [
    {
      title: '¿Qué es Maven?',
      kid: 'Un proyecto grande es como una receta que usa ingredientes de muchas tiendas. Maven es el asistente que lee tu lista de compras, trae todos los ingredientes, los mezcla en orden y te entrega el pastel terminado.',
      tech: 'Maven es una herramienta de **construcción y gestión de dependencias**. Todo se describe en un archivo `pom.xml` (*Project Object Model*). Compila, ejecuta pruebas, empaqueta (`.jar`) y descarga librerías por ti. La alternativa popular es Gradle.',
      code: j`mi-proyecto/
├── pom.xml
└── src/
    ├── main/java/        ← tu código
    ├── main/resources/   ← application.yml, etc.
    └── test/java/        ← tus pruebas`,
    },
    {
      title: 'Las coordenadas: la dirección de cada librería',
      kid: 'Cada librería tiene una dirección con tres datos, como país, ciudad y calle. Con esa dirección Maven sabe exactamente a qué puerta tocar.',
      tech: 'Cada artefacto se identifica por sus **coordenadas GAV**: `groupId` (organización), `artifactId` (nombre) y `version`. Se buscan en el repositorio central y se guardan en `~/.m2/repository`.',
      code: j`<project>
  <groupId>com.ejemplo</groupId>
  <artifactId>mi-app</artifactId>
  <version>1.0.0</version>
  <packaging>jar</packaging>
</project>`,
    },
    {
      title: 'Dependencias y su alcance (scope)',
      kid: 'Algunos ingredientes se usan para cocinar y también viajan con el pastel. Otros solo se usan en la cocina y no se llevan a la mesa, como la balanza.',
      tech: 'Cada `<dependency>` trae sus propias dependencias (**transitivas**). El `<scope>` define cuándo se usa: `compile` (por defecto, siempre), `test` (solo en pruebas), `provided` (lo aporta el servidor) y `runtime` (solo al ejecutar).',
      code: j`<dependencies>
  <dependency>
    <groupId>org.junit.jupiter</groupId>
    <artifactId>junit-jupiter</artifactId>
    <version>5.10.2</version>
    <scope>test</scope>
  </dependency>
</dependencies>`,
    },
    {
      title: 'Ciclo de vida: una escalera de fases',
      kid: 'Subes una escalera: para llegar al quinto escalón pasas por los cuatro de abajo. Si pides "empaquetar", Maven ya compiló y probó antes.',
      tech: 'Fases principales, en orden: `validate` → `compile` → `test` → `package` → `verify` → `install` (copia al repositorio local) → `deploy` (sube a un repositorio remoto). Al pedir una fase se ejecutan **todas las anteriores**. `clean` va aparte y borra `target/`.',
      code: j`mvn clean package         # borra target/, compila, prueba y genera el .jar
mvn test                  # solo hasta las pruebas
mvn clean install -DskipTests   # salta las pruebas`,
    },
    {
      title: 'Spring Boot: parent, BOM y versiones',
      kid: 'En vez de decidir la versión de cada ingrediente, alguien experto ya armó un "kit" donde todo combina bien.',
      tech: 'Spring Boot usa `spring-boot-starter-parent` (o un **BOM** en `dependencyManagement`) que fija versiones compatibles; así declaras las dependencias **sin versión**. Para ver el árbol completo y detectar conflictos: `mvn dependency:tree`.',
      code: j`<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>3.3.0</version>
</parent>`,
      tip: 'Si dos librerías piden versiones distintas de una tercera, Maven elige la más cercana al proyecto. `dependency:tree` te muestra quién trae qué.',
    },
  ],
  exercises: [
    {
      type: 'quiz',
      prompt: '¿Qué tres datos forman las coordenadas de una dependencia en Maven?',
      options: [
        'groupId, artifactId y version',
        'name, package y release',
        'author, library y tag',
        'groupId, className y build',
      ],
      answer: 0,
      explain: 'Se les llama GAV: Group, Artifact y Version. Identifican de forma única cualquier librería.',
    },
    {
      type: 'fill',
      prompt: 'JUnit solo se necesita al probar. ¿Qué scope le corresponde?',
      code: j`<dependency>
  <groupId>org.junit.jupiter</groupId>
  <artifactId>junit-jupiter</artifactId>
  <scope>____</scope>
</dependency>`,
      options: ['test', 'compile', 'provided', 'runtime'],
      answer: 0,
      explain: 'Con `test`, la librería solo está disponible al compilar y ejecutar las pruebas y no viaja en el `.jar` final.',
    },
    {
      type: 'order',
      prompt: 'Ordena las fases del ciclo de vida de Maven (de la primera a la última).',
      items: ['validate', 'compile', 'test', 'package', 'install'],
      explain: 'Siempre van en ese orden: al pedir `package`, Maven ya ejecutó `validate`, `compile` y `test`.',
    },
    {
      type: 'tf',
      prompt: '`mvn clean` borra la carpeta `target/` con lo compilado anteriormente.',
      answer: true,
      explain: '`clean` es un ciclo aparte; se suele combinar así: `mvn clean package`.',
    },
    {
      type: 'quiz',
      prompt: 'Ejecutas `mvn package`. ¿Qué fases corren antes de `package`?',
      options: [
        'validate, compile y test',
        'Ninguna: solo corre package',
        'Solo compile',
        'install y deploy',
      ],
      answer: 0,
      explain: 'Al pedir una fase se ejecutan todas las anteriores en orden.',
    },
    {
      type: 'quiz',
      prompt: '¿Dónde guarda Maven las librerías que descarga en tu equipo?',
      options: ['~/.m2/repository', 'En la carpeta target/', 'En src/main/resources', 'En el escritorio'],
      answer: 0,
      explain: 'Es el **repositorio local**. Por eso la segunda compilación no vuelve a descargar nada.',
    },
    {
      type: 'match',
      prompt: 'Une cada comando con lo que hace.',
      pairs: [
        ['mvn clean', 'Borra target/'],
        ['mvn compile', 'Compila el código fuente'],
        ['mvn test', 'Corre las pruebas'],
        ['mvn package', 'Genera el .jar'],
        ['mvn dependency:tree', 'Muestra el árbol de dependencias'],
      ],
      explain: 'Con estos seis comandos haces el 90% del trabajo diario.',
    },
    {
      type: 'quiz',
      prompt: '¿Para qué sirve `spring-boot-starter-parent`?',
      options: [
        'Fija versiones compatibles para no declararlas una por una',
        'Compila el proyecto más rápido',
        'Sustituye al pom.xml',
        'Despliega la aplicación en Docker',
      ],
      answer: 0,
      explain: 'Funciona como un catálogo de versiones probadas entre sí (un BOM).',
    },
    {
      type: 'flash',
      prompt: '¿Qué es una dependencia transitiva y cómo detectas conflictos?',
      answer: 'Es una dependencia que no declaras tú sino que viene dentro de otra que sí declaraste. Con mvn dependency:tree se ve el árbol completo; si hay versiones en conflicto se fija la versión en dependencyManagement o se excluye con <exclusions>.',
      explain: 'Es muy común ver "NoSuchMethodError" por mezclar versiones incompatibles.',
    },
  ],
  glossary: [
    { term: 'Maven', def: 'Herramienta que construye proyectos Java y gestiona dependencias.' },
    { term: 'pom.xml', def: 'Archivo donde se describe el proyecto, sus dependencias y su construcción.' },
    { term: 'GAV', def: 'groupId + artifactId + version: coordenadas de una librería.' },
    { term: 'Dependencia transitiva', def: 'Librería que llega como parte de otra dependencia.' },
    { term: 'Scope', def: 'Cuándo se usa una dependencia: compile, test, provided, runtime.' },
    { term: 'Ciclo de vida', def: 'Secuencia de fases: validate, compile, test, package, install, deploy.' },
  ],
  pc: {
    title: 'Tu primer proyecto Maven',
    steps: [
      'Ejecuta `mvn -v` para comprobar que Maven está instalado.',
      'Crea un proyecto con `mvn archetype:generate -DgroupId=com.demo -DartifactId=demo -DarchetypeArtifactId=maven-archetype-quickstart -DinteractiveMode=false`.',
      'Corre `mvn clean package` y localiza el `.jar` en `target/`.',
      'Agrega una dependencia (por ejemplo `commons-lang3`) y mira `mvn dependency:tree`.',
    ],
  },
};
