/**
 * Cálculos de rango a partir de la XP acumulada.
 * Son funciones "puras": reciben números y devuelven datos, sin tocar
 * pantallas ni base de datos. Por eso son fáciles de probar.
 */
import { RANGOS } from '@/constants/rangos';
import type { MovimientoXP, Rango } from '@/types/progreso';

export interface ProgresoRango {
  actual: Rango;
  /** null cuando ya se está en el rango máximo (S). */
  siguiente: Rango | null;
  /** XP que falta para el siguiente rango; null en el rango máximo. */
  xpFaltante: number | null;
  /** Avance dentro del rango actual, de 0 a 1 (1 en el rango máximo). Admite decimales de XP. */
  fraccion: number;
}

/** Convierte valores inválidos (negativos, NaN) en 0. */
function normalizarXp(xp: number): number {
  return Number.isFinite(xp) && xp > 0 ? Math.floor(xp) : 0;
}

/**
 * XP total: suma los movimientos en orden, sin bajar nunca de 0. Así, quien
 * falla muchos días con poca XP no acumula una "deuda" que pagar después.
 */
export function sumarXP(movimientos: readonly Pick<MovimientoXP, 'cantidad'>[]): number {
  return movimientos.reduce((total, m) => Math.max(0, total + m.cantidad), 0);
}

/** Devuelve el rango que corresponde a una cantidad de XP. */
export function obtenerRango(xp: number): Rango {
  const valor = normalizarXp(xp);
  let actual = RANGOS[0];
  for (const rango of RANGOS) {
    if (valor >= rango.xpMinima) actual = rango;
  }
  return actual;
}

export type EstadoRango = 'alcanzado' | 'actual' | 'bloqueado';

/**
 * Situación de un rango para quien tiene esa XP:
 * - alcanzado: ya lo superó (está en un rango más alto).
 * - actual: es su rango ahora.
 * - bloqueado: todavía no tiene la XP necesaria.
 */
export function estadoRango(rango: Rango, xp: number): EstadoRango {
  const actual = obtenerRango(xp);
  if (rango.id === actual.id) return 'actual';
  return normalizarXp(xp) >= rango.xpMinima ? 'alcanzado' : 'bloqueado';
}

/** XP hasta la que llega un rango (la mínima del siguiente menos 1), o null en el último. */
export function xpMaximaDe(rango: Rango): number | null {
  const siguiente = RANGOS[RANGOS.findIndex((r) => r.id === rango.id) + 1];
  return siguiente ? siguiente.xpMinima - 1 : null;
}

/** Devuelve el rango actual, el siguiente y cuánto falta para alcanzarlo. */
export function calcularProgresoRango(xp: number): ProgresoRango {
  const valor = normalizarXp(xp);
  const actual = obtenerRango(valor);
  const indice = RANGOS.indexOf(actual);
  const siguiente = RANGOS[indice + 1] ?? null;

  if (siguiente === null) {
    return { actual, siguiente: null, xpFaltante: null, fraccion: 1 };
  }

  // La fracción usa la XP con decimales para que una barra animada crezca suave.
  const exacta = Number.isFinite(xp) && xp > 0 ? xp : 0;
  const tramo = siguiente.xpMinima - actual.xpMinima;
  return {
    actual,
    siguiente,
    xpFaltante: siguiente.xpMinima - valor,
    fraccion: (exacta - actual.xpMinima) / tramo,
  };
}
