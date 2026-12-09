/**
 * Rutinas creadas por el usuario (sección "Mi rutina"), compartidas por toda la app
 * (mismo patrón que ProveedorProgreso).
 *
 * Las rutinas propias no tienen día fijo (dia: null): se pueden empezar
 * cualquier día y no reemplazan a la "Rutina de hoy" de Inicio.
 *
 * Se guardan en el almacén de la cuenta (ver context/cuenta.tsx): en el
 * dispositivo sin sesión, o en la nube con la sesión iniciada.
 * - Al abrir la app, o al iniciar o cerrar sesión, se leen (`cargando` = true).
 * - Crear o eliminar una rutina la guarda o la borra al momento.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import type { GrupoId } from '@/constants/grupos';
import { useCuenta } from '@/context/cuenta';
import { CATALOGO_EJERCICIOS } from '@/data/catalogo-ejercicios';
import { RUTINAS } from '@/data/rutina-basica';
import type { EjercicioRutina, Rutina } from '@/types/rutina';

export interface NuevaRutina {
  titulo: string;
  ejercicios: EjercicioRutina[];
}

interface ValorRutinasUsuario {
  rutinas: Rutina[];
  /** true mientras se leen las rutinas guardadas. */
  cargando: boolean;
  /** Guarda la rutina y la devuelve con su id. */
  crearRutina: (nueva: NuevaRutina) => Rutina;
  eliminarRutina: (id: string) => void;
  /** Busca entre las rutinas del PDF y las propias. */
  buscarRutina: (id: string) => Rutina | undefined;
}

const ContextoRutinasUsuario = createContext<ValorRutinasUsuario | null>(null);

/** Grupos de una rutina: los de sus ejercicios del catálogo, sin repetir. */
function gruposDe(ejercicios: EjercicioRutina[]): GrupoId[] {
  const grupos = new Set<GrupoId>();
  for (const e of ejercicios) {
    const delCatalogo = CATALOGO_EJERCICIOS.find((c) => c.id === e.ejercicioId);
    if (delCatalogo) grupos.add(delCatalogo.grupo);
  }
  return [...grupos];
}

/** Muestra el problema en la consola sin romper la app. */
function avisarSiFalla(promesa: Promise<void>, que: string) {
  promesa.catch((error: unknown) => console.warn(`No se pudo ${que}`, error));
}

export function ProveedorRutinasUsuario({ children }: { children: ReactNode }) {
  const { almacen, preparando } = useCuenta();
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  // Id del almacén cuyas rutinas ya están en pantalla.
  const [cargadoDe, setCargadoDe] = useState<string | null>(null);

  // Leer las rutinas guardadas cada vez que cambia el almacén.
  useEffect(() => {
    if (preparando) return;
    let activo = true;
    almacen
      .cargarRutinas()
      .catch((error: unknown) => {
        console.warn('No se pudieron leer las rutinas guardadas', error);
        return [];
      })
      .then((guardadas) => {
        if (!activo) return;
        setRutinas(guardadas);
        setCargadoDe(almacen.id);
      });
    return () => {
      activo = false;
    };
  }, [almacen, preparando]);

  const crearRutina = ({ titulo, ejercicios }: NuevaRutina): Rutina => {
    const rutina: Rutina = {
      // El prefijo evita que choque con los ids del PDF ('lunes', 'variante-...').
      id: `propia-${Date.now()}`,
      titulo: titulo.trim(),
      dia: null,
      grupos: gruposDe(ejercicios),
      ejercicios,
    };
    setRutinas((actuales) => [...actuales, rutina]);
    avisarSiFalla(almacen.guardarRutina(rutina), 'guardar la rutina');
    return rutina;
  };

  const eliminarRutina = (id: string) => {
    setRutinas((actuales) => actuales.filter((r) => r.id !== id));
    avisarSiFalla(almacen.eliminarRutina(id), 'eliminar la rutina');
  };

  const buscarRutina = (id: string) =>
    RUTINAS.find((r) => r.id === id) ?? rutinas.find((r) => r.id === id);

  const cargando = preparando || cargadoDe !== almacen.id;

  return (
    <ContextoRutinasUsuario.Provider
      value={{ rutinas, cargando, crearRutina, eliminarRutina, buscarRutina }}>
      {children}
    </ContextoRutinasUsuario.Provider>
  );
}

export function useRutinasUsuario(): ValorRutinasUsuario {
  const valor = useContext(ContextoRutinasUsuario);
  if (!valor) throw new Error('useRutinasUsuario debe usarse dentro de <ProveedorRutinasUsuario>');
  return valor;
}
