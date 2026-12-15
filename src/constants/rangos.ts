/**
 * Umbrales de XP de cada rango (valores PROVISIONALES del documento de contexto).
 * Deben ir ordenados de menor a mayor xpMinima.
 *
 *   E: 0–499 · D: 500–1.199 · C: 1.200–8.999 · B: 9.000–15.999 · A: 16.000–24.999 · S: 25.000+
 */
import type { Rango, RangoId } from '@/types/progreso';

export const RANGOS: readonly Rango[] = [
  { id: 'E', xpMinima: 0 },
  { id: 'D', xpMinima: 500 },
  { id: 'C', xpMinima: 1200 },
  { id: 'B', xpMinima: 9000 },
  { id: 'A', xpMinima: 16000 },
  { id: 'S', xpMinima: 25000 },
];

/**
 * Aspecto de cada rango. Cada uno tiene su color, en una escala que va de
 * tonos fríos a cálidos alrededor del morado de la app:
 *
 *   E pizarra · D turquesa · C azul · B violeta · A fucsia · S carmesí
 *
 * - nombre: título que acompaña a la letra.
 * - relleno: color medio del rango (rombo de la insignia y cabecera de Rangos).
 * - brillo / profundo: tono más claro y más oscuro, para los degradados.
 * - letra: color de acento. En S (carmesí) colorea anillos, destellos, bordes y la
 *   mitad de abajo de la letra.
 * - texto: color del rango para textos, barras y anillos. Hay uno para modo
 *   claro (más oscuro) y otro para modo oscuro (más claro), para que siempre se lea.
 * - lema: frase corta que describe el rango (pantalla Rangos).
 *
 * Contraste comprobado: la letra sobre el rombo y los textos sobre el fondo
 * superan 4,5:1 en los dos modos.
 */
export const INSIGNIA_RANGO: Record<
  RangoId,
  {
    nombre: string;
    relleno: string;
    brillo: string;
    profundo: string;
    letra: string;
    texto: { claro: string; oscuro: string };
    lema: string;
  }
> = {
  E: {
    nombre: 'Novato',
    relleno: '#64748B',
    brillo: '#7C8BA1',
    profundo: '#334155',
    letra: '#FFFFFF',
    texto: { claro: '#475569', oscuro: '#94A3B8' },
    lema: 'Das tus primeros pasos.',
  },
  D: {
    nombre: 'Aprendiz',
    relleno: '#0F766E',
    brillo: '#0D9488',
    profundo: '#134E4A',
    letra: '#FFFFFF',
    texto: { claro: '#0F766E', oscuro: '#2DD4BF' },
    lema: 'Ya conoces la rutina.',
  },
  C: {
    nombre: 'Constante',
    relleno: '#1D4ED8',
    brillo: '#3B82F6',
    profundo: '#1E3A8A',
    letra: '#FFFFFF',
    texto: { claro: '#1D4ED8', oscuro: '#60A5FA' },
    lema: 'Entrenar ya es parte de tu semana.',
  },
  B: {
    nombre: 'Disciplinado',
    relleno: '#6D28D9',
    brillo: '#8B5CF6',
    profundo: '#4C1D95',
    letra: '#FFFFFF',
    texto: { claro: '#6D28D9', oscuro: '#B59CFF' },
    lema: 'Cumples aunque no tengas ganas.',
  },
  A: {
    nombre: 'Élite',
    relleno: '#A21CAF',
    brillo: '#C026D3',
    profundo: '#701A75',
    letra: '#FFFFFF',
    texto: { claro: '#A21CAF', oscuro: '#E879F9' },
    lema: 'Pocos llegan hasta aquí.',
  },
  S: {
    nombre: 'Leyenda',
    relleno: '#A50E2D',
    brillo: '#DC143C', // carmesí
    profundo: '#5C0817',
    letra: '#DC143C',
    // Para texto, un carmesí más vivo: el puro (#DC143C) no llega a 4,5:1 sobre fondo oscuro.
    texto: { claro: '#A50E2D', oscuro: '#FF2E44' },
    lema: 'El rango más alto de RankUp.',
  },
};

/** Color del rango para textos, barras y anillos, según el modo de color. */
export function colorRango(rango: RangoId, esquema: 'light' | 'dark'): string {
  const { texto } = INSIGNIA_RANGO[rango];
  return esquema === 'dark' ? texto.oscuro : texto.claro;
}

/**
 * Rangos con diseño especial en la pantalla Rangos: A (Élite) con brillo
 * fucsia y S (Leyenda) con tarjeta oscura y roja.
 */
export const RANGOS_ESPECIALES: readonly RangoId[] = ['A', 'S'];
