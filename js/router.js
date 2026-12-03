// Router mínimo por hash: #/ruta/:param?consulta=valor

const routes = [];
let cleanup = null;
let current = { path: '', params: {}, query: {} };
let onChange = () => {};

export function route(pattern, handler, opts = {}) {
  const keys = [];
  const re = new RegExp(
    '^' +
      pattern.replace(/:([a-zA-Z]+)/g, (_, k) => {
        keys.push(k);
        return '([^/]+)';
      }) +
      '$'
  );
  routes.push({ re, keys, handler, opts });
}

export const go = (path) => {
  location.hash = '#' + path;
};
export const replace = (path) => location.replace('#' + path);
export const getRoute = () => current;
export const setOnChange = (fn) => (onChange = fn);

function parse() {
  const raw = location.hash.replace(/^#/, '') || '/home';
  const [path, qs = ''] = raw.split('?');
  const query = Object.fromEntries(new URLSearchParams(qs));
  return { path, query };
}

export function render() {
  const { path, query } = parse();
  for (const r of routes) {
    const m = r.re.exec(path);
    if (!m) continue;
    const params = {};
    r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
    if (typeof cleanup === 'function') {
      try {
        cleanup();
      } catch {
        /* nada */
      }
    }
    cleanup = null;
    current = { path, params, query, opts: r.opts };
    onChange(current);
    const main = document.getElementById('main');
    main.scrollTop = 0;
    window.scrollTo(0, 0);
    cleanup = r.handler(main, params, query) || null;
    return;
  }
  replace('/home');
}

export function start() {
  window.addEventListener('hashchange', render);
  render();
}
