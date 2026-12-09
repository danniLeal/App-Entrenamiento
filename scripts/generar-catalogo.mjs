/**
 * Genera src/data/catalogo-ejercicios.ts a partir de:
 *  - datos-externos/free-exercise-db/exercises.json (descargado con `npm run ejercicios:descargar`)
 *  - datos-externos/traducciones-es.json (nombres en español y equipo de cada ejercicio)
 *
 * Solo entran los ejercicios que aparecen en traducciones-es.json. Así el
 * catálogo de la app nunca muestra un ejercicio sin traducir.
 *
 * Uso: npm run ejercicios:generar
 */
import { readFile, writeFile } from 'node:fs/promises';

const RAIZ = new URL('../', import.meta.url);
const ORIGEN = new URL('datos-externos/free-exercise-db/exercises.json', RAIZ);
const TRADUCCIONES = new URL('datos-externos/traducciones-es.json', RAIZ);
const DESTINO = new URL('src/data/catalogo-ejercicios.ts', RAIZ);
const BASE_IMAGENES = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

const NIVEL = { beginner: 'principiante', intermediate: 'intermedio', expert: 'avanzado' };
const CATEGORIA = {
  strength: 'fuerza',
  stretching: 'estiramiento',
  plyometrics: 'pliometria',
  cardio: 'cardio',
};
const EQUIPOS = new Set(['ninguno', 'barra', 'banco', 'paralelas']);

/** Músculo principal (en inglés) → sección de RankUp. */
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

catalogo.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

const contenido = `/**
 * ARCHIVO GENERADO por scripts/generar-catalogo.mjs. No editar a mano:
 * cambia datos-externos/traducciones-es.json y ejecuta \`npm run ejercicios:generar\`.
 *
 * Ejercicios de peso corporal de Free Exercise DB (dominio público),
 * traducidos al español. Las imágenes se cargan desde GitHub (necesitan internet).
 */
import type { EjercicioCatalogo } from '@/types/ejercicio';

export const CATALOGO_EJERCICIOS: readonly EjercicioCatalogo[] = ${JSON.stringify(catalogo, null, 2)};
`;

await writeFile(DESTINO, contenido, 'utf8');
console.log(`✓ ${catalogo.length} ejercicios escritos en src/data/catalogo-ejercicios.ts`);
