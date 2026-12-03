// Almacenamiento local: IndexedDB como principal y localStorage como copia de seguridad.
// Todo el progreso vive en el teléfono; no hay servidor ni cuentas.

import { migrate, makeBackup, validateBackup } from './state.js';
import { dateKey } from './dates.js';

const DB_NAME = 'java-knowplay';
const STORE = 'kv';
const KEY = 'state';
const LS_KEY = 'java-knowplay:state';

let db = null;
let state = null;
let saveTimer = null;
let persisted = false;
const listeners = new Set();

function openDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) return reject(new Error('Sin IndexedDB'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbGet(key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbSet(key, value) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function lsRead() {
  try {
    const txt = localStorage.getItem(LS_KEY);
    return txt ? JSON.parse(txt) : null;
  } catch {
    return null;
  }
}

function lsWrite(value) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(value));
  } catch {
    /* almacenamiento lleno o bloqueado: IndexedDB sigue siendo la fuente principal */
  }
}

export async function initStore() {
  let fromIdb = null;
  try {
    db = await openDb();
    fromIdb = await idbGet(KEY);
  } catch {
    db = null;
  }
  const fromLs = lsRead();
  // Se queda con la copia más reciente por si una de las dos falló al guardar.
  const raw = [fromIdb, fromLs]
    .filter(Boolean)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
  state = migrate(raw ? JSON.parse(JSON.stringify(raw)) : null, dateKey());
  await requestPersistence();
  window.addEventListener('pagehide', () => flush());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
  return state;
}

async function requestPersistence() {
  try {
    if (navigator.storage?.persist) {
      persisted = (await navigator.storage.persisted?.()) || (await navigator.storage.persist());
    }
  } catch {
    persisted = false;
  }
}

export const isPersisted = () => persisted;
export const getState = () => state;

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Única vía para cambiar el estado: guarda con un pequeño retraso y avisa a la interfaz.
export function mutate(fn) {
  const result = fn(state);
  scheduleSave();
  listeners.forEach((l) => l(state));
  return result;
}

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 400);
}

export async function flush() {
  clearTimeout(saveTimer);
  if (!state) return;
  state.updatedAt = Date.now();
  lsWrite(state);
  if (db) {
    try {
      await idbSet(KEY, JSON.parse(JSON.stringify(state)));
    } catch {
      /* queda la copia de localStorage */
    }
  }
}

// ---------- Respaldo ----------

export function buildBackup() {
  return makeBackup(state);
}

export async function restoreBackup(obj) {
  const res = validateBackup(obj);
  if (!res.ok) return res;
  state = res.state;
  await flush();
  listeners.forEach((l) => l(state));
  return { ok: true };
}

export function markBackedUp() {
  mutate((s) => {
    s.settings.lastBackup = dateKey();
  });
}

export async function resetAll() {
  state = migrate(null, dateKey());
  await flush();
  listeners.forEach((l) => l(state));
}
