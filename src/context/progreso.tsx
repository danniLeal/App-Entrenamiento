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
 * Por ahora vive en memoria: al recargar la app la XP vuelve a 0.
 * Se guardará cuando añadamos el almacenamiento de datos.
 */
import { createContext, useContext, useState, type ReactNode } from 'react';

import { XP_POR_RUTINA } from '@/constants/xp';
import type { MotivoXP, MovimientoXP, RutinaCompletada } from '@/types/progreso';
import { fechaLocal } from '@/utils/rutina';

/** Mientras no haya cuentas de usuario, todo se registra a nombre de este usuario local. */
const USUARIO_LOCAL = 'local';

interface NuevoMovimiento {
  cantidad: number;
  motivo: MotivoXP;
  referenciaId: string;
}

interface ValorProgreso {
  xp: number;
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

export function ProveedorProgreso({ children }: { children: ReactNode }) {
  const [movimientos, cambiarMovimientos] = useState<MovimientoXP[]>([]);
  const [rutinasCompletadas, cambiarRutinasCompletadas] = useState<RutinaCompletada[]>([]);

  const registrarXP = ({ cantidad, motivo, referenciaId }: NuevoMovimiento) => {
    cambiarMovimientos((anteriores) => {
      const repetido = anteriores.some(
        (m) => m.motivo === motivo && m.referenciaId === referenciaId,
      );
      if (repetido) return anteriores;
      return [
        ...anteriores,
        {
          id: `${motivo}:${referenciaId}`,
          usuarioId: USUARIO_LOCAL,
          cantidad,
          motivo,
          referenciaId,
          otorgadoEn: new Date().toISOString(),
        },
      ];
    });
  };

  const completarRutina = (rutinaId: string, sesionId: string) => {
    const ahora = new Date();
    cambiarRutinasCompletadas((anteriores) =>
      anteriores.some((r) => r.sesionId === sesionId)
        ? anteriores
        : [
            ...anteriores,
            { rutinaId, sesionId, fecha: fechaLocal(ahora), completadaEn: ahora.toISOString() },
          ],
    );
    registrarXP({ cantidad: XP_POR_RUTINA, motivo: 'rutina_completada', referenciaId: sesionId });
  };

  const rutinaCompletadaEl = (rutinaId: string, fecha: Date) => {
    const dia = fechaLocal(fecha);
    return rutinasCompletadas.some((r) => r.rutinaId === rutinaId && r.fecha === dia);
  };

  const xp = movimientos.reduce((total, m) => total + m.cantidad, 0);

  return (
    <ContextoProgreso.Provider
      value={{ xp, movimientos, registrarXP, rutinasCompletadas, completarRutina, rutinaCompletadaEl }}>
      {children}
    </ContextoProgreso.Provider>
  );
}

export function useProgreso(): ValorProgreso {
  const valor = useContext(ContextoProgreso);
  if (!valor) throw new Error('useProgreso debe usarse dentro de <ProveedorProgreso>.');
  return valor;
}
