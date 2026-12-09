/**
 * Racha: cuántos días seguidos has entrenado.
 *
 * Se cuenta hacia atrás desde hoy, día por día:
 * - Día con al menos una rutina completada → suma 1.
 * - Hoy sin completar todavía → no rompe la racha (aún tienes tiempo).
 * - Día sin rutina que hacer (domingo de descanso, o un día sin ejercicios
 *   en el plan) → no suma ni rompe la racha.
 * - Cualquier otro día sin entrenar → la racha se corta ahí.
 *
 * Es una función pura: recibe las fechas y el plan, y devuelve un número.
 */
import type { Rutina } from '@/types/rutina';

import { diaDeLaSemana, fechaLocal, rutinaDelDia } from './rutina';

/** Límite de seguridad: nunca mira más de un año hacia atrás. */
const MAXIMO_DIAS = 366;

function esDiaDeDescanso(rutinas: readonly Rutina[], fecha: Date): boolean {
  const rutina = rutinaDelDia(rutinas, diaDeLaSemana(fecha));
  return rutina === undefined || rutina.ejercicios.length === 0;
}

/**
 * @param fechasCompletadas fechas "AAAA-MM-DD" en que se completó alguna rutina.
 * @param rutinas el plan semanal, para saber qué días son de descanso.
 * @param hoy fecha actual.
 */
export function calcularRacha(
  fechasCompletadas: readonly string[],
  rutinas: readonly Rutina[],
  hoy: Date,
): number {
  const entrenados = new Set(fechasCompletadas);
  let racha = 0;
  // Mediodía: así sumar o restar días no se confunde con cambios de horario.
  const dia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 12);

  for (let i = 0; i < MAXIMO_DIAS; i++) {
    if (entrenados.has(fechaLocal(dia))) {
      racha++;
    } else if (i > 0 && !esDiaDeDescanso(rutinas, dia)) {
      break;
    }
    dia.setDate(dia.getDate() - 1);
  }
  return racha;
}
