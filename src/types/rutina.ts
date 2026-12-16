/**
 * Modelo de una rutina.
 * Pensado para poder escribir rutinas como la de tu PDF, donde las
 * repeticiones suelen ser un intervalo ("4x10/12" = 4 series de 10 a 12).
 */
import type { GrupoId } from '@/constants/grupos';

export type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' | 'domingo';

/** Un valor que puede ser fijo (min = max) o un intervalo: 10–12 repeticiones... */
export interface Intervalo {
  min: number;
  max: number;
}

/**
 * Qué hay que hacer en un ejercicio. Cada `tipo` tiene sus propios campos:
 * - repeticiones: "4x10/12" → series 4, repeticiones { min: 10, max: 12 }
 * - maximas:      "1 sola serie de máximas repeticiones"
 * - tiempo:       "5 min de calentamiento"
 * - libre:        sin series ni repeticiones definidas (estiramiento, por ejemplo)
 */
export type Objetivo =
  | { tipo: 'repeticiones'; series: number; repeticiones: Intervalo }
  | { tipo: 'maximas'; series: number }
  | { tipo: 'tiempo'; minutos: number }
  | { tipo: 'libre' };

export interface EjercicioRutina {
  nombre: string;
  /** Si viene del catálogo, su id (ver types/ejercicio.ts). */
  ejercicioId?: string;
  objetivo: Objetivo;
  /** Indicaciones extra: variantes, cómo hacerlo más fácil, etc. */
  nota?: string;
  /**
   * Descansos elegidos al crear la rutina, en segundos (0 = sin descanso).
   * Faltan en las rutinas antiguas: se leen siempre con descansosDe() (utils/rutina.ts).
   */
  /** Entre una serie y la siguiente de este ejercicio. */
  descansoSeriesSeg?: number;
  /** Al terminar este ejercicio, antes del siguiente. */
  descansoDespuesSeg?: number;
}

export interface Rutina {
  /** Identificador único, sin espacios: 'lunes', 'variante-femoral'... */
  id: string;
  /** Enfoque de la rutina: "Espalda y bíceps". */
  titulo: string;
  /** Día en que toca. null = rutina alternativa, sin día fijo (variantes). */
  dia: DiaSemana | null;
  /** Secciones en las que aparece: Brazo, Espalda... */
  grupos: GrupoId[];
  ejercicios: EjercicioRutina[];
  /** Advertencia cuando la rutina está incompleta en la fuente original. */
  aviso?: string;
}
