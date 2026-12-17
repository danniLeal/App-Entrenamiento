/**
 * Genera src/data/catalogo-ejercicios.ts a partir de:
 *  - datos-externos/free-exercise-db/exercises.json (descargado con `npm run ejercicios:descargar`)
 *  - datos-externos/traducciones-es.json (nombres en español y equipo de cada ejercicio)
 *  - datos-externos/ejercicios-propios.json (los de tu rutina del PDF, con su nombre exacto)
 *  - datos-externos/descripciones-es.json (descripción corta de cada ejercicio)
 *
 * De Free Exercise DB solo entran los ejercicios que aparecen en
 * traducciones-es.json. Así el catálogo nunca muestra un ejercicio sin traducir.
 * Los propios no vienen de esa base: solo toman prestada la foto de un
 * ejercicio equivalente (campo fotoDe).
 *
 * Falla si dos ejercicios tienen el mismo nombre, para no duplicarlos, o si a
 * alguno le falta la descripción.
 *
 * Uso: npm run ejercicios:generar
 */
import { readFile, writeFile } from 'node:fs/promises';

const RAIZ = new URL('../', import.meta.url);
const ORIGEN = new URL('datos-externos/free-exercise-db/exercises.json', RAIZ);
const TRADUCCIONES = new URL('datos-externos/traducciones-es.json', RAIZ);
const PROPIOS = new URL('datos-externos/ejercicios-propios.json', RAIZ);
const DESCRIPCIONES = new URL('datos-externos/descripciones-es.json', RAIZ);
const DESTINO = new URL('src/data/catalogo-ejercicios.ts', RAIZ);
const BASE_IMAGENES = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

const NIVEL = { beginner: 'principiante', intermediate: 'intermedio', expert: 'avanzado' };
const CATEGORIA = {
  strength: 'fuerza',
  stretching: 'estiramiento',
  plyometrics: 'pliometria',
  cardio: 'cardio',
};
const EQUIPOS = new Set(['ninguno', 'barra', 'banco', 'paralelas', 'mancuernas', 'maquina', 'polea', 'banda']);
const NIVELES = new Set(Object.values(NIVEL));
const CATEGORIAS = new Set(Object.values(CATEGORIA));
const GRUPOS = new Set(['brazo', 'espalda', 'pecho', 'pierna', 'abdomen', 'cardio_core']);

/** Músculo principal (en inglés) → sección de Peak Ranking. */
const GRUPO_POR_MUSCULO = {
  abdominals: 'abdomen',
  quadriceps: 'pierna',
  hamstrings: 'pierna',
  glutes: 'pierna',
  adductors: 'pierna',
  abductors: 'pierna',
  calves: 'pierna',
  triceps: 'brazo',
  biceps: 'brazo',
  forearms: 'brazo',
  shoulders: 'brazo',
  lats: 'espalda',
  'lower back': 'espalda',
  chest: 'pecho',
};

function fallar(mensaje) {
  console.error(`✗ ${mensaje}`);
  process.exit(1);
}

const ejercicios = JSON.parse(await readFile(ORIGEN, 'utf8').catch(() =>
  fallar('Falta exercises.json. Ejecuta primero: npm run ejercicios:descargar'),
));
const { ejercicios: traducciones } = JSON.parse(await readFile(TRADUCCIONES, 'utf8'));
const { ejercicios: propios } = JSON.parse(await readFile(PROPIOS, 'utf8'));

const { descripciones } = JSON.parse(await readFile(DESCRIPCIONES, 'utf8'));

const porId = new Map(ejercicios.map((e) => [e.id, e]));
const catalogo = [];

for (const [id, { nombre, equipo }] of Object.entries(traducciones)) {
  const original = porId.get(id);
  if (!original) fallar(`"${id}" está en traducciones-es.json pero no en la fuente.`);
  if (!EQUIPOS.has(equipo)) fallar(`"${id}": equipo desconocido "${equipo}".`);

  const nivel = NIVEL[original.level];
  const categoria = CATEGORIA[original.category];
  // El cardio va a "Cardio y core"; el resto según su músculo principal.
  const grupo = categoria === 'cardio' ? 'cardio_core' : GRUPO_POR_MUSCULO[original.primaryMuscles[0]];
  if (!nivel || !categoria || !grupo) fallar(`"${id}": nivel, categoría o músculo sin traducir.`);

  catalogo.push({
    id,
    nombre,
    nombreOriginal: original.name,
    nivel,
    categoria,
    grupo,
    equipo,
    imagen: original.images[0] ? BASE_IMAGENES + original.images[0] : null,
  });
}

// Ejercicios propios (de tu rutina): los datos se escriben a mano en el JSON.
for (const propio of propios) {
  const { id, nombre, nombreOriginal, nivel, categoria, grupo, equipo, fotoDe } = propio;
  if (!id?.startsWith('propio-')) fallar(`"${id}": el id de un ejercicio propio empieza por "propio-".`);
  if (!nombre || !nombreOriginal) fallar(`"${id}": falta nombre o nombreOriginal.`);
  if (!NIVELES.has(nivel)) fallar(`"${id}": nivel desconocido "${nivel}".`);
  if (!CATEGORIAS.has(categoria)) fallar(`"${id}": categoría desconocida "${categoria}".`);
  if (!GRUPOS.has(grupo)) fallar(`"${id}": grupo desconocido "${grupo}".`);
  if (!EQUIPOS.has(equipo)) fallar(`"${id}": equipo desconocido "${equipo}".`);

  let imagen = null;
  if (fotoDe !== null) {
    const equivalente = porId.get(fotoDe);
    if (!equivalente) fallar(`"${id}": fotoDe "${fotoDe}" no existe en la fuente.`);
    imagen = equivalente.images[0] ? BASE_IMAGENES + equivalente.images[0] : null;
  }
  catalogo.push({ id, nombre, nombreOriginal, nivel, categoria, grupo, equipo, imagen });
}

// Nada de repetidos: ni el mismo id ni el mismo nombre (sin contar mayúsculas ni tildes).
const clave = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const vistos = new Map();
for (const e of catalogo) {
  for (const k of [`id:${e.id}`, `nombre:${clave(e.nombre)}`]) {
    if (vistos.has(k)) fallar(`Repetido: "${e.id}" y "${vistos.get(k)}" (${k}).`);
    vistos.set(k, e.id);
  }
}

// Cada ejercicio lleva su descripción, y no sobra ninguna (ids mal escritos o retirados).
for (const e of catalogo) {
  const descripcion = descripciones[e.id]?.trim();
  if (!descripcion) fallar(`"${e.id}" (${e.nombre}): falta su descripción en descripciones-es.json.`);
  e.descripcion = descripcion;
}
for (const id of Object.keys(descripciones)) {
  if (!vistos.has(`id:${id}`)) fallar(`"${id}" está en descripciones-es.json pero no en el catálogo.`);
}

catalogo.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

const contenido = `/**
 * ARCHIVO GENERADO por scripts/generar-catalogo.mjs. No editar a mano:
 * cambia los JSON de datos-externos/ y ejecuta \`npm run ejercicios:generar\`.
 *
 * Ejercicios de peso corporal de Free Exercise DB (dominio público),
 * traducidos al español, más los de tu rutina del PDF (id "propio-…",
 * desde datos-externos/ejercicios-propios.json). Las descripciones salen de
 * datos-externos/descripciones-es.json.
 * Las imágenes se cargan desde GitHub (necesitan internet).
 */
import type { EjercicioCatalogo } from '@/types/ejercicio';

export const CATALOGO_EJERCICIOS: readonly EjercicioCatalogo[] = ${JSON.stringify(catalogo, null, 2)};
`;

await writeFile(DESTINO, contenido, 'utf8');
console.log(`✓ ${catalogo.length} ejercicios escritos en src/data/catalogo-ejercicios.ts`);
