/**
 * Historial del mes (pantalla Historial): los días que entrenaste en el mes
 * en curso, del más reciente al más antiguo. El día 1 empieza vacío.
 *
 * Solo se elige QUÉ MOSTRAR: los entrenamientos de meses anteriores siguen
 * guardados, porque de ellos salen la racha, los días entrenados, los días
 * fallados y la comparación de la primera semana de cada mes.
 */
import { NOMBRE_DIA_CORTO } from '@/constants/dias';
import type { RutinaCompletada } from '@/types/progreso';

import { aFecha, finSemana, MESES_CORTOS } from './avances';
import { diaDeLaSemana } from './rutina';

export interface DiaHistorial {
  /** "2026-12-17" */
  fecha: string;
  /** Normalmente una; más si completaste varias rutinas ese día. */
  entrenamientos: RutinaCompletada[];
}

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

/** "2026-12-17" → "2026-12" */
const mesDe = (fecha: string) => fecha.slice(0, 7);

/** "2026-12-17" → "diciembre de 2026" */
function describirMes(fecha: string): string {
  const dia = aFecha(fecha);
  return `${MESES[dia.getMonth()]} de ${dia.getFullYear()}`;
}

/** "2026-12-17" → "Jue 17 dic" */
export function describirDia(fecha: string): string {
  const dia = aFecha(fecha);
  return `${NOMBRE_DIA_CORTO[diaDeLaSemana(dia)]} ${dia.getDate()} ${MESES_CORTOS[dia.getMonth()]}`;
}

/** Días entrenados en el mes de `hoy`, del más reciente al más antiguo. */
export function historialDelMes(
  completadas: readonly RutinaCompletada[],
  hoy: string,
): DiaHistorial[] {
  const dias = new Map<string, RutinaCompletada[]>();
  for (const completada of completadas) {
    if (mesDe(completada.fecha) !== mesDe(hoy)) continue;
    dias.set(completada.fecha, [...(dias.get(completada.fecha) ?? []), completada]);
  }
  return [...dias]
    .map(([fecha, entrenamientos]) => ({ fecha, entrenamientos }))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

/** "15 días entrenados en diciembre de 2026" */
export function describirDiasDelMes(completadas: readonly RutinaCompletada[], hoy: string): string {
  const total = historialDelMes(completadas, hoy).length;
  return `${total} ${total === 1 ? 'día entrenado' : 'días entrenados'} en ${describirMes(hoy)}`;
}

/**
 * ¿Se muestra esta semana (su lunes) en el historial del mes de `hoy`?
 * Solo si ya terminó. Una semana entre dos meses pertenece al mes de su domingo.
 */
export function esSemanaDelMes(semana: string, hoy: string): boolean {
  const domingo = finSemana(semana);
  return domingo < hoy && mesDe(domingo) === mesDe(hoy);
}
