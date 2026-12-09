/**
 * Cuánta XP da cada logro.
 * PROVISIONAL: el valor definitivo se decidirá al diseñar el sistema de XP.
 */

/** XP por completar todos los ejercicios de una rutina (una sola vez por sesión). */
export const XP_POR_RUTINA = 100;

/** Bonificación por constancia: XP extra por cada día de racha (ver utils/racha.ts). */
export const BONO_RACHA_POR_DIA = 10;

/** Tope de la bonificación por racha (se alcanza con 10 días seguidos). */
export const BONO_RACHA_MAXIMO = 100;

/** Castigo por saltarse un día: las repeticiones de la rutina siguiente se multiplican por esto. */
export const MULTIPLICADOR_CASTIGO = 2;
