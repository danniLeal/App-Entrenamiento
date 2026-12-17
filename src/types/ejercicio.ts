/**
 * Un ejercicio del catálogo (Explorar ejercicios y Crear rutina).
 * Los datos vienen de Free Exercise DB, traducidos, más los de tu rutina del PDF:
 * ver data/catalogo-ejercicios.ts.
 */
import type { GrupoId } from '@/constants/grupos';

export type Nivel = 'principiante' | 'intermedio' | 'avanzado';

/**
 * Qué hace falta para hacerlo: nada (casa), algo que suele haber en un parque
 * (barra, banco, paralelas) o de gimnasio (los de tu rutina del PDF).
 */
export type Equipo =
  | 'ninguno'
  | 'barra'
  | 'banco'
  | 'paralelas'
  | 'mancuernas'
  | 'maquina'
  | 'polea'
  | 'banda';

export type CategoriaEjercicio = 'fuerza' | 'estiramiento' | 'pliometria' | 'cardio';

export interface EjercicioCatalogo {
  id: string;
  /** Nombre en español. */
  nombre: string;
  /** Nombre en inglés (de la fuente, o escrito a mano en los propios), para buscarlo también así. */
  nombreOriginal: string;
  nivel: Nivel;
  categoria: CategoriaEjercicio;
  /** Sección de Peak Ranking a la que pertenece (Brazo, Pierna...). */
  grupo: GrupoId;
  equipo: Equipo;
  /** Dirección de una foto del ejercicio, o null si la fuente no tiene. */
  imagen: string | null;
  /** En qué consiste, en una o dos frases. */
  descripcion: string;
}
