/**
 * Descarga el catálogo de ejercicios de Free Exercise DB
 * (https://github.com/yuhonas/free-exercise-db, dominio público).
 *
 * Uso:  npm run ejercicios:descargar
 *
 * Qué hace:
 * 1. Descarga el archivo exercises.json con todos los ejercicios.
 * 2. Comprueba que tiene el formato esperado; si no, se detiene sin guardar nada.
 * 3. Lo guarda en datos-externos/free-exercise-db/, junto con un archivo de
 *    información (fecha, origen, huella SHA-256).
 * 4. Muestra solo un resumen con cantidades, no el contenido.
 *
 * Estos datos NO se usan todavía en la app: src/ no los importa.
 */
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGEN = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DESTINO = join(RAIZ, 'datos-externos', 'free-exercise-db');
const TAMANO_MAXIMO = 20 * 1024 * 1024; // 20 MB: el archivo real pesa ~1 MB

/** Campos que debe tener cada ejercicio y su tipo. */
const CAMPOS = {
  id: 'string',
  name: 'string',
  level: 'string',
  category: 'string',
  primaryMuscles: 'array',
  secondaryMuscles: 'array',
  instructions: 'array',
  images: 'array',
};
const NIVELES = new Set(['beginner', 'intermediate', 'expert']);

function tipoDe(valor) {
  if (Array.isArray(valor)) return 'array';
  if (valor === null) return 'null';
  return typeof valor;
}

/** Devuelve la lista de problemas encontrados (vacía si todo está bien). */
function validar(datos) {
  if (!Array.isArray(datos)) return ['El archivo no contiene una lista de ejercicios.'];
  if (datos.length === 0) return ['La lista de ejercicios está vacía.'];

  const problemas = [];
  const ids = new Set();
  datos.forEach((ejercicio, i) => {
    for (const [campo, tipo] of Object.entries(CAMPOS)) {
      if (tipoDe(ejercicio?.[campo]) !== tipo) {
        problemas.push(`Ejercicio ${i}: el campo "${campo}" debería ser ${tipo}.`);
      }
    }
    if (!NIVELES.has(ejercicio?.level)) {
      problemas.push(`Ejercicio ${i}: nivel desconocido "${ejercicio?.level}".`);
    }
    const equipo = tipoDe(ejercicio?.equipment);
    if (equipo !== 'string' && equipo !== 'null') {
      problemas.push(`Ejercicio ${i}: el campo "equipment" debería ser texto o null.`);
    }
    if (ids.has(ejercicio?.id)) problemas.push(`Ejercicio ${i}: id repetido "${ejercicio?.id}".`);
    ids.add(ejercicio?.id);
  });
  return problemas;
}

/** Cuenta cuántos ejercicios hay por cada valor de un campo. */
function contarPor(datos, campo) {
  const cuenta = {};
  for (const ejercicio of datos) {
    const valor = ejercicio[campo] ?? 'sin dato';
    cuenta[valor] = (cuenta[valor] ?? 0) + 1;
  }
  return Object.fromEntries(Object.entries(cuenta).sort((a, b) => b[1] - a[1]));
}

async function main() {
  console.log(`Descargando ${ORIGEN} …`);
  const respuesta = await fetch(ORIGEN);
  if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status} ${respuesta.statusText}.`);

  const texto = await respuesta.text();
  if (texto.length > TAMANO_MAXIMO) throw new Error('El archivo es demasiado grande; se cancela.');

  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('La respuesta no es un JSON válido.');
  }

  const problemas = validar(datos);
  if (problemas.length > 0) {
    console.error(`Formato inesperado (${problemas.length} problemas). Primeros:`);
    problemas.slice(0, 10).forEach((p) => console.error(`  - ${p}`));
    throw new Error('No se guardó nada.');
  }

  await mkdir(DESTINO, { recursive: true });
  await writeFile(join(DESTINO, 'exercises.json'), texto, 'utf8');
  await writeFile(
    join(DESTINO, 'info.json'),
    JSON.stringify(
      {
        origen: ORIGEN,
        licencia: 'Unlicense (dominio público)',
        descargadoEn: new Date().toISOString(),
        sha256: createHash('sha256').update(texto).digest('hex'),
        totalEjercicios: datos.length,
      },
      null,
      2,
    ),
    'utf8',
  );

  const sinEquipo = datos.filter((e) => e.equipment === 'body only');
  console.log(`\nGuardado en datos-externos/free-exercise-db/ (${datos.length} ejercicios).`);
  console.log('\nPor nivel:', contarPor(datos, 'level'));
  console.log('Por equipo:', contarPor(datos, 'equipment'));
  console.log(`\nSolo peso corporal ("body only"): ${sinEquipo.length}`);
  console.log('  por nivel:', contarPor(sinEquipo, 'level'));
}

main().catch((error) => {
  console.error(`\nError: ${error.message}`);
  process.exitCode = 1;
});
