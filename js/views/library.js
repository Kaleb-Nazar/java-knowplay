// Biblioteca: glosario buscable y retos para hacer en la computadora.

import { esc, rich } from '../ui.js';
import { ctx, act, state as getS } from '../ctx.js';
import { go } from '../router.js';
import { glossaryEntries, pcChallenges } from '../catalog.js';
import { togglePc } from '../engine.js';
import { notify } from '../feedback.js';

const back = '<div class="row"><button class="iconbtn" data-go="/review" aria-label="Volver">←</button></div>';

export function libraryView(main) {
  main.className = '';
  const all = glossaryEntries(ctx.catalog);
  const norm = (x) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  main.innerHTML = `
    ${back}
    <h1 class="page-title">📚 Glosario</h1>
    <p class="sub">Las palabras clave de las lecciones que ya existen, explicadas fácil.</p>
    <div class="field"><input id="q" type="search" placeholder="Buscar (ej. bytecode, record, stream)" autocomplete="off"></div>
    <div id="list" class="stack"></div>`;

  const drawList = (q = '') => {
    const nq = norm(q.trim());
    const list = all.filter((g) => !nq || norm(g.term).includes(nq) || norm(g.def).includes(nq));
    main.querySelector('#list').innerHTML = list.length
      ? list.map((g) => `<div class="card"><b>${rich(g.term)}</b><br><span class="sub">${rich(g.def)}</span><br><button class="tag" data-lesson="${esc(g.lessonId)}" style="border:0;cursor:pointer;margin-top:6px">${esc(g.lessonTitle)}</button></div>`).join('')
      : '<p class="sub">Sin resultados.</p>';
  };
  drawList();
  main.querySelector('#q').oninput = (e) => drawList(e.target.value);
  main.onclick = (e) => {
    const el = e.target.closest('[data-go],[data-lesson]');
    if (!el) return;
    if (el.dataset.go) go(el.dataset.go);
    else go(`/lesson/${el.dataset.lesson}`);
  };
  return () => (main.onclick = null);
}

export function pcView(main) {
  main.className = '';
  const list = pcChallenges(ctx.catalog);

  const draw = () => {
    const s = getS();
    const done = list.filter((c) => s.pc[c.id]?.done).length;
    main.innerHTML = `
      ${back}
      <h1 class="page-title">💻 Retos para la compu</h1>
      <p class="sub">Esta app enseña la teoría y el razonamiento. Para volverte bueno de verdad hay que programar: estos retos son para tus horas de estudio. Márcalos al terminar (+40 XP la primera vez).</p>
      <div class="card row between"><b>Progreso</b><span class="chip ${done ? 'hot' : ''}">${done}/${list.length}</span></div>
      ${list.length ? list.map((c) => {
        const d = !!s.pc[c.id]?.done;
        return `<div class="card stack ${d ? 'good' : ''}">
          <span class="tag">${esc(c.lessonTitle)}</span>
          <b>${rich(c.title)}</b>
          <ul class="sub" style="margin:0;padding-left:18px">${(c.steps || []).map((x) => `<li>${rich(x)}</li>`).join('')}</ul>
          <button class="btn sm ${d ? '' : 'primary'}" data-pc="${esc(c.id)}">${d ? '✅ Hecho' : 'Marcar como hecho'}</button>
        </div>`;
      }).join('') : '<p class="sub">Aún no hay retos. Aparecerán al completar lecciones.</p>'}`;
  };
  draw();
  main.onclick = (e) => {
    const el = e.target.closest('[data-go],[data-pc]');
    if (!el) return;
    if (el.dataset.go) return go(el.dataset.go);
    const res = act((s, t) => togglePc(s, t, el.dataset.pc));
    notify(res);
    draw();
  };
  return () => (main.onclick = null);
}
