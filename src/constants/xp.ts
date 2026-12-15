/**
 * Cuánta XP da cada logro.
 * PROVISIONAL: el valor definitivo se decidirá al diseñar el sistema de XP.
 */

import type { RangoId } from '@/types/progreso';

/** XP por completar todos los ejercicios de una rutina (una sola vez por sesión). */
export const XP_POR_RUTINA = 100;

/** Bonificación por racha: XP extra FIJA, no crece con los días (ver utils/racha.ts). */
export const BONO_RACHA = 5;

/** Desde este rango (B, Disciplinado) en adelante, la bonificación es la reducida. */
export const RANGO_BONO_REDUCIDO: RangoId = 'B';
export const BONO_RACHA_REDUCIDO = 2;

/** XP que se pierde por cada día con rutina que no se completó. */
export const PENALIZACION_DIA_FALLADO = 10;

/** Día en que empezó esta regla: las faltas anteriores no restan XP. */
export const PENALIZACION_DESDE = '2026-12-15';

/**
 * Movimientos de XP que ya NO cuentan: se ignoran al leer el progreso
 * (ver context/progreso.tsx). Se identifican por su id ("motivo:referencia").
 *
 * Existen porque la app no puede borrar XP de la base de datos (es una regla
 * de seguridad: nadie puede tocar su propio historial), así que lo que hay
 * que deshacer se anula aquí.
 *
 * - 'actividad_adicional:prueba-animacion-rango', '…-rango-2' y '…-rango-3':
 *   500 XP de prueba que se dieron para ver la animación de subida de rango
 *   (Partes 28, 30 y 47).
 */
export const MOVIMIENTOS_ANULADOS: readonly string[] = [
  'actividad_adicional:prueba-animacion-rango',
  'actividad_adicional:prueba-animacion-rango-2',
  'actividad_adicional:prueba-animacion-rango-3',
];

/** Castigo por saltarse un día: las repeticiones de la rutina siguiente se multiplican por esto. */
export const MULTIPLICADOR_CASTIGO = 2;
