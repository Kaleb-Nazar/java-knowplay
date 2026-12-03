// Componente de ejercicio interactivo (los 8 tipos). Se monta dentro de `root` y llama a
// onAnswered(correct, given) una sola vez. Los botones de acción van en [data-slot="actions"].

import { esc, rich, shuffle, vibrate } from '../ui.js';
import { codeBlock } from '../highlight.js';
import { TYPE_LABELS, TYPE_ICONS, isMultipleChoice, isCorrect } from '../grading.js';

const OK_TITLES = ['¡Correcto!', '¡Eso es!', '¡Muy bien!', '¡Exacto!', '¡Bien hecho!'];
const NO_TITLES = ['Casi…', 'No exactamente', 'Ojo con esto', 'Aún no'];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function header(ex) {
  return `<div class="qtype">${TYPE_ICONS[ex.type]} ${TYPE_LABELS[ex.type]}</div>`;
}

function feedbackHtml(ok, ex, extra = '') {
  const body = ex.type === 'flash' ? '' : rich(ex.explain || '');
  return `<div class="feedback ${ok ? 'ok' : 'no'}"><b class="title">${ok ? pick(OK_TITLES) : pick(NO_TITLES)}</b>${body}${extra}</div>`;
}

export function mountExercise(root, ex, onAnswered) {
  let done = false;
  const prompt = ex.prompt || (ex.type === 'output' ? '¿Qué imprime este código?' : '');

  const frame = (inner) => {
    root.innerHTML = `
      <div class="stack">
        ${header(ex)}
        ${prompt ? `<div class="prompt">${rich(prompt)}</div>` : ''}
        ${inner}
        <div data-slot="feedback"></div>
      </div>
      <div class="sticky-actions" data-slot="actions"></div>`;
  };
  const slot = (name) => root.querySelector(`[data-slot="${name}"]`);

  const finish = (correct, given, extra = '') => {
    if (done) return;
    done = true;
    vibrate(correct ? 15 : [30, 40, 30]);
    slot('feedback').innerHTML = feedbackHtml(correct, ex, extra);
    slot('feedback').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    onAnswered(correct, given);
  };

  const setCheck = (label, onClick, disabled = false) => {
    slot('actions').innerHTML = `<button class="btn primary" data-check ${disabled ? 'disabled' : ''}>${esc(label)}</button>`;
    slot('actions').querySelector('[data-check]').onclick = onClick;
  };

  // ---------- Opción múltiple (quiz / output / fill) ----------
  if (isMultipleChoice(ex.type)) {
    const order = ex.fixed ? ex.options.map((_, i) => i) : shuffle(ex.options.map((_, i) => i));
    frame(`
      ${ex.code ? codeBlock(ex.code) : ''}
      <div class="opts">
        ${order.map((i) => `<button class="opt" data-i="${i}">${rich(ex.options[i])}</button>`).join('')}
      </div>`);
    root.querySelectorAll('.opt').forEach((btn) => {
      btn.onclick = () => {
        if (done) return;
        const given = Number(btn.dataset.i);
        const ok = isCorrect(ex, given);
        root.querySelectorAll('.opt').forEach((b) => {
          b.disabled = true;
          if (Number(b.dataset.i) === ex.answer) b.classList.add('ok');
        });
        if (!ok) btn.classList.add('no');
        finish(ok, given);
      };
    });
    return;
  }

  // ---------- Verdadero o falso ----------
  if (ex.type === 'tf') {
    frame(`
      <div class="opts">
        <button class="opt" data-v="true">✅ Verdadero</button>
        <button class="opt" data-v="false">❌ Falso</button>
      </div>`);
    root.querySelectorAll('.opt').forEach((btn) => {
      btn.onclick = () => {
        if (done) return;
        const given = btn.dataset.v === 'true';
        const ok = isCorrect(ex, given);
        root.querySelectorAll('.opt').forEach((b) => {
          b.disabled = true;
          if ((b.dataset.v === 'true') === ex.answer) b.classList.add('ok');
        });
        if (!ok) btn.classList.add('no');
        finish(ok, given);
      };
    });
    return;
  }

  // ---------- Caza el bug: tocar la línea con el error ----------
  if (ex.type === 'bug') {
    frame(`${codeBlock(ex.code, { numbered: true, pick: true })}<p class="sub">Toca la línea que tiene el problema.</p>`);
    let selected = null;
    const lines = [...root.querySelectorAll('.ln')];
    setCheck('Comprobar', () => {
      if (done || selected == null) return;
      const ok = isCorrect(ex, selected);
      const answers = [].concat(ex.answer);
      lines.forEach((l) => {
        const n = Number(l.dataset.line);
        l.classList.remove('sel');
        if (answers.includes(n)) l.classList.add('ok');
        else if (n === selected) l.classList.add('no');
      });
      root.querySelector('pre').classList.remove('pick');
      finish(ok, selected);
    }, true);
    lines.forEach((l) => {
      l.onclick = () => {
        if (done) return;
        selected = Number(l.dataset.line);
        lines.forEach((x) => x.classList.toggle('sel', x === l));
        const btn = slot('actions').querySelector('[data-check]');
        if (btn) btn.disabled = false;
      };
    });
    return;
  }

  // ---------- Ordenar líneas ----------
  if (ex.type === 'order') {
    let shuffled = shuffle(ex.items.map((_, i) => i));
    if (shuffled.every((v, i) => v === i)) shuffled = shuffled.reverse();
    const picks = [];
    frame(`<div class="order-list">${shuffled
      .map((i) => `<button class="order-item" data-i="${i}"><span class="n">·</span><span>${esc(ex.items[i])}</span></button>`)
      .join('')}</div><p class="sub">Toca las líneas en el orden correcto. Vuelve a tocar una para quitarla.</p>`);
    const items = [...root.querySelectorAll('.order-item')];
    const refresh = () => {
      items.forEach((b) => {
        const i = Number(b.dataset.i);
        const p = picks.indexOf(i);
        b.classList.toggle('picked', p >= 0);
        b.querySelector('.n').textContent = p >= 0 ? String(p + 1) : '·';
      });
      const btn = slot('actions').querySelector('[data-check]');
      if (btn) btn.disabled = picks.length !== ex.items.length;
    };
    setCheck('Comprobar', () => {
      if (done || picks.length !== ex.items.length) return;
      const ok = isCorrect(ex, picks);
      items.forEach((b) => {
        const i = Number(b.dataset.i);
        b.classList.add(picks.indexOf(i) === i ? 'ok' : 'no');
        b.disabled = true;
      });
      const solution = `<ol style="margin:8px 0 0;padding-left:20px;font-family:var(--mono);font-size:13px">${ex.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
      finish(ok, [...picks], ok ? '' : `<div style="margin-top:8px"><b>Orden correcto:</b>${solution}</div>`);
    }, true);
    items.forEach((b) => {
      b.onclick = () => {
        if (done) return;
        const i = Number(b.dataset.i);
        const p = picks.indexOf(i);
        if (p >= 0) picks.splice(p, 1);
        else picks.push(i);
        refresh();
      };
    });
    return;
  }

  // ---------- Unir parejas ----------
  if (ex.type === 'match') {
    const rightOrder = shuffle(ex.pairs.map((_, i) => i));
    frame(`<div class="match-cols">
      <div class="stack">${ex.pairs.map((p, i) => `<button class="match-cell" data-side="l" data-i="${i}">${rich(p[0])}</button>`).join('')}</div>
      <div class="stack">${rightOrder.map((i) => `<button class="match-cell" data-side="r" data-i="${i}">${rich(ex.pairs[i][1])}</button>`).join('')}</div>
    </div><p class="sub">Toca un concepto y luego su pareja.</p>`);
    let left = null;
    let mistakes = 0;
    let matched = 0;
    const cells = [...root.querySelectorAll('.match-cell')];
    const cell = (side, i) => cells.find((c) => c.dataset.side === side && Number(c.dataset.i) === i);
    cells.forEach((c) => {
      c.onclick = () => {
        if (done) return;
        const i = Number(c.dataset.i);
        if (c.dataset.side === 'l') {
          cells.filter((x) => x.dataset.side === 'l').forEach((x) => x.classList.remove('sel'));
          left = i;
          c.classList.add('sel');
          return;
        }
        if (left == null) return;
        if (left === i) {
          cell('l', i).classList.remove('sel');
          cell('l', i).classList.add('done');
          c.classList.add('done');
          left = null;
          matched++;
          if (matched === ex.pairs.length) finish(mistakes === 0, { mistakes }, mistakes ? `<p class="small">Fallaste ${mistakes} intento${mistakes > 1 ? 's' : ''}.</p>` : '');
        } else {
          mistakes++;
          c.classList.add('no');
          setTimeout(() => c.classList.remove('no'), 450);
          vibrate(25);
        }
      };
    });
    return;
  }

  // ---------- Tarjeta de autoevaluación (entrevista) ----------
  if (ex.type === 'flash') {
    frame(`<div class="flash"><div class="flash-inner" data-flip><b>${rich(prompt)}</b><span class="hint">Piensa tu respuesta en voz alta y toca para ver la respuesta</span></div></div>`);
    // el prompt ya está en la tarjeta: quitamos el duplicado de arriba
    root.querySelector('.prompt')?.remove();
    const inner = root.querySelector('[data-flip]');
    inner.onclick = () => {
      if (done || inner.dataset.shown) return;
      inner.dataset.shown = '1';
      inner.innerHTML = `<b style="color:var(--accent)">${rich(prompt)}</b><div class="layer tech" style="text-align:left"><span class="label">Respuesta modelo</span>${rich(ex.answer)}</div>${ex.explain ? `<div class="layer tip" style="text-align:left"><span class="label">Para sonar como profesional</span>${rich(ex.explain)}</div>` : ''}<span class="hint">¿Qué tal te salió?</span>`;
      slot('actions').innerHTML = `
        <button class="btn primary" data-g="know">✅ Lo sabía</button>
        <div class="grid2"><button class="btn" data-g="almost">🤏 Casi</button><button class="btn" data-g="no">❌ No lo sabía</button></div>`;
      slot('actions').querySelectorAll('[data-g]').forEach((b) => {
        b.onclick = () => {
          if (done) return;
          const given = b.dataset.g;
          done = true;
          slot('actions').innerHTML = '';
          onAnswered(isCorrect(ex, given), given);
        };
      });
    };
    return;
  }

  root.innerHTML = '<p class="sub">Tipo de ejercicio no soportado.</p>';
}
