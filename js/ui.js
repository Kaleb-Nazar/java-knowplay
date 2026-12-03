// Utilidades de interfaz: escapado seguro, texto enriquecido, toasts, modales y efectos.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

// Mini-markup para textos de lecciones: `código`, **negritas** y *cursivas*. Escapa todo lo demás.
// La cursiva no se aplica dentro de los fragmentos de código.
export function rich(text) {
  const html = esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  return html
    .split(/(<code>.*?<\/code>)/g)
    .map((part) => (part.startsWith('<code>') ? part : part.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>')))
    .join('');
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Escucha clics en elementos con [data-act="nombre"] dentro de root.
export function actions(root, handlers) {
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || !root.contains(el)) return;
    const fn = handlers[el.dataset.act];
    if (fn) fn(el, e);
  });
}

export function toast(message, type = '', ms = 2600) {
  const root = document.getElementById('toasts');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = message;
  root.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

export function floatXp(text, anchor) {
  const el = document.createElement('div');
  el.className = 'floatxp';
  el.textContent = text;
  const r = anchor?.getBoundingClientRect?.();
  el.style.left = `${r ? r.left + r.width / 2 - 20 : window.innerWidth / 2 - 20}px`;
  el.style.top = `${r ? r.top : window.innerHeight / 2}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

// Muestra una hoja inferior. Devuelve una función para cerrarla.
export function modal(html, onMount) {
  const root = document.getElementById('modal-root');
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => back.remove();
  back.addEventListener('click', (e) => {
    if (e.target === back) close();
  });
  root.appendChild(back);
  onMount?.(back.firstElementChild, close);
  return close;
}

export function confirmModal({ title, text, ok = 'Aceptar', cancel = 'Cancelar', danger = false }) {
  return new Promise((resolve) => {
    modal(
      `<h2>${esc(title)}</h2><p class="sub">${rich(text)}</p>
       <button class="btn ${danger ? 'danger' : 'primary'}" data-r="1">${esc(ok)}</button>
       <button class="btn ghost" data-r="0">${esc(cancel)}</button>`,
      (el, close) => {
        el.addEventListener('click', (e) => {
          const b = e.target.closest('[data-r]');
          if (!b) return;
          close();
          resolve(b.dataset.r === '1');
        });
      }
    );
  });
}

export { shuffle } from './util.js';

export function vibrate(ms = 20) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* no soportado */
  }
}
