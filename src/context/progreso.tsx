/**
 * XP del usuario, compartida por toda la app (mismo patrón que ProveedorTema).
 *
 * La XP total es la SUMA de los movimientos registrados, como define
 * types/progreso.ts. Un mismo logro (motivo + referenciaId) solo se premia
 * una vez, aunque se intente registrar dos veces.
 *
 * Por ahora vive en memoria: al recargar la app la XP vuelve a 0.
 * Se guardará cuando añadamos el almacenamiento de datos.
 */
import { createContext, useContext, useState, type ReactNode } from 'react';

import type { MotivoXP, MovimientoXP } from '@/types/progreso';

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
}

const ContextoProgreso = createContext<ValorProgreso | null>(null);

export function ProveedorProgreso({ children }: { children: ReactNode }) {
  const [movimientos, cambiarMovimientos] = useState<MovimientoXP[]>([]);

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

  const xp = movimientos.reduce((total, m) => total + m.cantidad, 0);

  return (
    <ContextoProgreso.Provider value={{ xp, movimientos, registrarXP }}>
      {children}
    </ContextoProgreso.Provider>
  );
}

export function useProgreso(): ValorProgreso {
  const valor = useContext(ContextoProgreso);
  if (!valor) throw new Error('useProgreso debe usarse dentro de <ProveedorProgreso>.');
  return valor;
}
