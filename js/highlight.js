// Resaltado de sintaxis de Java muy ligero (sin librerías, funciona offline).

const KEYWORDS = new Set(
  (
    'abstract assert boolean break byte case catch char class const continue default do double else enum extends ' +
    'final finally float for goto if implements import instanceof int interface long native new package private ' +
    'protected public return short static strictfp super switch synchronized this throw throws transient try void ' +
    'volatile while var record sealed permits yield true false null'
  ).split(' ')
);

const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(@[A-Za-z_]\w*)|(0[xX][0-9a-fA-F_]+[lL]?|\b\d[\d_]*(?:\.\d+)?[LlFfDd]?\b)|([A-Za-z_$][\w$]*)/g;

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const esc = (s) => s.replace(/[&<>]/g, (c) => ESC[c]);

// Devuelve [{ cls, text }] donde cls es '' para texto normal.
export function tokenize(code) {
  const out = [];
  let last = 0;
  TOKEN.lastIndex = 0;
  let m;
  while ((m = TOKEN.exec(code))) {
    if (m.index > last) out.push({ cls: '', text: code.slice(last, m.index) });
    let cls = '';
    if (m[1]) cls = 'tk-c';
    else if (m[2]) cls = 'tk-s';
    else if (m[3]) cls = 'tk-a';
    else if (m[4]) cls = 'tk-n';
    else if (m[5]) {
      const word = m[5];
      if (KEYWORDS.has(word)) cls = word === 'true' || word === 'false' || word === 'null' ? 'tk-n' : 'tk-k';
      else if (/^[A-Z]/.test(word)) cls = 'tk-t';
      else if (code[TOKEN.lastIndex] === '(') cls = 'tk-m';
    }
    out.push({ cls, text: m[0] });
    last = TOKEN.lastIndex;
  }
  if (last < code.length) out.push({ cls: '', text: code.slice(last) });
  return out;
}

export function highlight(code) {
  return tokenize(code)
    .map((t) => (t.cls ? `<span class="${t.cls}">${esc(t.text)}</span>` : esc(t.text)))
    .join('');
}

// HTML por línea (los comentarios o bloques de texto de varias líneas se cierran y reabren por línea).
export function highlightLines(code) {
  const lines = [''];
  for (const t of tokenize(code)) {
    const parts = t.text.split('\n');
    parts.forEach((part, i) => {
      if (i > 0) lines.push('');
      if (part) lines[lines.length - 1] += t.cls ? `<span class="${t.cls}">${esc(part)}</span>` : esc(part);
    });
  }
  return lines;
}

// Bloque <pre> completo. Con numerar=true muestra números de línea (útil para "encuentra el bug").
export function codeBlock(code, { numbered = false, pick = false } = {}) {
  const clean = String(code).replace(/\n+$/, '');
  if (!numbered && !pick) return `<pre class="code"><code>${highlight(clean)}</code></pre>`;
  const lines = highlightLines(clean);
  const body = lines
    .map(
      (l, i) =>
        `<span class="ln" data-line="${i + 1}"><span class="num">${i + 1}</span>${l || ' '}</span>`
    )
    .join('');
  return `<pre class="code${pick ? ' pick' : ''}"><code>${body}</code></pre>`;
}
