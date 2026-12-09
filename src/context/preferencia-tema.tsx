/**
 * Modo de color de la app (claro u oscuro), compartido por toda la app.
 *
 * Usa un "contexto" de React: el proveedor (ProveedorTema) envuelve la app
 * en el layout raíz, y cualquier componente puede leer o cambiar el modo
 * con usePreferenciaTema(), sin pasarlo de componente en componente.
 *
 * Al abrir la app se empieza en el mismo modo que tenga el teléfono en ese
 * momento; después solo cambia cuando el usuario lo elige.
 * Por ahora la elección vive en memoria: se guardará cuando añadamos el
 * almacenamiento de datos.
 */
import { createContext, useContext, useState, type ReactNode } from 'react';

import { useColorScheme } from '@/hooks/use-color-scheme';

export type PreferenciaTema = 'claro' | 'oscuro';
export type EsquemaColor = 'light' | 'dark';

interface ValorTema {
  /** Lo que eligió el usuario. */
  preferencia: PreferenciaTema;
  cambiarPreferencia: (nueva: PreferenciaTema) => void;
  /** El mismo valor con los nombres que usan los colores: 'light' | 'dark'. */
  esquema: EsquemaColor;
}

const ContextoTema = createContext<ValorTema | null>(null);

export function ProveedorTema({ children }: { children: ReactNode }) {
  const esquemaTelefono = useColorScheme();
  // La función dentro de useState solo se ejecuta la primera vez.
  const [preferencia, cambiarPreferencia] = useState<PreferenciaTema>(() =>
    esquemaTelefono === 'dark' ? 'oscuro' : 'claro',
  );
  const esquema: EsquemaColor = preferencia === 'oscuro' ? 'dark' : 'light';

  return (
    <ContextoTema.Provider value={{ preferencia, cambiarPreferencia, esquema }}>
      {children}
    </ContextoTema.Provider>
  );
}

export function usePreferenciaTema(): ValorTema {
  const valor = useContext(ContextoTema);
  if (!valor) throw new Error('usePreferenciaTema debe usarse dentro de <ProveedorTema>.');
  return valor;
}
