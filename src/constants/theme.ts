/**
 * Tema visual de Peak Ranking: colores (modo claro y oscuro), bordes, fuentes y espaciados.
 * Todos los componentes toman sus colores de aquí, nunca escriben un color "a mano".
 *
 * Los colores se eligieron para que el texto tenga buen contraste en ambos modos
 * (blanco sobre el azul petróleo de los botones: ~12:1).
 *
 * Por ahora la app usa SOLO el modo oscuro (ver context/preferencia-tema.tsx);
 * los colores claros se conservan por si se vuelve a activar.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    /** Texto principal. */
    text: '#17131F',
    /** Texto de apoyo: etiquetas, notas. */
    textSecondary: '#6B6577',
    /** Fondo de las pantallas. */
    background: '#F5F3FA',
    /** Fondo de las tarjetas. */
    backgroundElement: '#FFFFFF',
    /** Fondo de chips, pistas de barras y elementos seleccionables. */
    backgroundSelected: '#ECE8F5',
    /** Borde sutil de las tarjetas. */
    border: '#E6E1F0',
    /** Azul petróleo de Peak Ranking para textos, íconos y barras. */
    accent: '#0B3C49',
    /** Azul petróleo de relleno de botones y chips activos. */
    accentFill: '#0B3C49',
    /** Texto que va encima de accentFill. */
    onAccent: '#FFFFFF',
    /** Azul petróleo muy suave para destacar zonas. */
    accentSoft: '#E3F1F4',
    /** Avisos de castigo o error. */
    peligro: '#B91C1C',
    peligroSuave: '#FEF2F2',
  },
  dark: {
    text: '#F4F2F8',
    textSecondary: '#A19BAD',
    background: '#0E0D12',
    backgroundElement: '#1A1820',
    backgroundSelected: '#2A2733',
    border: '#26232E',
    /** Tono claro del azul petróleo: el #0B3C49 no se leería sobre fondo oscuro (1,5:1). */
    // El más oscuro que sigue a ≥4,5:1 en tarjetas, pastillas y etiquetas.
    accent: '#3FA0B8',
    /** Azul petróleo (#0B3C49). */
    accentFill: '#0B3C49',
    onAccent: '#FFFFFF',
    accentSoft: '#0B2A33',
    peligro: '#F87171',
    peligroSuave: '#2A1416',
  },
} as const;

/** Bordes redondeados, de menor a mayor. */
export const Radius = {
  chip: 999,
  boton: 16,
  tarjeta: 22,
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

/**
 * Fuente de la app: Poppins. Se carga en el layout raíz con todos sus pesos
 * bajo este mismo nombre, así que cada texto elige el grosor con `fontWeight`
 * (400 Regular para el texto normal; 600–900 para títulos y negritas).
 */
export const FUENTE = 'Poppins';

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
