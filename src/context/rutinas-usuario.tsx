/**
 * Rutinas creadas por el usuario (sección "Mi rutina"), compartidas por toda la app
 * (mismo patrón que ProveedorProgreso).
 *
 * Las rutinas propias no tienen día fijo (dia: null): se pueden empezar
 * cualquier día.
 *
 * PLAN SEMANAL PROPIO: cada día de la semana puede tener una rutina propia
 * asignada (una misma rutina puede ir en varios días). Los días sin rutina
 * son de descanso; sin ningún día asignado, el plan está vacío.
 * Las asignaciones se guardan en los ajustes (planSemanal) y `plan` es el
 * plan semanal que resulta (ver planSemanal en utils/rutina.ts).
 * Al eliminar una rutina, sus días quedan de descanso.
 *
 * Se guardan en el almacén de la cuenta (ver context/cuenta.tsx): en el
 * dispositivo sin sesión, o en la nube con la sesión iniciada.
 * - Al abrir la app, o al iniciar o cerrar sesión, se leen (`cargando` = true).
 * - Crear o eliminar una rutina la guarda o la borra al momento.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { ORDEN_DIAS } from '@/constants/dias';
import type { GrupoId } from '@/constants/grupos';
import { useCuenta } from '@/context/cuenta';
import { CATALOGO_EJERCICIOS } from '@/data/catalogo-ejercicios';
import type { Ajustes } from '@/types/ajustes';
import type { DiaSemana, EjercicioRutina, Rutina } from '@/types/rutina';
import { planSemanal, type AsignacionesSemana } from '@/utils/rutina';

export interface NuevaRutina {
  titulo: string;
  ejercicios: EjercicioRutina[];
  /** Días en que toca. Si un día ya tenía otra rutina, pasa a tener esta. */
  dias?: DiaSemana[];
}

interface ValorRutinasUsuario {
  rutinas: Rutina[];
  /** true mientras se leen las rutinas guardadas. */
  cargando: boolean;
  /** true si no se pudieron leer las rutinas o el plan: `plan` puede no ser el tuyo. */
  lecturaFallida: boolean;
  /** Guarda la rutina y la devuelve con su id. */
  crearRutina: (nueva: NuevaRutina) => Rutina;
  /** Guarda los cambios de una rutina: nombre, ejercicios y días. */
  actualizarRutina: (id: string, cambios: NuevaRutina) => void;
  eliminarRutina: (id: string) => void;
  /** Cambia el nombre de una rutina propia (sin espacios sobrantes; vacío no hace nada). */
  renombrarRutina: (id: string, titulo: string) => void;
  /** Busca una rutina propia por su id. */
  buscarRutina: (id: string) => Rutina | undefined;
  /** Qué rutina propia toca cada día (solo las que siguen existiendo). */
  asignaciones: AsignacionesSemana;
  /** Asigna una rutina a un día; null lo deja de descanso. */
  asignarDia: (dia: DiaSemana, rutinaId: string | null) => void;
  /** Días en que toca una rutina propia. */
  diasDe: (rutinaId: string) => DiaSemana[];
  /** Plan semanal que usa Inicio: las rutinas de los días asignados (vacío si no hay). */
  plan: readonly Rutina[];
  /** true si hay al menos un día con rutina asignada. */
  hayPlan: boolean;
  /**
   * Último problema al leer o guardar en tu cuenta (o en el dispositivo), para
   * mostrarlo en pantalla. null si todo fue bien.
   */
  errorGuardado: string | null;
  descartarError: () => void;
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

/**
 * Id de una rutina nueva. Va fuera del componente porque usa la hora
 * actual: solo se llama al guardar, nunca al dibujar la pantalla.
 */
function nuevoIdRutina(): string {
  return `propia-${Date.now()}`;
}

export function ProveedorRutinasUsuario({ children }: { children: ReactNode }) {
  const { almacen, preparando } = useCuenta();
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  // Ajustes guardados: se conservan enteros para no borrar otros al cambiar uno.
  const [ajustes, setAjustes] = useState<Ajustes>({});
  // Id del almacén cuyas rutinas ya están en pantalla.
  const [cargadoDe, setCargadoDe] = useState<string | null>(null);
  const [lecturaFallida, setLecturaFallida] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);

  /** Si falla, lo deja en la consola y avisa en pantalla (sin romper la app). */
  const avisarSiFalla = (promesa: Promise<void>, que: string) => {
    promesa.catch((error: unknown) => {
      console.warn(`No se pudo ${que}`, error);
      setErrorGuardado(`No se pudo ${que}. Revisa tu conexión e inténtalo de nuevo.`);
    });
  };

  // Leer las rutinas guardadas cada vez que cambia el almacén.
  useEffect(() => {
    if (preparando) return;
    let activo = true;
    let fallo = false;
    Promise.all([
      almacen.cargarRutinas().catch((error: unknown) => {
        console.warn('No se pudieron leer las rutinas guardadas', error);
        fallo = true;
        if (activo) setErrorGuardado('No se pudieron leer tus rutinas guardadas.');
        return [];
      }),
      almacen.cargarAjustes().catch((error: unknown): Ajustes => {
        console.warn('No se pudieron leer los ajustes guardados', error);
        fallo = true;
        if (activo) setErrorGuardado('No se pudo leer tu plan semanal guardado.');
        return {};
      }),
    ]).then(([guardadas, ajustesGuardados]) => {
      if (!activo) return;
      setRutinas(guardadas);
      setAjustes(ajustesGuardados);
      setLecturaFallida(fallo);
      setCargadoDe(almacen.id);
    });
    return () => {
      activo = false;
    };
  }, [almacen, preparando]);

  /** Guarda las asignaciones nuevas (sin tocar los demás ajustes). */
  const guardarAsignaciones = (nuevas: AsignacionesSemana) => {
    const nuevos: Ajustes = { ...ajustes };
    if (Object.keys(nuevas).length === 0) delete nuevos.planSemanal;
    else nuevos.planSemanal = nuevas;
    setAjustes(nuevos);
    avisarSiFalla(almacen.guardarAjustes(nuevos), 'guardar tu plan semanal');
  };

  const crearRutina = ({ titulo, ejercicios, dias = [] }: NuevaRutina): Rutina => {
    const rutina: Rutina = {
      id: nuevoIdRutina(),
      titulo: titulo.trim(),
      dia: null,
      grupos: gruposDe(ejercicios),
      ejercicios,
    };
    setRutinas((actuales) => [...actuales, rutina]);
    avisarSiFalla(almacen.guardarRutina(rutina), 'guardar la rutina');
    if (dias.length > 0) {
      const nuevas = { ...asignaciones };
      for (const dia of dias) nuevas[dia] = rutina.id;
      guardarAsignaciones(nuevas);
    }
    return rutina;
  };

  const actualizarRutina = (id: string, { titulo, ejercicios, dias = [] }: NuevaRutina) => {
    const anterior = rutinas.find((r) => r.id === id);
    if (!anterior) return;
    // Un ejercicio retirado del catálogo ya no dice su grupo: se conservan los que había.
    const todosEnCatalogo = ejercicios.every((e) =>
      CATALOGO_EJERCICIOS.some((c) => c.id === e.ejercicioId),
    );
    const grupos = gruposDe(ejercicios);
    const rutina: Rutina = {
      ...anterior,
      titulo: titulo.trim(),
      ejercicios,
      grupos: todosEnCatalogo ? grupos : [...new Set([...anterior.grupos, ...grupos])],
    };
    const poner = (nueva: Rutina) =>
      setRutinas((actuales) => actuales.map((r) => (r.id === id ? nueva : r)));
    poner(rutina);
    avisarSiFalla(
      almacen.actualizarRutina(rutina).catch((error: unknown) => {
        // No se guardó: se vuelve a mostrar como estaba.
        poner(anterior);
        throw error;
      }),
      'guardar los cambios de la rutina',
    );

    // Días: se quitan los que tenía y se ponen los elegidos, si cambiaron.
    const antes = diasDe(id);
    if (antes.length !== dias.length || antes.some((dia) => !dias.includes(dia))) {
      const nuevas: AsignacionesSemana = Object.fromEntries(
        Object.entries(asignaciones).filter(([, rid]) => rid !== id),
      );
      for (const dia of dias) nuevas[dia] = id;
      guardarAsignaciones(nuevas);
    }
  };

  const asignarDia = (dia: DiaSemana, rutinaId: string | null) => {
    const nuevas = { ...asignaciones };
    if (rutinaId === null) delete nuevas[dia];
    else nuevas[dia] = rutinaId;
    guardarAsignaciones(nuevas);
  };

  const diasDe = (rutinaId: string) => ORDEN_DIAS.filter((dia) => asignaciones[dia] === rutinaId);

  const eliminarRutina = (id: string) => {
    setRutinas((actuales) => actuales.filter((r) => r.id !== id));
    avisarSiFalla(almacen.eliminarRutina(id), 'eliminar la rutina');
    // Sus días quedan de descanso.
    if (diasDe(id).length > 0) {
      guardarAsignaciones(
        Object.fromEntries(Object.entries(asignaciones).filter(([, rid]) => rid !== id)),
      );
    }
  };

  const renombrarRutina = (id: string, titulo: string) => {
    const limpio = titulo.trim();
    if (limpio === '') return;
    setRutinas((actuales) => actuales.map((r) => (r.id === id ? { ...r, titulo: limpio } : r)));
    avisarSiFalla(almacen.renombrarRutina(id, limpio), 'cambiar el nombre de la rutina');
  };

  const buscarRutina = (id: string) => rutinas.find((r) => r.id === id);

  // Solo cuentan los días cuya rutina sigue existiendo.
  const asignaciones: AsignacionesSemana = Object.fromEntries(
    Object.entries(ajustes.planSemanal ?? {}).filter(([, id]) => rutinas.some((r) => r.id === id)),
  );
  const plan = planSemanal(rutinas, asignaciones);
  const hayPlan = plan.length > 0;

  const cargando = preparando || cargadoDe !== almacen.id;

  return (
    <ContextoRutinasUsuario.Provider
      value={{
        rutinas,
        cargando,
        lecturaFallida,
        crearRutina,
        actualizarRutina,
        eliminarRutina,
        renombrarRutina,
        buscarRutina,
        asignaciones,
        asignarDia,
        diasDe,
        plan,
        hayPlan,
        errorGuardado,
        descartarError: () => setErrorGuardado(null),
      }}>
      {children}
    </ContextoRutinasUsuario.Provider>
  );
}

export function useRutinasUsuario(): ValorRutinasUsuario {
  const valor = useContext(ContextoRutinasUsuario);
  if (!valor) throw new Error('useRutinasUsuario debe usarse dentro de <ProveedorRutinasUsuario>');
  return valor;
}
