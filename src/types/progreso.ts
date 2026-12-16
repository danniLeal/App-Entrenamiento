/**
 * Modelos de la gamificación: XP y rangos.
 * BORRADOR: se revisará cuando diseñemos la base de datos.
 */

import type { EjercicioRutina } from './rutina';

export type MotivoXP =
  | 'rutina_completada'
  | 'desafio_completado'
  | 'record_personal'
  | 'objetivo_semanal'
  | 'actividad_adicional'
  /** El único que RESTA: un día con rutina sin completar. */
  | 'dia_fallado';

/**
 * Cada concesión de XP queda registrada como un movimiento.
 * La XP total del usuario es la SUMA de sus movimientos, no un número suelto.
 * La pareja (motivo, referenciaId) debe ser única para no dar dos veces
 * la misma recompensa (por ejemplo, dos veces la XP de la misma sesión).
 */
export interface MovimientoXP {
  id: string;
  usuarioId: string;
  /** Negativa solo en 'dia_fallado'. */
  cantidad: number;
  motivo: MotivoXP;
  /** Id de lo que se premia: la sesión, el desafío, el récord... (en 'dia_fallado', la fecha). */
  referenciaId: string;
  /** Fecha en formato ISO 8601, en UTC. */
  otorgadoEn: string;
}

/** Registro de una rutina terminada: sirve para saber si la de hoy ya se hizo. */
export interface RutinaCompletada {
  rutinaId: string;
  /** Id de la sesión de entrenamiento (una por cada vez que se abre una rutina). */
  sesionId: string;
  /** Día en que se completó, según la hora del teléfono: "2026-12-09". */
  fecha: string;
  /** Momento exacto, en formato ISO 8601 (UTC). */
  completadaEn: string;
  /**
   * Qué se hizo: copia de los ejercicios de la rutina en ese momento, para
   * medir el avance aunque luego se edite o se elimine (utils/avances.ts).
   * Puede faltar en entrenamientos anteriores a la Parte 58.
   */
  ejercicios?: EjercicioRutina[];
}

export type RangoId = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface Rango {
  id: RangoId;
  /** XP acumulada necesaria para alcanzar este rango. */
  xpMinima: number;
}
