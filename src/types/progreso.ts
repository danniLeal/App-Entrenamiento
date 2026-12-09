/**
 * Modelos de la gamificación: XP y rangos.
 * BORRADOR: se revisará cuando diseñemos la base de datos.
 */

export type MotivoXP =
  | 'rutina_completada'
  | 'desafio_completado'
  | 'record_personal'
  | 'objetivo_semanal'
  | 'actividad_adicional';

/**
 * Cada concesión de XP queda registrada como un movimiento.
 * La XP total del usuario es la SUMA de sus movimientos, no un número suelto.
 * La pareja (motivo, referenciaId) debe ser única para no dar dos veces
 * la misma recompensa (por ejemplo, dos veces la XP de la misma sesión).
 */
export interface MovimientoXP {
  id: string;
  usuarioId: string;
  cantidad: number;
  motivo: MotivoXP;
  /** Id de lo que se premia: la sesión, el desafío, el récord... */
  referenciaId: string;
  /** Fecha en formato ISO 8601, en UTC. */
  otorgadoEn: string;
}

export type RangoId = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface Rango {
  id: RangoId;
  /** XP acumulada necesaria para alcanzar este rango. */
  xpMinima: number;
}
