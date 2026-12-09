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
 * Además, aquí están las dos reglas de constancia:
 * - BONIFICACIÓN: XP extra al completar la primera rutina del día, según la racha.
 * - CASTIGO: si te saltaste tu último día de entrenamiento, la rutina de hoy
 *   lleva el doble de repeticiones.
 *
 * Son funciones puras: reciben las fechas y el plan, y devuelven un resultado.
 */
import { BONO_RACHA_MAXIMO, BONO_RACHA_POR_DIA, MULTIPLICADOR_CASTIGO } from '@/constants/xp';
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

/** Racha de 3 días → +30 XP. Nunca pasa de BONO_RACHA_MAXIMO. */
export function bonoRacha(racha: number): number {
  return Math.min(Math.max(racha, 0) * BONO_RACHA_POR_DIA, BONO_RACHA_MAXIMO);
}

/**
 * ¿Hay castigo hoy? Es decir: ¿te saltaste tu último día de entrenamiento?
 *
 * Busca hacia atrás el último día que tenía rutina en el plan (los días de
 * descanso no cuentan) y mira si lo completaste. Así, si te saltas el sábado,
 * el castigo cae el lunes (el domingo es de descanso).
 *
 * Solo cuenta desde tu primera rutina completada: antes de empezar a usar la
 * app no hay nada que castigar.
 */
export function hayCastigo(
  fechasCompletadas: readonly string[],
  rutinas: readonly Rutina[],
  hoy: Date,
): boolean {
  if (fechasCompletadas.length === 0) return false;
  const entrenados = new Set(fechasCompletadas);
  // Las fechas "AAAA-MM-DD" se ordenan bien como texto.
  const primera = [...fechasCompletadas].sort()[0];
  const dia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 12);

  // Una semana basta para encontrar el último día con rutina.
  for (let i = 1; i <= 7; i++) {
    dia.setDate(dia.getDate() - 1);
    if (esDiaDeDescanso(rutinas, dia)) continue;
    const fecha = fechaLocal(dia);
    if (fecha < primera) return false;
    return !entrenados.has(fecha);
  }
  return false;
}

/**
 * La rutina con el castigo aplicado: el doble de repeticiones en los ejercicios
 * por repeticiones ("3×10–12" → "3×20–24"). Las series no cambian, y los
 * ejercicios por tiempo, al máximo o libres se quedan igual.
 */
export function aplicarCastigo(rutina: Rutina): Rutina {
  return {
    ...rutina,
    ejercicios: rutina.ejercicios.map((ejercicio) =>
      ejercicio.objetivo.tipo === 'repeticiones'
        ? {
            ...ejercicio,
            objetivo: {
              ...ejercicio.objetivo,
              repeticiones: {
                min: ejercicio.objetivo.repeticiones.min * MULTIPLICADOR_CASTIGO,
                max: ejercicio.objetivo.repeticiones.max * MULTIPLICADOR_CASTIGO,
              },
            },
          }
        : ejercicio,
    ),
  };
}
