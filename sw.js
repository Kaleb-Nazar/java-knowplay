// Service worker de Java KnowPlay: deja la app y todo el contenido guardados en el teléfono.
// La lista PRECACHE y VERSION las genera `node tools/build.mjs` (no editar a mano).

const VERSION = 'kp-7478032f09'; // @build:version
const PRECACHE = [
  // @build:precache:start
  './',
  './content/curriculum.js',
  './content/index.js',
  './content/m01.js',
  './content/m01/l01.js',
  './content/m01/l02.js',
  './content/m01/l03.js',
  './content/m01/l04.js',
  './content/m01/l05.js',
  './content/m01/l06.js',
  './content/m01/l07.js',
  './content/m01/l08.js',
  './content/m01/l09.js',
  './content/m02.js',
  './content/m02/l01.js',
  './content/m02/l02.js',
  './content/m02/l03.js',
  './content/m02/l04.js',
  './content/m02/l05.js',
  './content/m02/l06.js',
  './content/m02/l07.js',
  './content/m02/l08.js',
  './css/styles.css',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './index.html',
  './js/app.js',
  './js/backup.js',
  './js/catalog.js',
  './js/ctx.js',
  './js/dates.js',
  './js/engine.js',
  './js/feedback.js',
  './js/gamify.js',
  './js/grading.js',
  './js/highlight.js',
  './js/plan.js',
  './js/pwa.js',
  './js/router.js',
  './js/srs.js',
  './js/state.js',
  './js/store.js',
  './js/ui.js',
  './js/util.js',
  './js/views/achievements.js',
  './js/views/day.js',
  './js/views/exercise.js',
  './js/views/home.js',
  './js/views/learn.js',
  './js/views/lesson.js',
  './js/views/library.js',
  './js/views/play.js',
  './js/views/profile.js',
  './js/views/review.js',
  './js/views/session.js',
  './manifest.webmanifest',
  // @build:precache:end
];

const scopeUrl = (path) => new URL(path, self.registration.scope).toString();

self.addEventListener('install', (event) => {
  // No se llama a skipWaiting() solo: la app avisa al usuario y le deja actualizar
  // cuando quiera, para no cambiar archivos a mitad de una sesión de estudio.
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(PRECACHE.map(scopeUrl)))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith('kp-') && k !== VERSION).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(VERSION);
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch (err) {
        // Sin internet y sin copia: al abrir la app se muestra la pantalla principal.
        if (req.mode === 'navigate') {
          const home = await cache.match(scopeUrl('./index.html'));
          if (home) return home;
        }
        throw err;
      }
    })()
  );
});
