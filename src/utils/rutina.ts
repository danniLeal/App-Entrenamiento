/**
 * Funciones puras para trabajar con rutinas: saber qué día es hoy
 * y convertir los datos de un ejercicio en texto legible.
 */
import { DESCANSO_EJERCICIO_SEG, DESCANSO_SEG } from '@/constants/entrenamiento';
import type { DiaSemana, EjercicioRutina, Intervalo, Objetivo, Rutina } from '@/types/rutina';

/** Rutina que toca un día concreto, o undefined si ese día es de descanso. */
export function rutinaDelDia(rutinas: readonly Rutina[], dia: DiaSemana): Rutina | undefined {
  return rutinas.find((rutina) => rutina.dia === dia);
}

/** Qué rutina propia (su id) toca cada día del plan semanal propio. */
export type AsignacionesSemana = Partial<Record<DiaSemana, string>>;

/**
 * Plan semanal que ve Inicio: cada día asignado lleva su rutina (con ese
 * `dia`); los días sin rutina son de DESCANSO. Sin ningún día asignado (o si
 * las rutinas asignadas ya no existen), el plan está vacío.
 * También lo usan la racha, las faltas y la "próxima rutina".
 */
export function planSemanal(
  propias: readonly Rutina[],
  asignaciones: AsignacionesSemana,
): readonly Rutina[] {
  const asignadas: Rutina[] = [];
  for (const dia of DIAS_POR_INDICE) {
    const rutina = propias.find((r) => r.id === asignaciones[dia]);
    if (rutina) asignadas.push({ ...rutina, dia });
  }
  return asignadas;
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

/**
 * Días en que se puede empezar una rutina: su día fijo (en el plan semanal) o
 * los días que tiene asignados en el plan semanal.
 * Lista vacía = se puede hacer cualquier día (rutina propia sin días).
 */
export function diasPermitidos(rutina: Rutina, diasAsignados: readonly DiaSemana[]): readonly DiaSemana[] {
  return rutina.dia ? [rutina.dia] : diasAsignados;
}

/** ¿Se puede empezar hoy, según sus días permitidos? */
export function puedeEmpezarseEl(dias: readonly DiaSemana[], fecha: Date): boolean {
  return dias.length === 0 || dias.includes(diaDeLaSemana(fecha));
}

/**
 * Cuántos días faltan para el próximo día permitido (1 = mañana), contando
 * desde el día siguiente a `fecha`. undefined si no hay días permitidos.
 */
export function diasHastaPermitido(dias: readonly DiaSemana[], fecha: Date): number | undefined {
  for (let n = 1; n <= 7; n++) {
    const siguiente = new Date(fecha);
    siguiente.setDate(siguiente.getDate() + n);
    if (dias.includes(diaDeLaSemana(siguiente))) return n;
  }
  return undefined;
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

/** Cuántas series tiene un ejercicio. Los de tiempo o sin series cuentan como 1. */
export function totalSeries(objetivo: Objetivo): number {
  return objetivo.tipo === 'repeticiones' || objetivo.tipo === 'maximas' ? objetivo.series : 1;
}

/** Descansos de un ejercicio, en segundos (0 = sin descanso). */
export interface Descansos {
  /** Entre sus series. */
  series: number;
  /** Al terminarlo, antes del siguiente ejercicio. */
  despues: number;
}

/** Los descansos elegidos o, en una rutina antigua que no los tiene, los de antes. */
export function descansosDe(ejercicio: EjercicioRutina): Descansos {
  const valido = (valor: unknown, antiguo: number) =>
    typeof valor === 'number' && Number.isFinite(valor) && valor >= 0 ? valor : antiguo;
  return {
    series: valido(ejercicio.descansoSeriesSeg, DESCANSO_SEG),
    despues: valido(ejercicio.descansoDespuesSeg, DESCANSO_EJERCICIO_SEG),
  };
}

/** [60, 60] → "1 min" · [45, 90] → "45 s a 1:30 min" · [0] → "Sin descanso" */
function describirIntervaloDescanso(segundos: number[]): string {
  const min = Math.min(...segundos);
  const max = Math.max(...segundos);
  if (max === 0) return 'Sin descanso';
  return min === max
    ? describirDuracion(min)
    : `${describirDuracion(min)} a ${describirDuracion(max)}`;
}

/**
 * Resumen de los descansos de una rutina: ["45 s a 1:30 min entre repeticiones",
 * "2 min entre series"]. Solo los que se usan: los de los ejercicios con
 * varias series, y los de al terminar cada ejercicio menos el último.
 * Usa los mismos nombres que Crear rutina: "entre repeticiones" es la pausa tras
 * cada serie, y "entre series", la pausa al terminar el ejercicio.
 */
export function describirDescansos({ ejercicios }: Rutina): string[] {
  const series = ejercicios
    .filter((e) => totalSeries(e.objetivo) > 1)
    .map((e) => descansosDe(e).series);
  const despues = ejercicios.slice(0, -1).map((e) => descansosDe(e).despues);
  const textos: string[] = [];
  if (series.length > 0) textos.push(`${describirIntervaloDescanso(series)} entre repeticiones`);
  if (despues.length > 0) textos.push(`${describirIntervaloDescanso(despues)} entre series`);
  return textos;
}
