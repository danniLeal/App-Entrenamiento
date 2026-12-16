/**
 * Almacén LOCAL: guarda los datos en el dispositivo con AsyncStorage
 * (en el teléfono, un almacén propio de la app; en la web, el localStorage
 * del navegador). Se usa cuando no hay sesión iniciada.
 *
 * Cada lista se guarda entera como texto JSON bajo su clave. La "v1" de las
 * claves permite cambiar el formato en el futuro sin confundir datos viejos.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import { crearDemo } from '@/data/demo-progreso'; // TEMPORAL
import type { Ajustes } from '@/types/ajustes';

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
 * Los ajustes van aparte: el modo de color se conserva siempre. Así, al
 * cerrar sesión, la app sigue con el último modo de color usado.
 */
const CLAVE_AJUSTES = 'rankup:ajustes:v1';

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

/**
 * SIN CUENTA, TODO ES DE PRUEBA: cada vez que se abre o recarga la app se
 * borra lo guardado en el dispositivo (XP, rutinas completadas, rutinas
 * creadas y el plan semanal). Solo se conserva el modo de color.
 * Con cuenta no aplica: todo vive en la nube y no se borra.
 * Al iniciar sesión también se borra (ver vaciarAlmacenLocal), y nada de esto
 * pasa a la cuenta.
 *
 * Se hace una sola vez por apertura, antes de la primera lectura.
 */
let reinicio: Promise<void> | null = null;

/** TEMPORAL: rutina y progreso de ejemplo, solo al desarrollar (data/demo-progreso.ts). */
async function ponerDemo(): Promise<void> {
  if (!__DEV__) return;
  const { rutinas, completadas, movimientos, planSemanal } = crearDemo(new Date());
  await enCola(async () => {
    const ajustes = limpiarAjustes(JSON.parse((await AsyncStorage.getItem(CLAVE_AJUSTES)) ?? '{}'));
    await AsyncStorage.setItem(CLAVES.rutinas, JSON.stringify(rutinas));
    await AsyncStorage.setItem(CLAVES.completadas, JSON.stringify(completadas));
    await AsyncStorage.setItem(CLAVES.movimientos, JSON.stringify(movimientos));
    await AsyncStorage.setItem(CLAVE_AJUSTES, JSON.stringify({ ...ajustes, planSemanal }));
  });
}

function reiniciarAlAbrir(): Promise<void> {
  reinicio ??= vaciarAlmacenLocal()
    .then(ponerDemo) // TEMPORAL
    .catch((error: unknown) =>
    console.warn('No se pudieron borrar los datos de prueba', error),
  );
  return reinicio;
}

export const almacenLocal: Almacen = {
  id: 'local',
  usuarioId: 'local',

  cargarRutinas: async () => {
    await reiniciarAlAbrir();
    return leer(CLAVES.rutinas, esRutinaValida);
  },

  guardarRutina: (rutina) =>
    agregar(CLAVES.rutinas, esRutinaValida, rutina, (a, b) => a.id === b.id),

  actualizarRutina: (rutina) =>
    enCola(async () => {
      const lista = await leer(CLAVES.rutinas, esRutinaValida);
      await AsyncStorage.setItem(
        CLAVES.rutinas,
        JSON.stringify(lista.map((r) => (r.id === rutina.id ? rutina : r))),
      );
    }),

  eliminarRutina: (id) =>
    enCola(async () => {
      const lista = await leer(CLAVES.rutinas, esRutinaValida);
      await AsyncStorage.setItem(CLAVES.rutinas, JSON.stringify(lista.filter((r) => r.id !== id)));
    }),

  renombrarRutina: (id, titulo) =>
    enCola(async () => {
      const lista = await leer(CLAVES.rutinas, esRutinaValida);
      await AsyncStorage.setItem(
        CLAVES.rutinas,
        JSON.stringify(lista.map((r) => (r.id === id ? { ...r, titulo } : r))),
      );
    }),

  cargarProgreso: async () => {
    await reiniciarAlAbrir();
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
    await reiniciarAlAbrir();
    try {
      return limpiarAjustes(JSON.parse((await AsyncStorage.getItem(CLAVE_AJUSTES)) ?? '{}'));
    } catch {
      return {};
    }
  },

  guardarAjustes: (ajustes) =>
    enCola(() => AsyncStorage.setItem(CLAVE_AJUSTES, JSON.stringify(limpiarAjustes(ajustes)))),
};

/**
 * Borra los datos de prueba del dispositivo: rutinas creadas, XP, rutinas
 * completadas y el plan semanal. Conserva solo el modo de color.
 * Se usa al abrir la app y al iniciar sesión.
 */
export function vaciarAlmacenLocal(): Promise<void> {
  return enCola(async () => {
    await AsyncStorage.multiRemove(Object.values(CLAVES));
    let tema: Ajustes['tema'];
    try {
      tema = limpiarAjustes(JSON.parse((await AsyncStorage.getItem(CLAVE_AJUSTES)) ?? '{}')).tema;
    } catch {
      tema = undefined;
    }
    await AsyncStorage.setItem(CLAVE_AJUSTES, JSON.stringify(limpiarAjustes({ tema })));
  });
}
