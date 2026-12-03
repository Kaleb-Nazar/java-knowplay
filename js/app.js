// Arranque de Java KnowPlay: almacenamiento, catálogo, barra superior, navegación y rutas.

import { initStore, getState, subscribe } from './store.js';
import { registerSW, applyUpdate } from './pwa.js';
import { esc, toast } from './ui.js';
import { ctx, today } from './ctx.js';
import { route, start, setOnChange, getRoute } from './router.js';
import { levelInfo, streakStatus } from './gamify.js';
import { reviewCounts } from './engine.js';
import { loadCatalog } from '../content/index.js';

import { homeView } from './views/home.js';
import { learnView, moduleView } from './views/learn.js';
import { lessonView } from './views/lesson.js';
import { playView } from './views/play.js';
import { dayView } from './views/day.js';
import { reviewView } from './views/review.js';
import { achievementsView } from './views/achievements.js';
import { profileView, shopView, backupView, settingsView } from './views/profile.js';
import { libraryView, pcView } from './views/library.js';

const TABS = [
  { path: '/home', ico: '🏠', label: 'Inicio' },
  { path: '/learn', ico: '📚', label: 'Aprender' },
  { path: '/review', ico: '🔁', label: 'Repasar' },
  { path: '/achievements', ico: '🏆', label: 'Logros' },
  { path: '/profile', ico: '👤', label: 'Perfil' },
];
// Qué pestaña se ilumina según la ruta actual.
const TAB_OF = { '/module': '/learn', '/shop': '/profile', '/backup': '/profile', '/settings': '/profile', '/library': '/review', '/pc': '/review', '/day': '/home' };

function applyTheme() {
  document.documentElement.dataset.theme = getState().settings.theme || 'midnight';
}

function buildShell() {
  document.getElementById('app').innerHTML = `<header id="topbar" class="topbar"></header><main id="main"></main><nav id="nav" class="nav" aria-label="Navegación"></nav>`;
}

function drawTopbar() {
  const s = getState();
  const bar = document.getElementById('topbar');
  if (!bar) return;
  const lvl = levelInfo(s.xp);
  const st = streakStatus(s, today());
  bar.innerHTML = `
    <div class="avatar">${esc(s.settings.avatar)}</div>
    <div class="xpbox">
      <div class="lvl"><span>Nivel <b>${lvl.level}</b> · ${esc(s.settings.title || lvl.title)}</span><span>${lvl.into}/${lvl.need} XP</span></div>
      <div class="progress"><i style="width:${lvl.pct}%"></i></div>
    </div>
    <span class="chip ${st.state === 'done' ? 'hot' : 'dim'}" title="Racha">🔥 ${st.count}</span>
    <span class="chip" title="Bytes">🪙 ${s.coins}</span>`;
}

function drawNav(path) {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const base = '/' + path.split('/')[1];
  const active = TAB_OF[base] || base;
  const due = ctx.catalog ? reviewCounts(ctx.catalog, getState(), today()).due : 0;
  nav.innerHTML = TABS.map(
    (t) => `<a href="#${t.path}" class="${t.path === active ? 'on' : ''}"><span class="ico">${t.ico}</span>${t.label}${t.path === '/review' && due ? `<span class="badge">${due > 99 ? '99+' : due}</span>` : ''}</a>`
  ).join('');
}

// Pantallas de enfoque (lección, juego) esconden barra superior y navegación.
function applyChrome(r) {
  const full = !!r.opts?.full;
  document.getElementById('topbar').classList.toggle('hidden', full);
  document.getElementById('nav').classList.toggle('hidden', full);
  if (!full) drawNav(r.path);
}

function registerRoutes() {
  route('/home', homeView);
  route('/learn', learnView);
  route('/module/:id', moduleView);
  route('/review', reviewView);
  route('/achievements', achievementsView);
  route('/profile', profileView);
  route('/shop', shopView);
  route('/backup', backupView);
  route('/settings', settingsView);
  route('/library', libraryView);
  route('/pc', pcView);
  route('/day', dayView);
  route('/lesson/:id', lessonView, { full: true });
  route('/play/:kind', playView, { full: true });
  route('/play/:kind/:arg', playView, { full: true });
}

function showFatal(err) {
  console.error(err);
  const app = document.getElementById('app');
  app.innerHTML = `<main class="no-nav"><div class="card center stack"><div class="big-emoji">😵</div><h2>Algo salió mal al arrancar</h2>
    <p class="sub">${esc(err?.message || err)}</p>
    <button class="btn primary" onclick="location.reload()">Reintentar</button></div></main>`;
}

async function boot() {
  try {
    await initStore();
    applyTheme();
    ctx.catalog = await loadCatalog();
    buildShell();
    registerRoutes();
    setOnChange((r) => {
      applyChrome(r);
      drawTopbar();
    });
    subscribe(() => {
      drawTopbar();
      const r = getRoute();
      if (!r.opts?.full) drawNav(r.path);
    });
    start();

    registerSW((reg) => {
      ctx.updateReg = reg;
      toast('🆕 Hay contenido nuevo. <button class="btn sm primary" id="do-update" style="pointer-events:auto">Actualizar</button>', 'good', 15000);
      document.getElementById('do-update')?.addEventListener('click', () => applyUpdate(reg));
    });
  } catch (err) {
    showFatal(err);
  }
}

boot();
