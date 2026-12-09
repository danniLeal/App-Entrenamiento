/**
 * Secciones de la rutina por grupo muscular.
 * Cada rutina indica a qué grupos pertenece (ver data/rutina-basica.ts)
 * y aparece en la sección de cada uno de ellos.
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
