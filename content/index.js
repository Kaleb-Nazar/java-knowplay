// Carga el temario y el contenido de los módulos disponibles, y arma el catálogo.
// Para publicar un módulo nuevo: crear content/mXX.js (export default { lessons: [...] })
// y registrarlo en LOADERS.

import CURRICULUM from './curriculum.js';
import { buildCatalog } from '../js/catalog.js';

const LOADERS = {
  m01: () => import('./m01.js'),
  m02: () => import('./m02.js'),
};

export async function loadCatalog() {
  const contents = {};
  await Promise.all(
    Object.entries(LOADERS).map(async ([id, load]) => {
      try {
        contents[id] = (await load()).default;
      } catch (err) {
        console.error(`No se pudo cargar el módulo ${id}`, err);
      }
    })
  );
  return buildCatalog(CURRICULUM, contents);
}

export { CURRICULUM, LOADERS };
