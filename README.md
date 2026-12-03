# ☕ Java KnowPlay

Un juego para aprender Java **de cero a avanzado** (Spring, seguridad, Docker, Kafka…) en los ratos libres, en lugar de perder 10–30 minutos en reels o TikTok.

- 📱 **Se instala como app en Android** (PWA) y **funciona sin internet**.
- 🧒 **Enseña, no solo evalúa:** cada tema son micro-lecciones con tres capas: *explicado para un niño de 5 años* → *cómo se dice de verdad* (término técnico) → *código*. Después vienen los ejercicios.
- 💾 **Tu progreso vive en tu teléfono** (IndexedDB), con respaldo exportable.
- 🎮 **Gamificación:** XP, niveles, rachas con escudos, 34 logros, misiones diarias, cofres, tienda (temas, avatares, títulos), jefes de módulo y repaso espaciado.
- 🗓️ **Día solo app:** una ruta guiada para los días en que no puedes ver videos ni cursos (intensidad ligera / normal / intensa, con "seguir adelantando") y **retos para la compu** para practicar de verdad.
- 🧭 Alineado con un plan de **13 semanas** basado en 33 vacantes de Java en CDMX (inicio 30 nov 2026, descanso 24 dic–3 ene).

## Estado del contenido

| Módulo | Semana | Tema | Estado |
|---|---|---|---|
| m01 | 1 | Java moderno desde la base (JVM, tipos, Strings, flujo, clases, herencia, records/enums/sealed, colecciones, excepciones) | ✅ 9 lecciones |
| m02 | 2 | Genéricos, lambdas, Streams, Optional, Maven, JUnit 5, Mockito | ✅ 8 lecciones |
| m03 | 3 | Spring Boot: el corazón | 🗺️ temario listo |
| m04 | 4 | API REST | 🗺️ temario listo |
| m05 | 5 | JPA / Hibernate / SQL | 🗺️ temario listo |
| m06 | 6 | Spring Security, JWT, OAuth2 | 🗺️ temario listo |
| m07 | 7 | Docker y CI/CD | 🗺️ temario listo |
| m08 | 8–9 | Microservicios | 🗺️ temario listo |
| m09 | 10–11 | Kafka y mensajería | 🗺️ temario listo |
| m10 | 12 | Kubernetes y observabilidad | 🗺️ temario listo |
| m11 | 13 | Banca, entrevistas y portafolio | 🗺️ temario listo |
| m12 | extra | Java avanzado y JVM | 🗺️ temario listo |

Los módulos con "temario listo" ya aparecen en la app (con su esquema de lecciones) como *próximamente*; el contenido se agrega módulo por módulo sin tocar el código de la app.

## Instalarla en tu Android

1. Publica el repo en GitHub Pages (abajo).
2. Abre `https://kaleb-nazar.github.io/java-knowplay/` en **Chrome** del teléfono.
3. Menú ⋮ → **Instalar app** (o *Agregar a la pantalla principal*).
4. Ábrela una vez con internet: descarga todo lo necesario y desde entonces funciona **sin conexión**.
5. En **Perfil → Respaldo** activa el almacenamiento persistente y exporta un respaldo de vez en cuando (la app te lo recuerda cada 7 días).

> Tu progreso se guarda **en ese navegador/teléfono**. Si borras los datos del sitio o desinstalas Chrome, se pierde; por eso existe el respaldo (`.json`, se puede compartir a Drive/WhatsApp y restaurar después).

## Publicar en GitHub Pages

```bash
git push -u origin main
```

Luego en GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**. En un minuto estará en `https://kaleb-nazar.github.io/java-knowplay/`. El archivo `.nojekyll` ya está incluido.

Cuando publiques cambios, la app instalada los detecta y muestra un aviso para actualizar (no se actualiza sola en medio de una lección).

## Desarrollo

No hay dependencias ni paso de compilación obligatorio: es JavaScript con módulos ES. Necesitas Node 18+ solo para las herramientas.

```bash
npm run serve           # servidor local en http://localhost:8080 (o: node tools/serve.mjs 9000)
npm test                # pruebas automáticas (node --test)
npm run build           # regenera la versión y la lista de archivos de sw.js
npm run verify:java     # (opcional) compila y ejecuta los ejercicios de código con tu JDK
```

> ⚠️ **Antes de cada commit que toque archivos de la app o del contenido, corre `npm run build`**. Regenera `sw.js` (versión + lista de archivos precacheados); si no coincide, `npm test` falla y la app offline podría quedar desactualizada.

### Estructura

```
index.html                     entrada
manifest.webmanifest, sw.js    PWA + offline (sw.js lo genera tools/build.mjs)
icons/                         iconos PNG (incluye maskable)
css/styles.css                 tema oscuro + temas de la tienda
js/                            lógica: store, srs, gamify, engine, router, vistas…
js/views/                      pantallas (home, learn, lesson, play, day, review, …)
content/curriculum.js          temario de 13 semanas (módulos y esquema de lecciones)
content/index.js               registro de módulos disponibles (LOADERS)
content/mXX.js, content/mXX/   lecciones de cada módulo
tools/                         build.mjs, serve.mjs, verify-java.mjs
tests/                         node --test
```

## Cómo agregar contenido

1. Crea `content/mXX/lNN.js` copiando el formato de `content/m01/l01.js`. Una lección tiene:
   - `cards`: 4–7 tarjetas con `kid` (explicación para un niño de 5 años), `tech` (término real) y `code`; opcionales `tip` y `warn`.
   - `exercises`: ≥ 5 (sin contar `flash`) de al menos 3 tipos distintos entre `quiz`, `output`, `fill`, `tf`, `bug`, `order`, `match`, `flash`.
   - `glossary` (≥ 3 términos) y `pc` (reto para la compu, ≥ 2 pasos).
2. Crea (o edita) `content/mXX.js` con `export default { lessons: [l01, l02, …] }`.
3. Regístralo en `content/index.js` → `LOADERS` (`mXX: () => import('./mXX.js')`).
4. El **id** y el título de cada lección deben coincidir con el esquema de `content/curriculum.js` (`mXX-lNN`).
5. `npm run build && npm test` (y, si tienes JDK, `npm run verify:java`).

**Mini-markup** en los textos: `` `código` ``, `**negrita**` y `*cursiva*`. El código Java va en `String.raw` (`` j`...` ``) para no tener que escapar nada.

### 🔒 Regla de oro: no cambies los ids publicados

Cada ejercicio se identifica como `${idLección}:${posición}` y el progreso (repaso espaciado, errores, logros) se guarda con ese id. Por eso:

- **Nunca reordenes ni borres** ejercicios o lecciones ya publicados.
- Para agregar más, **añádelos al final** de la lista `exercises`.
- Puedes corregir textos y explicaciones libremente.

### Verificar el código Java

`npm run verify:java` (requiere JDK 17+ en el PATH) compila y ejecuta cada ejercicio de código y comprueba que la respuesta marcada como correcta es la real: salida de los `output`, que compile con la respuesta de los `fill` y que el error de los `bug` caiga en la línea indicada. Omite los ejercicios que dependen de librerías externas (JUnit, Mockito) o de XML. Acepta ids de lección: `npm run verify:java -- m02-l03`.

## Detalles técnicos

- **Offline:** Service Worker con precache generado en build; las páginas navegan con *fallback* a `index.html`.
- **Datos:** IndexedDB + espejo en `localStorage`, `navigator.storage.persist()`, exportar/importar JSON validado y migraciones de versión.
- **Fechas:** siempre en hora local (rachas y misiones correctas en cualquier zona horaria).
- **Repaso espaciado:** cajas de Leitner (intervalos 0, 1, 2, 4, 8, 16, 32 días).
- **XP y niveles:** `60·(nivel−1)^1.5`; meta diaria de 30 XP para mantener la racha; escudos y modo vacaciones que no la rompen.
- **Pruebas:** `node --test` (más de 100, independientes de la zona horaria) + verificación de que `sw.js` está sincronizado.

## Licencia

Proyecto personal de estudio. Todos los commits son de **Kaleb-Nazar**.
