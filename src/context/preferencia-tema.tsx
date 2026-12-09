/**
 * Modo de color de la app (claro u oscuro), compartido por toda la app.
 *
 * Usa un "contexto" de React: el proveedor (ProveedorTema) envuelve la app
 * en el layout raíz, y cualquier componente puede leer o cambiar el modo
 * con usePreferenciaTema(), sin pasarlo de componente en componente.
 *
 * Se guarda como un AJUSTE (types/ajustes.ts):
 * - Con la sesión iniciada, en la cuenta (Supabase), así se conserva en
 *   cualquier teléfono o navegador. También se copia en el dispositivo para
 *   que, al abrir la app, aparezca ya con tu modo sin esperar a internet.
 * - Sin sesión, solo en el dispositivo.
 * Si nunca se eligió, se usa el modo que tenga el teléfono al abrir la app.
 */
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { useCuenta } from '@/context/cuenta';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { almacenLocal } from '@/services/almacen-local';
import type { PreferenciaTema } from '@/types/ajustes';

export type { PreferenciaTema };
export type EsquemaColor = 'light' | 'dark';

interface ValorTema {
  /** Lo que eligió el usuario. */
  preferencia: PreferenciaTema;
  cambiarPreferencia: (nueva: PreferenciaTema) => void;
  /** El mismo valor con los nombres que usan los colores: 'light' | 'dark'. */
  esquema: EsquemaColor;
}

const ContextoTema = createContext<ValorTema | null>(null);

function avisarSiFalla(promesa: Promise<unknown>) {
  promesa.catch((error: unknown) => console.warn('No se pudo leer o guardar el modo de color', error));
}

export function ProveedorTema({ children }: { children: ReactNode }) {
  const esquemaTelefono = useColorScheme();
  const { almacen, preparando } = useCuenta();
  // La función dentro de useState solo se ejecuta la primera vez.
  const [preferencia, setPreferencia] = useState<PreferenciaTema>(() =>
    esquemaTelefono === 'dark' ? 'oscuro' : 'claro',
  );
  // true cuando ya se aplicó el valor guardado en el almacén en uso
  // (la copia del dispositivo no debe pisarlo si llega después).
  const aplicadoDelAlmacen = useRef(false);

  // 1. Al abrir: la copia guardada en el dispositivo, para no esperar a la nube.
  useEffect(() => {
    avisarSiFalla(
      almacenLocal.cargarAjustes().then(({ tema }) => {
        if (tema && !aplicadoDelAlmacen.current) setPreferencia(tema);
      }),
    );
  }, []);

  // 2. Cuando el almacén está listo (y al iniciar o cerrar sesión): su valor manda.
  useEffect(() => {
    if (preparando) return;
    let activo = true;
    avisarSiFalla(
      almacen.cargarAjustes().then(({ tema }) => {
        if (!activo) return;
        aplicadoDelAlmacen.current = true;
        if (tema) setPreferencia(tema);
      }),
    );
    return () => {
      activo = false;
    };
  }, [almacen, preparando]);

  const cambiarPreferencia = (nueva: PreferenciaTema) => {
    setPreferencia(nueva);
    // Por ahora el tema es el único ajuste; si hay más, guardar el objeto completo.
    avisarSiFalla(almacen.guardarAjustes({ tema: nueva }));
    // Copia en el dispositivo (si el almacén en uso es la nube).
    if (almacen !== almacenLocal) avisarSiFalla(almacenLocal.guardarAjustes({ tema: nueva }));
  };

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
