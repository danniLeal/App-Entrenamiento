/**
 * Grupos musculares: clasifican los ejercicios del catálogo.
 * Cada rutina tiene los grupos de sus ejercicios (ver context/rutinas-usuario.tsx).
 */
export const GRUPOS = [
  { id: 'brazo', nombre: 'Brazo' },
  { id: 'espalda', nombre: 'Espalda' },
  { id: 'pecho', nombre: 'Pecho' },
  { id: 'pierna', nombre: 'Pierna' },
  { id: 'abdomen', nombre: 'Abdomen' },
  { id: 'cardio_core', nombre: 'Cardio y core' },
] as const;

/** 'brazo' | 'espalda' | ... (lo calcula TypeScript a partir de la lista). */
export type GrupoId = (typeof GRUPOS)[number]['id'];
