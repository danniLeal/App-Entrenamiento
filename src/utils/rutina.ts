/**
 * Funciones puras para trabajar con rutinas: saber qué día es hoy
 * y convertir los datos de un ejercicio en texto legible.
 */
import type { GrupoId } from '@/constants/grupos';
import type { DiaSemana, Intervalo, Objetivo, Rutina } from '@/types/rutina';

/** Rutina que toca un día concreto, o undefined si ese día es de descanso. */
export function rutinaDelDia(rutinas: readonly Rutina[], dia: DiaSemana): Rutina | undefined {
  return rutinas.find((rutina) => rutina.dia === dia);
}

/** Rutinas de una sección (Brazo, Espalda...): primero las de día fijo, luego las variantes. */
export function rutinasDelGrupo(rutinas: readonly Rutina[], grupo: GrupoId): Rutina[] {
  const delGrupo = rutinas.filter((rutina) => rutina.grupos.includes(grupo));
  return [...delGrupo.filter((r) => r.dia !== null), ...delGrupo.filter((r) => r.dia === null)];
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
