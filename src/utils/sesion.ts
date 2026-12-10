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
 * Ejercicios POR TIEMPO (calentamiento 5 min, cardio 10 min): tienen una sola
 * "serie" y su temporizador NO arranca solo. Al pulsar "Iniciar" se guarda la
 * hora de inicio en `desde`; la cuenta atrás se calcula con ella, igual que el
 * descanso.
 */
import type { EjercicioRutina, Objetivo } from '@/types/rutina';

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
  /** Índice del ejercicio en curso; null si ninguno. Solo puede haber uno a la vez. */
  activo: number | null;
}

export type AccionSesion =
  | { tipo: 'comenzar'; indice: number }
  /** Arranca el temporizador de un ejercicio por tiempo. */
  | { tipo: 'iniciar_temporizador'; ahora: number }
  | { tipo: 'terminar_serie'; ahora: number }
  | { tipo: 'terminar_descanso' }
  | { tipo: 'cancelar' };

/** Cuántas series tiene un ejercicio. Los de tiempo o sin series cuentan como 1. */
export function totalSeries(objetivo: Objetivo): number {
  return objetivo.tipo === 'repeticiones' || objetivo.tipo === 'maximas' ? objetivo.series : 1;
}

/** Estado inicial: todos los ejercicios pendientes. */
export function crearSesion(ejercicios: readonly EjercicioRutina[]): EstadoSesion {
  return {
    ejercicios: ejercicios.map(() => ({ fase: 'pendiente' })),
    totales: ejercicios.map((e) => totalSeries(e.objetivo)),
    activo: null,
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

      // Última serie: el ejercicio termina y queda libre el siguiente.
      if (actual.serie >= estado.totales[estado.activo]) {
        return {
          ...estado,
          activo: null,
          ejercicios: conEjercicio(estado, estado.activo, { fase: 'completado' }),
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

/** Cuántos ejercicios se han completado. */
export function ejerciciosCompletados(estado: EstadoSesion): number {
  return estado.ejercicios.filter((e) => e.fase === 'completado').length;
}
