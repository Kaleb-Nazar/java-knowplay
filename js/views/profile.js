// Perfil, tienda de recompensas, respaldo y ajustes.

import { esc, toast, confirmModal } from '../ui.js';
import { act, state as getS } from '../ctx.js';
import { go } from '../router.js';
import { mutate, resetAll, isPersisted } from '../store.js';
import { levelInfo, SHOP, buy, equip } from '../gamify.js';
import { exportBackup, importBackupFile } from '../backup.js';
import { canInstall, isStandalone, promptInstall } from '../pwa.js';
import { prettyDate } from '../dates.js';
import { estimatedEnd } from '../plan.js';
import { INTENSITY } from '../engine.js';

const back = (to = '/profile') => `<div class="row"><button class="iconbtn" data-go="${to}" aria-label="Volver">←</button></div>`;

function wire(main) {
  main.onclick = (e) => {
    const el = e.target.closest('[data-go]');
    if (el) go(el.dataset.go);
  };
}

// ---------- Perfil ----------
export function profileView(main) {
  main.className = '';
  const s = getS();
  const lvl = levelInfo(s.xp);
  const link = (to, emoji, title, desc) => `<button class="card module" data-go="${to}" style="width:100%;text-align:left;cursor:pointer">
      <span class="emoji">${emoji}</span><span class="meta"><b>${title}</b><span>${desc}</span></span><span class="muted">›</span></button>`;
  main.innerHTML = `
    <div class="card center stack">
      <div class="avatar" style="width:72px;height:72px;font-size:40px;margin:0 auto;display:grid;place-items:center;background:var(--card2);border:3px solid var(--accent);border-radius:50%">${esc(s.settings.avatar)}</div>
      <h1 class="page-title">${esc(s.settings.name || 'Tu perfil')}</h1>
      <span class="sub">${esc(s.settings.title || lvl.title)} · Nivel ${lvl.level}</span>
      <div class="grid3">
        <div><b>${s.xp}</b><br><span class="sub small">XP</span></div>
        <div><b>${s.coins}</b><br><span class="sub small">bytes 🪙</span></div>
        <div><b>${s.streak.best}</b><br><span class="sub small">mejor racha</span></div>
      </div>
    </div>
    ${link('/shop', '🛍️', 'Tienda', `Gasta tus bytes: escudos, temas y avatares (${s.coins} 🪙)`)}
    ${link('/library', '📚', 'Glosario', 'Palabras clave de todas las lecciones')}
    ${link('/pc', '💻', 'Retos para la compu', 'Prácticas para hacer en tus horas de estudio')}
    ${link('/backup', '💾', 'Respaldo y datos', s.settings.lastBackup ? `Último respaldo: ${prettyDate(s.settings.lastBackup)}` : 'Aún no has hecho respaldo')}
    ${link('/settings', '⚙️', 'Ajustes', 'Plan, vacaciones, intensidad y tema')}
    <p class="sub center small">Java KnowPlay · tu progreso vive solo en este teléfono</p>`;
  wire(main);
}

// ---------- Tienda ----------
export function shopView(main) {
  main.className = '';
  const draw = () => {
    const s = getS();
    const owned = (kind, id) => s.inventory[kind].includes(id);
    const item = (kind, it, current) => `
      <div class="card shop-item">
        <span class="emoji">${esc(it.emoji || (kind === 'avatars' ? it.id : '🏷️'))}</span>
        <div class="info"><b>${esc(it.name)}</b><span>${esc(it.desc || '')}</span></div>
        ${owned(kind, it.id)
          ? `<button class="btn sm ${current === it.id ? '' : 'primary'}" data-act="equip" data-kind="${kind}" data-id="${esc(it.id)}" ${current === it.id ? 'disabled' : ''}>${current === it.id ? 'En uso' : 'Usar'}</button>`
          : `<button class="btn sm primary" data-act="buy" data-kind="${kind}" data-id="${esc(it.id)}" ${s.coins < it.price ? 'disabled' : ''}>${it.price} 🪙</button>`}
      </div>`;
    const f = SHOP.freeze;
    main.innerHTML = `
      ${back()}
      <h1 class="page-title">🛍️ Tienda</h1>
      <div class="card row between"><b>Tus bytes</b><span class="chip hot">${s.coins} 🪙</span></div>
      <p class="sub">Ganas bytes completando lecciones, jefes, misiones y logros.</p>
      <div class="section-title">Protección</div>
      <div class="card shop-item">
        <span class="emoji">${f.emoji}</span>
        <div class="info"><b>${f.name} (${s.streak.freezes}/${f.max})</b><span>${f.desc}</span></div>
        <button class="btn sm primary" data-act="buy" data-kind="freeze" ${s.coins < f.price || s.streak.freezes >= f.max ? 'disabled' : ''}>${f.price} 🪙</button>
      </div>
      <div class="section-title">Temas</div>
      <div class="card shop-item"><span class="emoji">🌙</span><div class="info"><b>Medianoche</b><span>El tema de siempre.</span></div>
        <button class="btn sm ${s.settings.theme === 'midnight' ? '' : 'primary'}" data-act="equip" data-kind="themes" data-id="midnight" ${s.settings.theme === 'midnight' ? 'disabled' : ''}>${s.settings.theme === 'midnight' ? 'En uso' : 'Usar'}</button></div>
      ${SHOP.themes.map((t) => item('themes', t, s.settings.theme)).join('')}
      <div class="section-title">Avatares</div>
      <div class="card shop-item"><span class="emoji">☕</span><div class="info"><b>Taza</b><span>El original.</span></div>
        <button class="btn sm ${s.settings.avatar === '☕' ? '' : 'primary'}" data-act="equip" data-kind="avatars" data-id="☕" ${s.settings.avatar === '☕' ? 'disabled' : ''}>${s.settings.avatar === '☕' ? 'En uso' : 'Usar'}</button></div>
      ${SHOP.avatars.map((a) => item('avatars', a, s.settings.avatar)).join('')}
      <div class="section-title">Títulos</div>
      ${s.settings.title ? `<button class="btn" data-act="equip" data-kind="titles" data-id="">Quitar título</button>` : ''}
      ${SHOP.titles.map((t) => item('titles', t, s.settings.title)).join('')}`;
  };
  draw();
  main.onclick = (e) => {
    const el = e.target.closest('[data-act],[data-go]');
    if (!el) return;
    if (el.dataset.go) return go(el.dataset.go);
    const { act: a, kind, id } = { act: el.dataset.act, kind: el.dataset.kind, id: el.dataset.id };
    if (a === 'buy') {
      const r = act((s) => buy(s, kind, id));
      toast(r.ok ? '¡Comprado! 🎉' : r.error, r.ok ? 'good' : 'bad');
    }
    if (a === 'equip') {
      act((s) => equip(s, kind, id));
      if (kind === 'themes') document.documentElement.dataset.theme = getS().settings.theme;
    }
    draw();
  };
  return () => (main.onclick = null);
}

// ---------- Respaldo ----------
export function backupView(main) {
  main.className = '';
  const draw = () => {
    const s = getS();
    main.innerHTML = `
      ${back()}
      <h1 class="page-title">💾 Respaldo y datos</h1>
      <div class="card stack">
        <p class="sub">Tu progreso se guarda <b>solo en este teléfono</b> (no hay servidor ni cuenta). Si borras los datos de Chrome o desinstalas la app, se pierde. Por eso conviene respaldar cada semana.</p>
        <p class="sub">${s.settings.lastBackup ? `Último respaldo: <b>${esc(prettyDate(s.settings.lastBackup))}</b>.` : 'Aún no has hecho ningún respaldo.'}
        Almacenamiento: <b>${isPersisted() ? 'protegido (persistente)' : 'normal'}</b>.</p>
        <button class="btn primary" data-act="export">📤 Exportar respaldo</button>
        <span class="sub small">Te dejará guardarlo en Drive, enviártelo por WhatsApp o descargarlo.</span>
      </div>
      <div class="card stack">
        <b>Restaurar desde un respaldo</b>
        <span class="sub small">Reemplaza el progreso actual por el del archivo.</span>
        <input type="file" accept="application/json,.json" id="file" class="hidden">
        <button class="btn" data-act="import">📥 Importar respaldo</button>
      </div>
      ${canInstall() && !isStandalone() ? `<div class="card stack"><b>📲 Instalar la app</b><button class="btn primary" data-act="install">Instalar en este teléfono</button></div>` : ''}
      <div class="card stack">
        <b>Zona de riesgo</b>
        <button class="btn danger" data-act="reset">🗑️ Borrar todo mi progreso</button>
      </div>`;
  };
  draw();

  main.onclick = async (e) => {
    const el = e.target.closest('[data-act],[data-go]');
    if (!el) return;
    if (el.dataset.go) return go(el.dataset.go);
    const a = el.dataset.act;
    if (a === 'export') {
      const r = await exportBackup();
      if (r.ok) toast('💾 Respaldo listo', 'good');
      draw();
    }
    if (a === 'import') main.querySelector('#file').click();
    if (a === 'install') {
      await promptInstall();
      draw();
    }
    if (a === 'reset') {
      const ok = await confirmModal({
        title: '¿Borrar todo?',
        text: 'Se perderán XP, racha, logros y repasos de este teléfono. **No se puede deshacer** (a menos que tengas un respaldo).',
        ok: 'Sí, borrar todo',
        danger: true,
      });
      if (ok) {
        await resetAll();
        document.documentElement.dataset.theme = getS().settings.theme;
        toast('Progreso borrado', 'bad');
        go('/home');
      }
    }
  };
  main.onchange = async (e) => {
    if (e.target.id !== 'file') return;
    const file = e.target.files?.[0];
    const ok = await confirmModal({
      title: '¿Restaurar este respaldo?',
      text: 'Tu progreso actual se reemplazará por el del archivo.',
      ok: 'Restaurar',
      danger: true,
    });
    if (!ok) {
      e.target.value = '';
      return;
    }
    const r = await importBackupFile(file);
    if (r.ok) {
      document.documentElement.dataset.theme = getS().settings.theme;
      toast('✅ Progreso restaurado', 'good');
      go('/home');
    } else {
      toast(esc(r.error), 'bad', 4500);
    }
    e.target.value = '';
  };
  return () => {
    main.onclick = null;
    main.onchange = null;
  };
}

// ---------- Ajustes ----------
export function settingsView(main) {
  main.className = '';
  const s = getS();
  const v = s.settings.vacation[0] || { from: '', to: '' };
  main.innerHTML = `
    ${back()}
    <h1 class="page-title">⚙️ Ajustes</h1>
    <div class="card stack">
      <div class="field"><label for="name">Tu nombre</label><input id="name" value="${esc(s.settings.name)}" maxlength="24" autocomplete="off"></div>
      <div class="field"><label for="start">Inicio de tu plan de 13 semanas</label><input id="start" type="date" value="${esc(s.settings.startDate)}"></div>
      <span class="sub small">Fin estimado (sin contar vacaciones): ${esc(prettyDate(estimatedEnd(s.settings)))}</span>
      <div class="grid2">
        <div class="field"><label for="vfrom">Vacaciones desde</label><input id="vfrom" type="date" value="${esc(v.from)}"></div>
        <div class="field"><label for="vto">Hasta</label><input id="vto" type="date" value="${esc(v.to)}"></div>
      </div>
      <span class="sub small">En vacaciones la racha no se rompe y el plan no avanza.</span>
      <div class="field"><label for="goal">Meta diaria (XP para sumar a la racha)</label>
        <select id="goal">${[20, 30, 50, 80].map((n) => `<option value="${n}" ${s.settings.dailyGoal === n ? 'selected' : ''}>${n} XP</option>`).join('')}</select></div>
      <div class="field"><label for="intensity">Intensidad de "Día solo app"</label>
        <select id="intensity">${Object.entries(INTENSITY).map(([k, x]) => `<option value="${k}" ${s.settings.routeIntensity === k ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</select></div>
      <div class="field"><label for="theme">Tema</label>
        <select id="theme">${['midnight', ...s.inventory.themes.filter((t) => t !== 'midnight')].map((t) => `<option value="${t}" ${s.settings.theme === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <button class="btn primary" id="save">Guardar</button>
    </div>`;
  main.querySelector('#save').onclick = () => {
    const val = (id) => main.querySelector(`#${id}`).value;
    mutate((st) => {
      st.settings.name = val('name').trim().slice(0, 24);
      if (/^\d{4}-\d{2}-\d{2}$/.test(val('start'))) st.settings.startDate = val('start');
      if (/^\d{4}-\d{2}-\d{2}$/.test(val('vfrom')) && /^\d{4}-\d{2}-\d{2}$/.test(val('vto')) && val('vfrom') <= val('vto')) {
        st.settings.vacation = [{ from: val('vfrom'), to: val('vto') }];
      } else if (!val('vfrom') && !val('vto')) {
        st.settings.vacation = [];
      }
      st.settings.dailyGoal = Number(val('goal')) || 30;
      st.settings.routeIntensity = val('intensity');
      if (st.inventory.themes.includes(val('theme'))) st.settings.theme = val('theme');
    });
    document.documentElement.dataset.theme = getS().settings.theme;
    toast('Ajustes guardados ✅', 'good');
    go('/profile');
  };
  wire(main);
}
