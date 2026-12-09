/**
 * Almacén LOCAL: guarda los datos en el dispositivo con AsyncStorage
 * (en el teléfono, un almacén propio de la app; en la web, el localStorage
 * del navegador). Se usa cuando no hay sesión iniciada.
 *
 * Cada lista se guarda entera como texto JSON bajo su clave. La "v1" de las
 * claves permite cambiar el formato en el futuro sin confundir datos viejos.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  esCompletadaValida,
  esMovimientoValido,
  esRutinaValida,
  leerLista,
  limpiarAjustes,
  type Almacen,
} from './almacen';

const CLAVES = {
  rutinas: 'rankup:rutinas-propias:v1',
  movimientos: 'rankup:xp-movimientos:v1',
  completadas: 'rankup:rutinas-completadas:v1',
} as const;

/**
 * Los ajustes van aparte: NO se borran al pasar los datos a una cuenta. Así,
 * al cerrar sesión, la app sigue con el último modo de color usado.
 */
const CLAVE_AJUSTES = 'rankup:ajustes:v1';

// ⚠ TEMPORAL (pruebas): cada vez que se abre o recarga la app, borra la XP y
// las rutinas completadas guardadas en el dispositivo, para volver a empezar
// desde 0 XP y con la rutina de hoy sin completar. No toca "Mi rutina" ni los
// ajustes. Para quitarlo: poner false (o borrar este bloque y su uso).
const REINICIAR_PROGRESO_AL_ABRIR = true;
/** true cuando ya se borró en esta apertura (solo se borra una vez). */
let progresoReiniciado = false;

/**
 * Cola: las escrituras se hacen de una en una. Sin ella, dos cambios muy
 * seguidos podrían leer la misma lista vieja y el segundo borraría el primero.
 */
let cola: Promise<unknown> = Promise.resolve();
function enCola<T>(tarea: () => Promise<T>): Promise<T> {
  const resultado = cola.then(tarea);
  cola = resultado.catch(() => undefined);
  return resultado;
}

async function leer<T>(clave: string, esValido: (v: unknown) => v is T): Promise<T[]> {
  return leerLista(await AsyncStorage.getItem(clave), esValido);
}

/** Añade un elemento a la lista guardada, salvo que ya exista uno con la misma clave. */
function agregar<T>(
  clave: string,
  esValido: (v: unknown) => v is T,
  nuevo: T,
  mismo: (a: T, b: T) => boolean,
): Promise<void> {
  return enCola(async () => {
    const lista = await leer(clave, esValido);
    if (lista.some((e) => mismo(e, nuevo))) return;
    await AsyncStorage.setItem(clave, JSON.stringify([...lista, nuevo]));
  });
}

export const almacenLocal: Almacen = {
  id: 'local',
  usuarioId: 'local',

  cargarRutinas: () => leer(CLAVES.rutinas, esRutinaValida),

  guardarRutina: (rutina) =>
    agregar(CLAVES.rutinas, esRutinaValida, rutina, (a, b) => a.id === b.id),

  eliminarRutina: (id) =>
    enCola(async () => {
      const lista = await leer(CLAVES.rutinas, esRutinaValida);
      await AsyncStorage.setItem(CLAVES.rutinas, JSON.stringify(lista.filter((r) => r.id !== id)));
    }),

  cargarProgreso: async () => {
    if (REINICIAR_PROGRESO_AL_ABRIR && !progresoReiniciado) {
      progresoReiniciado = true;
      await enCola(() => AsyncStorage.multiRemove([CLAVES.movimientos, CLAVES.completadas]));
    }
    return {
      movimientos: await leer(CLAVES.movimientos, esMovimientoValido),
      completadas: await leer(CLAVES.completadas, esCompletadaValida),
    };
  },

  guardarMovimiento: (movimiento) =>
    agregar(CLAVES.movimientos, esMovimientoValido, movimiento, (a, b) => a.id === b.id),

  guardarCompletada: (completada) =>
    agregar(CLAVES.completadas, esCompletadaValida, completada, (a, b) => a.sesionId === b.sesionId),

  cargarAjustes: async () => {
    try {
      return limpiarAjustes(JSON.parse((await AsyncStorage.getItem(CLAVE_AJUSTES)) ?? '{}'));
    } catch {
      return {};
    }
  },

  guardarAjustes: (ajustes) =>
    enCola(() => AsyncStorage.setItem(CLAVE_AJUSTES, JSON.stringify(limpiarAjustes(ajustes)))),
};

/** Borra rutinas y progreso locales (no los ajustes). Se usa después de pasarlos a una cuenta. */
export function vaciarAlmacenLocal(): Promise<void> {
  return enCola(() => AsyncStorage.multiRemove(Object.values(CLAVES)));
}
