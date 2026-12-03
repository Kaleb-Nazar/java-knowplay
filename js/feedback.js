// Avisos de recompensas: nivel, racha y logros.

import { toast, esc } from './ui.js';
import { getState } from './store.js';

export function notify(res) {
  if (!res) return;
  if (res.leveledUp) toast(`⭐ <b>¡Nivel ${res.level}!</b>`, 'good');
  const st = res.streak;
  if (st?.extended) {
    const n = getState().streak.count;
    toast(`🔥 <b>Racha de ${n} día${n === 1 ? '' : 's'}</b>`, 'good');
  }
  if (st?.freezeUsed) toast('🛡️ Un escudo salvó tu racha', 'good', 3500);
  if (st?.broke) toast(`Tu racha de ${st.broke} días se reinició. ¡A empezar otra!`, 'bad', 3500);
  for (const a of res.unlocked || []) {
    toast(`${a.icon} <b>${esc(a.name)}</b><br><span class="small">${esc(a.desc)}${a.xp ? ` · +${a.xp} XP` : ''}${a.coins ? ` · +${a.coins} 🪙` : ''}</span>`, 'trophy', 4200);
  }
}
