/**
 * Días de la semana: orden en que se muestran y nombre visible.
 */
import type { DiaSemana } from '@/types/rutina';

/** La semana empieza en lunes. */
export const ORDEN_DIAS: readonly DiaSemana[] = [
  'lunes',
  'martes',
  'miercoles',
  'jueves',
  'viernes',
  'sabado',
  'domingo',
];

/** El id no lleva tildes (más seguro en código); el nombre visible sí. */
export const NOMBRE_DIA: Record<DiaSemana, string> = {
  lunes: 'Lunes',
  martes: 'Martes',
  miercoles: 'Miércoles',
  jueves: 'Jueves',
  viernes: 'Viernes',
  sabado: 'Sábado',
  domingo: 'Domingo',
};

/** Nombre abreviado, para espacios pequeños: la insignia del día ("Mié 9"). */
export const NOMBRE_DIA_CORTO: Record<DiaSemana, string> = {
  lunes: 'Lun',
  martes: 'Mar',
  miercoles: 'Mié',
  jueves: 'Jue',
  viernes: 'Vie',
  sabado: 'Sáb',
  domingo: 'Dom',
};
