/**
 * Umbrales de XP de cada rango (valores PROVISIONALES del documento de contexto).
 * Deben ir ordenados de menor a mayor xpMinima.
 *
 *   E: 0–499 · D: 500–1.199 · C: 1.200–2.499 · B: 2.500–4.499 · A: 4.500–6.999 · S: 7.000+
 */
import type { Rango, RangoId } from '@/types/progreso';

export const RANGOS: readonly Rango[] = [
  { id: 'E', xpMinima: 0 },
  { id: 'D', xpMinima: 500 },
  { id: 'C', xpMinima: 1200 },
  { id: 'B', xpMinima: 2500 },
  { id: 'A', xpMinima: 4500 },
  { id: 'S', xpMinima: 7000 },
];

/**
 * Aspecto de la insignia de cada rango.
 * - nombre: título que acompaña a la letra.
 * - relleno: color del rombo. Sube de lavanda suave (E) a violeta profundo (A).
 * - acento: color del anillo exterior y de la letra; dorado solo en S.
 *
 * La letra es grande y gruesa, así que basta con un contraste de 3:1 (texto grande, WCAG).
 */
export const INSIGNIA_RANGO: Record<RangoId, { nombre: string; relleno: string; acento: string }> = {
  E: { nombre: 'Novato', relleno: '#8B7BB8', acento: '#FFFFFF' },
  D: { nombre: 'Aprendiz', relleno: '#7C5CD6', acento: '#FFFFFF' },
  C: { nombre: 'Constante', relleno: '#6D3FE0', acento: '#FFFFFF' },
  B: { nombre: 'Disciplinado', relleno: '#5B21B6', acento: '#FFFFFF' },
  A: { nombre: 'Élite', relleno: '#4C1D95', acento: '#FFFFFF' },
  S: { nombre: 'Leyenda', relleno: '#2E1065', acento: '#F5C542' },
};
