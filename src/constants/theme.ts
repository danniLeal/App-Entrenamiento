/**
 * Tema visual de RankUp: colores (modo claro y oscuro), bordes, fuentes y espaciados.
 * Todos los componentes toman sus colores de aquí, nunca escriben un color "a mano".
 *
 * Los colores se eligieron para que el texto tenga buen contraste en ambos modos
 * (blanco sobre morado de los botones: ~6:1).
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
    /** Morado de RankUp para textos, íconos y barras. */
    accent: '#6D28D9',
    /** Morado de relleno de botones y chips activos. */
    accentFill: '#6D28D9',
    /** Texto que va encima de accentFill. */
    onAccent: '#FFFFFF',
    /** Morado muy suave para destacar zonas. */
    accentSoft: '#EFE8FC',
  },
  dark: {
    text: '#F4F2F8',
    textSecondary: '#A19BAD',
    background: '#0E0D12',
    backgroundElement: '#1A1820',
    backgroundSelected: '#2A2733',
    border: '#26232E',
    /** Más claro que en modo claro para que se lea bien sobre fondo oscuro. */
    accent: '#B59CFF',
    accentFill: '#7C3AED',
    onAccent: '#FFFFFF',
    accentSoft: '#241C38',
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
