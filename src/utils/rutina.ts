/**
 * Funciones puras para trabajar con rutinas: saber qué día es hoy
 * y convertir los datos de un ejercicio en texto legible.
 */
import type { DiaSemana, Intervalo, Objetivo, Rutina } from '@/types/rutina';

/** Rutina que toca un día concreto, o undefined si ese día es de descanso. */
export function rutinaDelDia(rutinas: readonly Rutina[], dia: DiaSemana): Rutina | undefined {
  return rutinas.find((rutina) => rutina.dia === dia);
}

/** getDay() de JavaScript devuelve 0 para domingo, 1 para lunes, etc. */
const DIAS_POR_INDICE: readonly DiaSemana[] = [
  'domingo',
  'lunes',
  'martes',
  'miercoles',
  'jueves',
  'viernes',
  'sabado',
];

/** Día de la semana de una fecha, según la hora del teléfono. */
export function diaDeLaSemana(fecha: Date): DiaSemana {
  return DIAS_POR_INDICE[fecha.getDay()];
}

/** Fecha según la hora del teléfono, sin la hora: 9 dic 2026 → "2026-12-09". */
export function fechaLocal(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/**
 * ¿Se puede empezar esta rutina en esa fecha? Las rutinas con día fijo solo
 * se entrenan ese día; las variantes (sin día) se pueden hacer cualquier día.
 */
export function puedeIniciarse(rutina: Rutina, fecha: Date): boolean {
  return rutina.dia === null || rutina.dia === diaDeLaSemana(fecha);
}

export interface RutinaProgramada {
  rutina: Rutina;
  fecha: Date;
  /** 1 = mañana, 2 = pasado mañana... */
  diasHasta: number;
}

/**
 * La siguiente rutina con ejercicios DESPUÉS de `desde` (no cuenta el mismo día).
 * Salta los días de descanso y los días sin ejercicios definidos.
 */
export function proximaRutina(
  rutinas: readonly Rutina[],
  desde: Date,
): RutinaProgramada | undefined {
  for (let diasHasta = 1; diasHasta <= 7; diasHasta++) {
    const fecha = new Date(desde);
    fecha.setDate(fecha.getDate() + diasHasta);
    const rutina = rutinaDelDia(rutinas, diaDeLaSemana(fecha));
    if (rutina && rutina.ejercicios.length > 0) return { rutina, fecha, diasHasta };
  }
  return undefined;
}

/** { min: 10, max: 12 } → "10–12"   ·   { min: 10, max: 10 } → "10" */
function formatearIntervalo({ min, max }: Intervalo) {
  return min === max ? `${min}` : `${min}–${max}`;
}

/** 150 → "2:30" */
export function formatearMinutos(segundos: number): string {
  const minutos = Math.floor(segundos / 60);
  const resto = segundos % 60;
  return `${minutos}:${String(resto).padStart(2, '0')}`;
}

/** Texto del objetivo: "4 × 10–12 reps". Devuelve null si no hay nada que mostrar. */
export function describirObjetivo(objetivo: Objetivo): string | null {
  switch (objetivo.tipo) {
    case 'repeticiones':
      return `${objetivo.series} × ${formatearIntervalo(objetivo.repeticiones)} reps`;
    case 'maximas':
      return objetivo.series === 1
        ? '1 serie al máximo de repeticiones'
        : `${objetivo.series} series al máximo de repeticiones`;
    case 'tiempo':
      return `${objetivo.minutos} min`;
    case 'libre':
      return null;
  }
}

/** Versión corta, para etiquetas pequeñas: "3×12–15" · "1×máx" · "5 min". null si no hay nada. */
export function describirObjetivoCorto(objetivo: Objetivo): string | null {
  switch (objetivo.tipo) {
    case 'repeticiones':
      return `${objetivo.series}×${formatearIntervalo(objetivo.repeticiones)}`;
    case 'maximas':
      return `${objetivo.series}×máx`;
    case 'tiempo':
      return `${objetivo.minutos} min`;
    case 'libre':
      return null;
  }
}

/** Qué hacer en UNA serie: "10–12 reps", "máximas repeticiones"... null si no aplica. */
export function describirSerie(objetivo: Objetivo): string | null {
  switch (objetivo.tipo) {
    case 'repeticiones':
      return `${formatearIntervalo(objetivo.repeticiones)} reps`;
    case 'maximas':
      return 'máximas repeticiones';
    case 'tiempo':
      return `${objetivo.minutos} min`;
    case 'libre':
      return null;
  }
}

/** 60 → "1 min" · 90 → "1:30 min" · 45 → "45 s" */
export function describirDuracion(segundos: number): string {
  if (segundos < 60) return `${segundos} s`;
  return segundos % 60 === 0 ? `${segundos / 60} min` : `${formatearMinutos(segundos)} min`;
}
