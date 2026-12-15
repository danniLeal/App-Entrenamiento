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
 * BONIFICACIÓN POR RACHA: la primera rutina completada de cada día suma,
 * además de XP_POR_RUTINA, un extra fijo (ver utils/racha.ts).
 * Se guarda como un solo movimiento con el total.
 *
 * Los días fallados restan XP con movimientos negativos: los registra
 * hooks/use-penalizar-faltas.ts. La XP total nunca baja de 0.
 *
 * Los movimientos de MOVIMIENTOS_ANULADOS (constants/xp.ts) se ignoran al
 * leer: siguen guardados, pero no suman XP.
 *
 * Se guarda en el almacén de la cuenta (ver context/cuenta.tsx): en el
 * dispositivo sin sesión, o en la nube con la sesión iniciada. Al abrir la
 * app, o al iniciar o cerrar sesión, se vuelve a leer (`cargando` = true).
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { MOVIMIENTOS_ANULADOS, XP_POR_RUTINA } from '@/constants/xp';
import { useCuenta } from '@/context/cuenta';
import { RUTINAS } from '@/data/rutina-basica';
import type { MotivoXP, MovimientoXP, RutinaCompletada } from '@/types/progreso';
import type { Rutina } from '@/types/rutina';
import { bonoRacha, calcularRacha } from '@/utils/racha';
import { sumarXP } from '@/utils/rangos';
import { fechaLocal } from '@/utils/rutina';

interface NuevoMovimiento {
  cantidad: number;
  motivo: MotivoXP;
  referenciaId: string;
}

/** Desglose de la XP ganada al completar una rutina. */
export interface Premio {
  base: number;
  /** XP extra por la racha (0 si ya se completó otra rutina hoy). */
  bono: number;
  /** Días de racha contando el de hoy. */
  racha: number;
}

interface ValorProgreso {
  xp: number;
  /** true mientras se leen la XP y las rutinas completadas guardadas. */
  cargando: boolean;
  movimientos: MovimientoXP[];
  /** Suma XP (o la resta, si es negativa). Si ese motivo y referencia ya están, no hace nada. */
  registrarXP: (nuevo: NuevoMovimiento) => void;
  rutinasCompletadas: RutinaCompletada[];
  /**
   * Marca la rutina como hecha hoy y suma su XP con la bonificación por racha
   * (una sola vez por sesión). Devuelve el desglose, o null si ya se premió.
   */
  completarRutina: (rutinaId: string, sesionId: string, plan?: readonly Rutina[]) => Premio | null;
  /** ¿Se completó esta rutina en ese día? */
  rutinaCompletadaEl: (rutinaId: string, fecha: Date) => boolean;
  /** XP total que dio esta rutina ese día (con bonificación), o null si no se completó. */
  xpGanadaEl: (rutinaId: string, fecha: Date) => number | null;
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
        // Los anulados siguen guardados, pero no cuentan.
        cambiarMovimientos(guardados.filter((m) => !MOVIMIENTOS_ANULADOS.includes(m.id)));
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

  const xp = sumarXP(movimientos);

  /** `plan`: el plan semanal con el que se calcula la racha (por defecto, el del PDF). */
  const completarRutina = (
    rutinaId: string,
    sesionId: string,
    plan: readonly Rutina[] = RUTINAS,
  ): Premio | null => {
    if (rutinasCompletadas.some((r) => r.sesionId === sesionId)) return null;
    const ahora = new Date();
    const hoy = fechaLocal(ahora);
    // La bonificación solo la da la primera rutina del día (repetir rutinas no suma más).
    const yaEntrenoHoy = rutinasCompletadas.some((r) => r.fecha === hoy);
    const racha = calcularRacha([...rutinasCompletadas.map((r) => r.fecha), hoy], plan, ahora);
    const premio: Premio = {
      base: XP_POR_RUTINA,
      bono: yaEntrenoHoy ? 0 : bonoRacha(racha, xp),
      racha,
    };
    const completada: RutinaCompletada = {
      rutinaId,
      sesionId,
      fecha: hoy,
      completadaEn: ahora.toISOString(),
    };
    cambiarRutinasCompletadas((anteriores) =>
      anteriores.some((r) => r.sesionId === sesionId) ? anteriores : [...anteriores, completada],
    );
    avisarSiFalla(almacen.guardarCompletada(completada), 'la rutina completada');
    registrarXP({
      cantidad: premio.base + premio.bono,
      motivo: 'rutina_completada',
      referenciaId: sesionId,
    });
    return premio;
  };

  const rutinaCompletadaEl = (rutinaId: string, fecha: Date) => {
    const dia = fechaLocal(fecha);
    return rutinasCompletadas.some((r) => r.rutinaId === rutinaId && r.fecha === dia);
  };

  const xpGanadaEl = (rutinaId: string, fecha: Date) => {
    const dia = fechaLocal(fecha);
    const completada = rutinasCompletadas.find((r) => r.rutinaId === rutinaId && r.fecha === dia);
    if (!completada) return null;
    const movimiento = movimientos.find(
      (m) => m.motivo === 'rutina_completada' && m.referenciaId === completada.sesionId,
    );
    return movimiento?.cantidad ?? null;
  };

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
        xpGanadaEl,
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
