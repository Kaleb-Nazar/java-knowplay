# ☕ Java KnowPlay

Un juego para aprender Java **de cero a avanzado** (con Spring, seguridad, Docker, Kafka…) en los ratos libres, en lugar de perder 10–30 minutos en reels o TikTok.

- **Se instala como app en Android** (PWA) y **funciona sin internet**.
- **Enseña, no solo evalúa:** cada tema tiene micro-lecciones explicadas "para un niño de 5 años", con el término técnico real y el código.
- **Progreso 100 % local** en tu teléfono, con respaldo exportable.
- Pensado para un plan de ~13 semanas alineado con las vacantes de Java en CDMX.

> Este README se completa en la última fase del proyecto.

## Estructura (resumen)

```
index.html          Entrada de la app
manifest.webmanifest, sw.js, icons/   PWA + offline
css/, js/           Interfaz y lógica (JavaScript sin dependencias)
content/            Lecciones y ejercicios por módulo
tools/              Scripts de build y servidor local
tests/              Pruebas automáticas (node --test)
```
