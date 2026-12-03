// Exportar / importar el progreso como archivo .json.
// En Android se ofrece el menú "Compartir" (Drive, WhatsApp...) y, si no existe, se descarga.

import { buildBackup, markBackedUp, restoreBackup } from './store.js';
import { dateKey, diffDays } from './dates.js';

export function backupFileName(today = dateKey()) {
  return `java-knowplay-respaldo-${today}.json`;
}

export async function exportBackup() {
  const json = JSON.stringify(buildBackup(), null, 2);
  const name = backupFileName();
  const file = new File([json], name, { type: 'application/json' });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Respaldo Java KnowPlay' });
      markBackedUp();
      return { ok: true, via: 'share' };
    } catch (err) {
      if (err?.name === 'AbortError') return { ok: false, cancelled: true };
      // si compartir falla por otra razón, se intenta la descarga normal
    }
  }

  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  markBackedUp();
  return { ok: true, via: 'download' };
}

export async function importBackupFile(file) {
  if (!file) return { ok: false, error: 'No se eligió ningún archivo.' };
  if (file.size > 5 * 1024 * 1024) return { ok: false, error: 'El archivo es demasiado grande para ser un respaldo.' };
  let obj;
  try {
    obj = JSON.parse(await file.text());
  } catch {
    return { ok: false, error: 'No se pudo leer el archivo (no es JSON válido).' };
  }
  return restoreBackup(obj);
}

// ¿Toca recordar el respaldo? (más de N días sin respaldar y con algo de progreso)
export function backupDue(state, today = dateKey()) {
  if (state.xp < 50) return false;
  const last = state.settings.lastBackup;
  if (!last) return true;
  return diffDays(last, today) >= (state.settings.backupNagDays || 7);
}
