/**
 * Avance semanal en repeticiones de cada ejercicio (pantalla Progreso).
 *
 * Se calcula a partir de los entrenamientos completados, que guardan qué
 * ejercicios se hicieron y con cuántas series y repeticiones:
 * - De cada semana (de lunes a domingo) cuenta tu MEJOR entrenamiento de cada
 *   ejercicio: series × repeticiones. Así, entrenar más días no parece un
 *   avance, y una semana a medias no parece un retroceso.
 * - Se compara con la última semana anterior en la que hiciste ese ejercicio.
 * - Los ejercicios por tiempo (cardio) no tienen repeticiones: no cuentan.
 *
 * No se guarda aparte: al salir siempre de los entrenamientos, no puede
 * contradecirlos.
 */
import type { RutinaCompletada } from '@/types/progreso';

import { fechaLocal } from './rutina';

export interface Marca {
  series: number;
  repeticiones: number;
  /** series × repeticiones. */
  total: number;
}

export interface Avance {
  /** Lunes de la semana: "2026-12-14". */
  semana: string;
  /** Identifica el ejercicio aunque esté en varias rutinas. */
  clave: string;
  nombre: string;
  /** null = primera semana con este ejercicio: aún no hay con qué comparar. */
  antes: Marca | null;
  ahora: Marca;
  /** Repeticiones de más (o de menos) por entrenamiento. 0 si no hay `antes`. */
  cambio: number;
}

/** "2026-12-16" → Date de ese día, según la hora del teléfono. */
export function aFecha(dia: string): Date {
  const [anio, mes, numero] = dia.split('-').map(Number);
  return new Date(anio, mes - 1, numero);
}

/** Lunes de la semana de ese día: "2026-12-16" → "2026-12-14". */
export function inicioSemana(dia: string): string {
  const fecha = aFecha(dia);
  // getDay(): domingo = 0, así que el domingo queda 6 días después de su lunes.
  fecha.setDate(fecha.getDate() - ((fecha.getDay() + 6) % 7));
  return fechaLocal(fecha);
}

/** Domingo de esa semana: "2026-12-14" → "2026-12-20". */
export function finSemana(semana: string): string {
  const fecha = aFecha(semana);
  fecha.setDate(fecha.getDate() + 6);
  return fechaLocal(fecha);
}

export const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** "2026-12-14" → "14 dic – 20 dic" */
export function describirSemana(semana: string): string {
  const lunes = aFecha(semana);
  const domingo = aFecha(finSemana(semana));
  const texto = (f: Date) => `${f.getDate()} ${MESES_CORTOS[f.getMonth()]}`;
  return `${texto(lunes)} – ${texto(domingo)}`;
}

/**
 * ¿Es un avance? Más series o más repeticiones, sin hacer menos en total:
 * de 3×12 a 4×9 sí (mismo total, una serie más); de 3×12 a 4×8, no.
 */
export function subio({ antes, ahora, cambio }: Avance): boolean {
  if (!antes || cambio < 0) return false;
  return ahora.series > antes.series || ahora.repeticiones > antes.repeticiones;
}

/** Todas las semanas de todos los ejercicios, de la más reciente a la más antigua. */
export function calcularAvances(completadas: readonly RutinaCompletada[]): Avance[] {
  // Por ejercicio: su nombre y su mejor marca de cada semana.
  const ejercicios = new Map<string, { nombre: string; semanas: Map<string, Marca> }>();
  for (const { fecha, ejercicios: hechos } of completadas) {
    const semana = inicioSemana(fecha);
    for (const { nombre, ejercicioId, objetivo } of hechos ?? []) {
      if (objetivo.tipo !== 'repeticiones') continue;
      const { series } = objetivo;
      const repeticiones = objetivo.repeticiones.min;
      const marca: Marca = { series, repeticiones, total: series * repeticiones };
      const clave = ejercicioId ?? nombre;
      const datos = ejercicios.get(clave) ?? { nombre, semanas: new Map<string, Marca>() };
      const mejor = datos.semanas.get(semana);
      if (!mejor || marca.total > mejor.total) datos.semanas.set(semana, marca);
      ejercicios.set(clave, datos);
    }
  }

  const avances: Avance[] = [];
  for (const [clave, { nombre, semanas }] of ejercicios) {
    let antes: Marca | null = null;
    // Las fechas "AAAA-MM-DD" se ordenan bien como texto.
    const ordenadas = [...semanas].sort(([a], [b]) => a.localeCompare(b));
    for (const [semana, ahora] of ordenadas) {
      const cambio: number = antes ? ahora.total - antes.total : 0;
      avances.push({ semana, clave, nombre, antes, ahora, cambio });
      antes = ahora;
    }
  }
  return avances.sort(
    (a, b) =>
      b.semana.localeCompare(a.semana) ||
      b.cambio - a.cambio ||
      a.nombre.localeCompare(b.nombre, 'es'),
  );
}
