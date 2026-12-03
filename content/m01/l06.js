const j = String.raw;

export default {
  id: 'm01-l06',
  emoji: '🧬',
  title: 'Herencia, interfaces y polimorfismo',
  minutes: 7,
  cards: [
    {
      title: 'Herencia: el hijo hereda lo del padre',
      kid: 'Un perro es un animal. Todo lo que sabe hacer cualquier animal (comer, moverse), el perro ya lo sabe sin que se lo enseñes otra vez. Solo le enseñas lo propio: ladrar.',
      tech: 'Con `extends` una clase **hereda** campos y métodos de otra (la superclase). Java solo permite heredar de **una** clase. Sirve para reutilizar código cuando existe una relación real "es un".',
      code: j`class Animal {
    void comer() { System.out.println("ñam"); }
}
class Perro extends Animal {
    void ladrar() { System.out.println("guau"); }
}
new Perro().comer();   // heredado de Animal`,
    },
    {
      title: 'super y el orden de los constructores',
      kid: 'Para construir una casa, primero hacen los cimientos (el padre) y luego los pisos de arriba (el hijo). Siempre en ese orden.',
      tech: 'Al crear un objeto hijo, **primero** corre el constructor del padre y luego el del hijo. `super(...)` llama explícitamente al constructor del padre y debe ser la primera línea.',
      code: j`class A {
    A() { System.out.print("A"); }
}
class B extends A {
    B() { System.out.print("B"); }
}
new B();   // imprime AB`,
    },
    {
      title: 'Override: el hijo hace las cosas a su manera',
      kid: 'Todos los animales hacen un sonido, pero cada uno a su manera. El perro cambia el sonido de "..." a "guau".',
      tech: 'Sobrescribir (`@Override`) es redefinir en el hijo un método del padre con la misma firma. La anotación `@Override` hace que el compilador avise si te equivocas en el nombre o en los parámetros.',
      code: j`class Animal {
    String sonido() { return "..."; }
}
class Perro extends Animal {
    @Override
    String sonido() { return "Guau"; }
}`,
    },
    {
      title: 'Polimorfismo: la misma orden, distintos resultados',
      kid: 'Le dices "haz tu sonido" a un grupo de animales. Cada uno responde a su manera aunque tú solo sabes que son animales.',
      tech: 'Una variable del tipo padre puede apuntar a un objeto hijo. Al llamar un método sobrescrito, Java ejecuta la versión del **objeto real** (*enlace dinámico*), no la del tipo de la variable. Eso sí: solo puedes llamar lo que el **tipo de la variable** conoce.',
      code: j`Animal a = new Perro();
System.out.println(a.sonido());   // Guau
a.ladrar();                       // ERROR: Animal no tiene ladrar()`,
    },
    {
      title: 'Clases abstractas: moldes incompletos',
      kid: 'Una "figura" no existe sola: es un círculo o un cuadrado. Defines qué debe saber hacer toda figura, pero cada figura concreta lo resuelve a su modo.',
      tech: 'Una clase `abstract` no se puede instanciar y puede declarar métodos `abstract` sin cuerpo que los hijos **están obligados** a implementar. También puede tener campos y métodos normales.',
      code: j`abstract class Figura {
    abstract double area();
}
class Cuadrado extends Figura {
    double lado = 3;
    double area() { return lado * lado; }
}
Figura f = new Figura();   // ERROR: es abstracta`,
    },
    {
      title: 'Interfaces: el contrato',
      kid: 'Un contrato dice qué debes saber hacer, sin decir cómo. Un pato, un avión y un superhéroe pueden firmar el contrato "volar" aunque no sean parientes.',
      tech: 'Una `interface` define un **contrato** de métodos. Una clase puede `implements` varias. Desde Java 8 puede traer métodos `default` con implementación. Es la herramienta principal para diseñar código desacoplado.',
      code: j`interface Volador {
    void volar();
    default String saludo() { return "Hola desde el aire"; }
}
class Pato implements Volador {
    public void volar() { System.out.println("flap"); }
}`,
    },
    {
      title: 'Composición mejor que herencia',
      kid: 'Un coche no "es un" motor: tiene un motor. Cuando algo "tiene" otra cosa, la guardas dentro en vez de heredarla.',
      tech: 'La herencia acopla fuertemente al hijo con el padre. Si la relación no es un "es un" claro, prefiere **composición**: un campo con el objeto, y delegar. Es una regla clásica de diseño que se pregunta mucho en entrevistas.',
      tip: 'Prueba mental: ¿puedo decir "X es un Y" sin que suene raro? Si no, usa un campo en lugar de `extends`.',
    },
  ],
  exercises: [
    {
      type: 'output',
      code: j`class Animal {
    String sonido() { return "..."; }
}
class Perro extends Animal {
    @Override
    String sonido() { return "Guau"; }
}
public class Main {
    public static void main(String[] args) {
        Animal x = new Perro();
        System.out.println(x.sonido());
    }
}`,
      options: ['Guau', '...', 'Error de compilación', 'null'],
      answer: 0,
      explain: 'Aunque la variable es de tipo `Animal`, el objeto real es un `Perro`. Java ejecuta la versión del objeto real: polimorfismo.',
    },
    {
      type: 'output',
      code: j`class A {
    A() { System.out.print("A"); }
}
class B extends A {
    B() { System.out.print("B"); }
}
public class Main {
    public static void main(String[] args) {
        new B();
    }
}`,
      options: ['AB', 'BA', 'B', 'A'],
      answer: 0,
      explain: 'El constructor del padre corre primero (aunque no lo llames), luego el del hijo.',
    },
    {
      type: 'bug',
      prompt: 'Este código no compila. ¿Qué línea tiene el error?',
      code: j`abstract class Figura {
    abstract double area();
}
public class Main {
    public static void main(String[] args) {
        Figura f = new Figura();
    }
}`,
      answer: 6,
      explain: 'Una clase abstracta no se puede instanciar con `new`. Hay que crear una subclase concreta (por ejemplo `Cuadrado`).',
    },
    {
      type: 'bug',
      prompt: '¿Qué línea impide compilar este código?',
      code: j`class Animal {}
class Perro extends Animal {
    void ladrar() {}
}
public class Main {
    public static void main(String[] args) {
        Animal a = new Perro();
        a.ladrar();
    }
}`,
      answer: 8,
      explain: 'La variable `a` es de tipo `Animal`, y el compilador solo deja llamar lo que `Animal` conoce. Habría que convertirla: `((Perro) a).ladrar()`.',
    },
    {
      type: 'tf',
      prompt: 'En Java una clase puede heredar (`extends`) de dos clases a la vez.',
      answer: false,
      explain: 'Solo se hereda de una clase. Lo que sí puede hacer es implementar varias interfaces.',
    },
    {
      type: 'fill',
      prompt: 'Completa la palabra clave para heredar.',
      code: j`class Animal {}
class Perro ____ Animal {}`,
      options: ['extends', 'implements', 'inherits', 'super'],
      answer: 0,
      explain: '`extends` se usa para heredar de una clase. `implements` es para interfaces.',
    },
    {
      type: 'output',
      code: j`interface Saludo {
    default String hola() { return "Hola"; }
}
class Persona implements Saludo {}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Persona().hola());
    }
}`,
      options: ['Hola', 'Error: falta implementar hola()', 'null', 'Persona'],
      answer: 0,
      explain: 'Los métodos `default` de una interfaz ya traen implementación, así que la clase no está obligada a escribirla.',
    },
    {
      type: 'match',
      prompt: 'Une cada concepto con su idea.',
      pairs: [
        ['extends', 'Heredar de una clase'],
        ['implements', 'Firmar el contrato de una interfaz'],
        ['@Override', 'Redefinir un método del padre'],
        ['abstract', 'Molde que no se puede instanciar'],
        ['super(...)', 'Llamar al constructor del padre'],
      ],
      explain: 'Son las piezas básicas del diseño orientado a objetos en Java.',
    },
    {
      type: 'quiz',
      prompt: 'Un `Pato` y un `Avion` deben poder "volar" aunque no tengan nada en común. ¿Qué es lo más adecuado?',
      options: [
        'Una interfaz Volador que ambos implementen',
        'Que Avion herede de Pato',
        'Una clase abstracta de la que hereden los dos',
        'Copiar el método volar() en ambas clases',
      ],
      answer: 0,
      explain: 'Una interfaz describe una capacidad común sin forzar una jerarquía que no existe.',
    },
    {
      type: 'flash',
      prompt: '¿Cuándo usarías una interfaz y cuándo una clase abstracta?',
      answer: 'Interfaz para definir un contrato o capacidad que pueden tener clases sin relación entre sí (se pueden implementar varias). Clase abstracta cuando hay una familia de clases relacionadas que comparten estado y código base; solo se hereda de una.',
      explain: 'Si te preguntan por herencia, añade "prefiero composición sobre herencia cuando no es un claro es-un".',
    },
  ],
  glossary: [
    { term: 'Herencia', def: 'Una clase hijo reutiliza campos y métodos de una clase padre (extends).' },
    { term: 'Polimorfismo', def: 'Una variable del tipo padre puede apuntar a un hijo y se ejecuta la versión del hijo.' },
    { term: 'Override', def: 'Redefinir en el hijo un método heredado, con la misma firma.' },
    { term: 'Clase abstracta', def: 'Clase que no se instancia y puede obligar a sus hijos a implementar métodos.' },
    { term: 'Interfaz', def: 'Contrato de métodos que una clase se compromete a implementar.' },
    { term: 'Composición', def: 'Reutilizar código guardando otro objeto como campo, en vez de heredar.' },
  ],
  pc: {
    title: 'Un zoológico polimórfico',
    steps: [
      'Crea la clase abstracta `Animal` con el método abstracto `sonido()`.',
      'Crea `Perro`, `Gato` y `Vaca` y guárdalos en un `List<Animal>`; recórrelo e imprime cada sonido.',
      'Define la interfaz `Volador` y haz que `Pajaro` la implemente además de heredar de `Animal`.',
      'Quita `@Override` y cambia una letra del nombre del método: observa cómo el compilador ya no te avisa.',
    ],
  },
};
