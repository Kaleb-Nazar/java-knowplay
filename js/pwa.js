// Instalación como app y actualizaciones del service worker.

let deferredPrompt = null;
let installListeners = [];

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installListeners.forEach((fn) => fn());
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  installListeners.forEach((fn) => fn());
});

export const onInstallChange = (fn) => installListeners.push(fn);
export const canInstall = () => !!deferredPrompt;
export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export async function promptInstall() {
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  installListeners.forEach((fn) => fn());
  return choice.outcome === 'accepted';
}

// onUpdate(reg) se llama cuando hay una versión nueva lista para activarse.
export function registerSW(onUpdate) {
  if (!('serviceWorker' in navigator)) return;
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // La primera instalación también cambia de controlador: ahí no hace falta recargar.
    if (!hadController || reloading) return;
    reloading = true;
    location.reload();
  });

  const start = async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      const notify = () => {
        if (reg.waiting && navigator.serviceWorker.controller) onUpdate?.(reg);
      };
      notify();
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed') notify();
        });
      });
      // Busca versiones nuevas cada vez que vuelves a la app.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    } catch {
      /* sin service worker la app sigue funcionando online */
    }
  };

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
}

export function applyUpdate(reg) {
  reg?.waiting?.postMessage('SKIP_WAITING');
}
