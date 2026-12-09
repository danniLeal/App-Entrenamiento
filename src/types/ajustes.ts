/**
 * Ajustes del usuario. Se guardan con su cuenta (o en el dispositivo sin cuenta).
 * Todos los campos son opcionales: si falta uno, la app usa su valor por defecto.
 * Para añadir un ajuste nuevo: agregarlo aquí, en esAjustesValidos
 * (services/almacen.ts) y en la tabla ajustes_usuario (supabase/esquema.sql).
 */
export type PreferenciaTema = 'claro' | 'oscuro';

export interface Ajustes {
  /** Modo de color elegido. Sin valor: el del teléfono al abrir la app. */
  tema?: PreferenciaTema;
}
