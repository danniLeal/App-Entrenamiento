/**
 * Lógica del modo entrenamiento, separada de la pantalla.
 *
 * Usa el patrón "reductor" (reducer) de React: el estado de la sesión solo
 * cambia mediante ACCIONES ("comenzar", "iniciar temporizador", "terminar serie",
 * "terminar descanso", "cancelar").
 * Así cada cambio es predecible y no se pueden saltar pasos por error.
 *
 * Fases de cada ejercicio:
 *   pendiente → serie 1 → descanso → serie 2 → descanso → … → última serie → completado
 *   ("cancelar" devuelve el ejercicio en curso a pendiente y se pierde su avance)
 *
 * Al completar un ejercicio, si quedan otros pendientes, empieza el DESCANSO
 * ENTRE EJERCICIOS (`descansoEjercicio`). Mientras dura no se puede comenzar
 * otro ejercicio; termina con "terminar_descanso_ejercicio" (Saltar o Comenzar).
 *
 * Si el descanso elegido es 0, se salta: se pasa directamente a lo siguiente.
 *
 * Ejercicios POR TIEMPO (calentamiento 5 min, cardio 10 min): tienen una sola
 * "serie" y su temporizador NO arranca solo. Al pulsar "Iniciar" se guarda la
 * hora de inicio en `desde`; la cuenta atrás se calcula con ella, igual que el
 * descanso.
 */
import type { EjercicioRutina } from '@/types/rutina';

import { descansosDe, totalSeries, type Descansos } from './rutina';

export type EstadoEjercicio =
  | { fase: 'pendiente' }
  /**
   * Haciendo la serie `serie` (empieza en 1). En los ejercicios por tiempo,
   * `desde` = momento en que se pulsó "Iniciar" (milisegundos); sin él, el
   * temporizador aún no ha empezado.
   */
  | { fase: 'serie'; serie: number; desde?: number }
  /** Descansando antes de `serieSiguiente`. `desde` = momento en que empezó (milisegundos). */
  | { fase: 'descanso'; serieSiguiente: number; desde: number }
  | { fase: 'completado' };

export interface EstadoSesion {
  ejercicios: EstadoEjercicio[];
  /** Series totales de cada ejercicio, en el mismo orden. */
  totales: number[];
  /** Descansos de cada ejercicio, en el mismo orden. */
  descansos: Descansos[];
  /** Índice del ejercicio en curso; null si ninguno. Solo puede haber uno a la vez. */
  activo: number | null;
  /**
   * Descanso antes del siguiente ejercicio: `tras` = índice del ejercicio que
   * se acaba de completar, `desde` = momento en que empezó (milisegundos).
   * null si no hay ninguno en marcha.
   */
  descansoEjercicio: { tras: number; desde: number } | null;
}

export type AccionSesion =
  | { tipo: 'comenzar'; indice: number }
  /** Arranca el temporizador de un ejercicio por tiempo. */
  | { tipo: 'iniciar_temporizador'; ahora: number }
  | { tipo: 'terminar_serie'; ahora: number }
  | { tipo: 'terminar_descanso' }
  /** Termina (o salta) el descanso entre ejercicios. */
  | { tipo: 'terminar_descanso_ejercicio' }
  | { tipo: 'cancelar' };

/** Estado inicial: todos los ejercicios pendientes. */
export function crearSesion(ejercicios: readonly EjercicioRutina[]): EstadoSesion {
  return {
    ejercicios: ejercicios.map(() => ({ fase: 'pendiente' })),
    totales: ejercicios.map((e) => totalSeries(e.objetivo)),
    descansos: ejercicios.map(descansosDe),
    activo: null,
    descansoEjercicio: null,
  };
}

/** Copia el estado cambiando solo el ejercicio `indice`. */
function conEjercicio(estado: EstadoSesion, indice: number, nuevo: EstadoEjercicio): EstadoEjercicio[] {
  return estado.ejercicios.map((actual, i) => (i === indice ? nuevo : actual));
}

/** Calcula el estado siguiente. Si la acción no tiene sentido ahora, no cambia nada. */
export function reducirSesion(estado: EstadoSesion, accion: AccionSesion): EstadoSesion {
  switch (accion.tipo) {
    case 'comenzar': {
      // No se puede empezar otro ejercicio mientras hay uno en curso.
      if (estado.activo !== null) return estado;
      // Tampoco durante el descanso entre ejercicios.
      if (estado.descansoEjercicio !== null) return estado;
      if (estado.ejercicios[accion.indice]?.fase !== 'pendiente') return estado;
      return {
        ...estado,
        activo: accion.indice,
        ejercicios: conEjercicio(estado, accion.indice, { fase: 'serie', serie: 1 }),
      };
    }

    case 'iniciar_temporizador': {
      if (estado.activo === null) return estado;
      const actual = estado.ejercicios[estado.activo];
      // Solo durante una serie, y una sola vez: pulsarlo de nuevo no lo reinicia.
      if (actual.fase !== 'serie' || actual.desde !== undefined) return estado;
      return {
        ...estado,
        ejercicios: conEjercicio(estado, estado.activo, { ...actual, desde: accion.ahora }),
      };
    }

    case 'terminar_serie': {
      if (estado.activo === null) return estado;
      const actual = estado.ejercicios[estado.activo];
      if (actual.fase !== 'serie') return estado;

      // Última serie: el ejercicio termina. Si quedan ejercicios, empieza
      // el descanso antes del siguiente; si era el último, no hace falta.
      if (actual.serie >= estado.totales[estado.activo]) {
        const ejercicios = conEjercicio(estado, estado.activo, { fase: 'completado' });
        const hayDescanso =
          estado.descansos[estado.activo].despues > 0 &&
          ejercicios.some((e) => e.fase === 'pendiente');
        return {
          ...estado,
          activo: null,
          ejercicios,
          descansoEjercicio: hayDescanso ? { tras: estado.activo, desde: accion.ahora } : null,
        };
      }
      // Sin descanso entre series: directamente la siguiente.
      if (estado.descansos[estado.activo].series === 0) {
        return {
          ...estado,
          ejercicios: conEjercicio(estado, estado.activo, { fase: 'serie', serie: actual.serie + 1 }),
        };
      }
      return {
        ...estado,
        ejercicios: conEjercicio(estado, estado.activo, {
          fase: 'descanso',
          serieSiguiente: actual.serie + 1,
          desde: accion.ahora,
        }),
      };
    }

    case 'terminar_descanso': {
      if (estado.activo === null) return estado;
      const actual = estado.ejercicios[estado.activo];
      if (actual.fase !== 'descanso') return estado;
      return {
        ...estado,
        ejercicios: conEjercicio(estado, estado.activo, { fase: 'serie', serie: actual.serieSiguiente }),
      };
    }

    case 'terminar_descanso_ejercicio': {
      if (estado.descansoEjercicio === null) return estado;
      return { ...estado, descansoEjercicio: null };
    }

    case 'cancelar': {
      // Cierra el ejercicio en curso: vuelve a pendiente y queda libre para empezar otro.
      if (estado.activo === null) return estado;
      return {
        ...estado,
        activo: null,
        ejercicios: conEjercicio(estado, estado.activo, { fase: 'pendiente' }),
      };
    }
  }
}

/** true cuando todos los ejercicios están completados. */
export function sesionCompletada(estado: EstadoSesion): boolean {
  return estado.ejercicios.length > 0 && estado.ejercicios.every((e) => e.fase === 'completado');
}

/**
 * El ejercicio que toca después de `tras`: el primero pendiente que venga
 * detrás o, si no hay, el primero pendiente desde el principio. null si no queda ninguno.
 */
export function siguientePendiente(estado: EstadoSesion, tras: number): number | null {
  const pendientes = estado.ejercicios
    .map((e, i) => (e.fase === 'pendiente' ? i : -1))
    .filter((i) => i >= 0);
  return pendientes.find((i) => i > tras) ?? pendientes[0] ?? null;
}

/** Cuántos ejercicios se han completado. */
export function ejerciciosCompletados(estado: EstadoSesion): number {
  return estado.ejercicios.filter((e) => e.fase === 'completado').length;
}
