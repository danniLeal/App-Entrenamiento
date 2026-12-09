/**
 * Cálculos de rango a partir de la XP acumulada.
 * Son funciones "puras": reciben números y devuelven datos, sin tocar
 * pantallas ni base de datos. Por eso son fáciles de probar.
 */
import { RANGOS } from '@/constants/rangos';
import type { Rango } from '@/types/progreso';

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

/** Devuelve el rango que corresponde a una cantidad de XP. */
export function obtenerRango(xp: number): Rango {
  const valor = normalizarXp(xp);
  let actual = RANGOS[0];
  for (const rango of RANGOS) {
    if (valor >= rango.xpMinima) actual = rango;
  }
  return actual;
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
