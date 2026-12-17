/**
 * Modo de color de la app, compartido por toda la app.
 *
 * Por ahora Peak Ranking usa SOLO el modo oscuro: no hay opción para cambiarlo,
 * ni se guarda como ajuste. Los componentes siguen pidiendo el esquema con
 * usePreferenciaTema() (y los colores con useTheme()), así que si algún día
 * se vuelve a ofrecer el modo claro, solo hay que cambiar este archivo.
 *
 * Los colores de cada modo están en constants/theme.ts.
 */
import { createContext, useContext, type ReactNode } from 'react';

import type { PreferenciaTema } from '@/types/ajustes';

export type { PreferenciaTema };
export type EsquemaColor = 'light' | 'dark';

interface ValorTema {
  /** Modo en uso. Siempre 'oscuro' por ahora. */
  preferencia: PreferenciaTema;
  /** El mismo valor con los nombres que usan los colores: 'light' | 'dark'. */
  esquema: EsquemaColor;
}

/** El único modo disponible. */
const TEMA_FIJO: ValorTema = { preferencia: 'oscuro', esquema: 'dark' };

const ContextoTema = createContext<ValorTema | null>(null);

export function ProveedorTema({ children }: { children: ReactNode }) {
  return <ContextoTema.Provider value={TEMA_FIJO}>{children}</ContextoTema.Provider>;
}

export function usePreferenciaTema(): ValorTema {
  const valor = useContext(ContextoTema);
  if (!valor) throw new Error('usePreferenciaTema debe usarse dentro de <ProveedorTema>.');
  return valor;
}
