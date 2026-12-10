/**
 * Textos para mostrar los datos del catálogo de ejercicios.
 * Los filtros de Explorar ejercicios recorren estas listas en este orden.
 */
import type { CategoriaEjercicio, Equipo, Nivel } from '@/types/ejercicio';

export const NIVELES: readonly { id: Nivel; nombre: string }[] = [
  { id: 'principiante', nombre: 'Principiante' },
  { id: 'intermedio', nombre: 'Intermedio' },
  { id: 'avanzado', nombre: 'Avanzado' },
];

export const NOMBRE_EQUIPO: Record<Equipo, string> = {
  ninguno: 'Sin equipo',
  barra: 'Barra',
  banco: 'Banco',
  paralelas: 'Paralelas',
  mancuernas: 'Mancuernas',
  maquina: 'Máquina',
  polea: 'Polea',
  banda: 'Banda elástica',
};

export const NOMBRE_CATEGORIA: Record<CategoriaEjercicio, string> = {
  fuerza: 'Fuerza',
  estiramiento: 'Estiramiento',
  pliometria: 'Saltos',
  cardio: 'Cardio',
};
