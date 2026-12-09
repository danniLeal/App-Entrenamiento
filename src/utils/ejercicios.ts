/**
 * Búsqueda y filtros del catálogo de ejercicios. Funciones puras:
 * reciben la lista y los filtros, y devuelven la lista filtrada.
 */
import type { GrupoId } from '@/constants/grupos';
import type { EjercicioCatalogo, Nivel } from '@/types/ejercicio';

export interface FiltrosEjercicios {
  texto: string;
  nivel: Nivel | null;
  grupo: GrupoId | null;
}

/** Minúsculas y sin tildes: así "flexion" encuentra "Flexión". */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function filtrarEjercicios(
  catalogo: readonly EjercicioCatalogo[],
  { texto, nivel, grupo }: FiltrosEjercicios,
): EjercicioCatalogo[] {
  const buscado = normalizar(texto);
  return catalogo.filter(
    (e) =>
      (nivel === null || e.nivel === nivel) &&
      (grupo === null || e.grupo === grupo) &&
      // Busca en el nombre en español y también en el original en inglés.
      (buscado === '' ||
        normalizar(e.nombre).includes(buscado) ||
        normalizar(e.nombreOriginal).includes(buscado)),
  );
}
