/**
 * Un ejercicio del catálogo (Explorar ejercicios y Crear rutina).
 * Los datos vienen de Free Exercise DB, traducidos: ver data/catalogo-ejercicios.ts.
 */
import type { GrupoId } from '@/constants/grupos';

export type Nivel = 'principiante' | 'intermedio' | 'avanzado';

/** Qué hace falta para hacerlo: nada (casa), o algo que suele haber en un parque. */
export type Equipo = 'ninguno' | 'barra' | 'banco' | 'paralelas';

export type CategoriaEjercicio = 'fuerza' | 'estiramiento' | 'pliometria' | 'cardio';

export interface EjercicioCatalogo {
  id: string;
  /** Nombre en español. */
  nombre: string;
  /** Nombre en inglés de la fuente, por si hace falta buscarlo. */
  nombreOriginal: string;
  nivel: Nivel;
  categoria: CategoriaEjercicio;
  /** Sección de RankUp a la que pertenece (Brazo, Pierna...). */
  grupo: GrupoId;
  equipo: Equipo;
  /** Dirección de una foto del ejercicio, o null si la fuente no tiene. */
  imagen: string | null;
}
