/**
 * XP del usuario, compartida por toda la app (mismo patrón que ProveedorTema).
 *
 * La XP total es la SUMA de los movimientos registrados, como define
 * types/progreso.ts. Un mismo logro (motivo + referenciaId) solo se premia
 * una vez, aunque se intente registrar dos veces.
 *
 * También recuerda qué rutinas se completaron y qué día, para que Inicio
 * sepa si la rutina de hoy ya está hecha.
 *
 * Se guarda en el almacén de la cuenta (ver context/cuenta.tsx): en el
 * dispositivo sin sesión, o en la nube con la sesión iniciada. Al abrir la
 * app, o al iniciar o cerrar sesión, se vuelve a leer (`cargando` = true).
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { XP_POR_RUTINA } from '@/constants/xp';
import { useCuenta } from '@/context/cuenta';
import type { MotivoXP, MovimientoXP, RutinaCompletada } from '@/types/progreso';
import { fechaLocal } from '@/utils/rutina';

interface NuevoMovimiento {
  cantidad: number;
  motivo: MotivoXP;
  referenciaId: string;
}

interface ValorProgreso {
  xp: number;
  /** true mientras se leen la XP y las rutinas completadas guardadas. */
  cargando: boolean;
  movimientos: MovimientoXP[];
  /** Suma XP. Si ese logro ya se premió, no hace nada. */
  registrarXP: (nuevo: NuevoMovimiento) => void;
  rutinasCompletadas: RutinaCompletada[];
  /** Marca la rutina como hecha hoy y suma su XP (una sola vez por sesión). */
  completarRutina: (rutinaId: string, sesionId: string) => void;
  /** ¿Se completó esta rutina en ese día? */
  rutinaCompletadaEl: (rutinaId: string, fecha: Date) => boolean;
}

const ContextoProgreso = createContext<ValorProgreso | null>(null);

/** Muestra el problema en la consola sin romper la app (los datos siguen en pantalla). */
function avisarSiFalla(promesa: Promise<void>, que: string) {
  promesa.catch((error: unknown) => console.warn(`No se pudo guardar ${que}`, error));
}

export function ProveedorProgreso({ children }: { children: ReactNode }) {
  const { almacen, preparando } = useCuenta();
  const [movimientos, cambiarMovimientos] = useState<MovimientoXP[]>([]);
  const [rutinasCompletadas, cambiarRutinasCompletadas] = useState<RutinaCompletada[]>([]);
  // Id del almacén cuyos datos ya están en pantalla.
  const [cargadoDe, setCargadoDe] = useState<string | null>(null);

  // Leer los datos guardados cada vez que cambia el almacén.
  useEffect(() => {
    if (preparando) return;
    let activo = true;
    almacen
      .cargarProgreso()
      .catch((error: unknown) => {
        console.warn('No se pudo leer el progreso guardado', error);
        return { movimientos: [], completadas: [] };
      })
      .then(({ movimientos: guardados, completadas }) => {
        if (!activo) return;
        cambiarMovimientos(guardados);
        cambiarRutinasCompletadas(completadas);
        setCargadoDe(almacen.id);
      });
    return () => {
      activo = false;
    };
  }, [almacen, preparando]);

  const registrarXP = ({ cantidad, motivo, referenciaId }: NuevoMovimiento) => {
    if (movimientos.some((m) => m.motivo === motivo && m.referenciaId === referenciaId)) return;
    const movimiento: MovimientoXP = {
      id: `${motivo}:${referenciaId}`,
      usuarioId: almacen.usuarioId,
      cantidad,
      motivo,
      referenciaId,
      otorgadoEn: new Date().toISOString(),
    };
    cambiarMovimientos((anteriores) =>
      anteriores.some((m) => m.id === movimiento.id) ? anteriores : [...anteriores, movimiento],
    );
    avisarSiFalla(almacen.guardarMovimiento(movimiento), 'la XP');
  };

  const completarRutina = (rutinaId: string, sesionId: string) => {
    if (rutinasCompletadas.some((r) => r.sesionId === sesionId)) return;
    const ahora = new Date();
    const completada: RutinaCompletada = {
      rutinaId,
      sesionId,
      fecha: fechaLocal(ahora),
      completadaEn: ahora.toISOString(),
    };
    cambiarRutinasCompletadas((anteriores) =>
      anteriores.some((r) => r.sesionId === sesionId) ? anteriores : [...anteriores, completada],
    );
    avisarSiFalla(almacen.guardarCompletada(completada), 'la rutina completada');
    registrarXP({ cantidad: XP_POR_RUTINA, motivo: 'rutina_completada', referenciaId: sesionId });
  };

  const rutinaCompletadaEl = (rutinaId: string, fecha: Date) => {
    const dia = fechaLocal(fecha);
    return rutinasCompletadas.some((r) => r.rutinaId === rutinaId && r.fecha === dia);
  };

  const xp = movimientos.reduce((total, m) => total + m.cantidad, 0);
  const cargando = preparando || cargadoDe !== almacen.id;

  return (
    <ContextoProgreso.Provider
      value={{
        xp,
        cargando,
        movimientos,
        registrarXP,
        rutinasCompletadas,
        completarRutina,
        rutinaCompletadaEl,
      }}>
      {children}
    </ContextoProgreso.Provider>
  );
}

export function useProgreso(): ValorProgreso {
  const valor = useContext(ContextoProgreso);
  if (!valor) throw new Error('useProgreso debe usarse dentro de <ProveedorProgreso>.');
  return valor;
}
