/**
 * ⚠ TEMPORAL: datos de ejemplo para ver la pantalla Progreso sin cuenta.
 * 15 días entrenados hasta hoy, de lunes a sábado (el domingo es descanso), con
 * tres rutinas que se alternan y suben de series y repeticiones cada semana.
 * Solo se usa al desarrollar (__DEV__), nunca en la app publicada.
 *
 * Para quitarlo: borrar este archivo y su uso en services/almacen-local.ts.
 */
import { ORDEN_DIAS } from '@/constants/dias';
import { BONO_RACHA, XP_POR_RUTINA } from '@/constants/xp';
import type { Ajustes } from '@/types/ajustes';
import type { MovimientoXP, RutinaCompletada } from '@/types/progreso';
import type { EjercicioRutina, Rutina } from '@/types/rutina';
import { aFecha, inicioSemana } from '@/utils/avances';
import { fechaLocal } from '@/utils/rutina';

const DIAS_ENTRENADOS = 15;

/** marcas: [series, repeticiones] de hace dos semanas, de la pasada y de esta. */
const RUTINAS: {
  id: string;
  titulo: string;
  grupos: Rutina['grupos'];
  ejercicios: { nombre: string; ejercicioId: string; marcas: [number, number][] }[];
}[] = [
  {
    // Lunes y jueves
    id: 'propia-demo-espalda',
    titulo: 'Espalda',
    grupos: ['espalda'],
    ejercicios: [
      { nombre: 'Dominadas', ejercicioId: 'Pullups', marcas: [[3, 8], [4, 8], [4, 10]] },
      { nombre: 'Dominadas supinas', ejercicioId: 'Chin-Up', marcas: [[3, 8], [3, 10], [3, 12]] },
    ],
  },
  {
    // Martes y viernes
    id: 'propia-demo-pierna',
    titulo: 'Pierna',
    grupos: ['pierna'],
    ejercicios: [
      { nombre: 'Sentadilla', ejercicioId: 'propio-sentadilla', marcas: [[3, 15], [4, 20], [4, 20]] },
      { nombre: 'Lunges', ejercicioId: 'propio-lunges', marcas: [[3, 12], [3, 12], [4, 12]] },
    ],
  },
  {
    // Miércoles y sábado
    id: 'propia-demo-pecho',
    titulo: 'Pecho',
    grupos: ['pecho'],
    ejercicios: [
      { nombre: 'Flexiones', ejercicioId: 'Pushups', marcas: [[3, 10], [3, 12], [4, 12]] },
      { nombre: 'Fondos', ejercicioId: 'propio-fondos', marcas: [[3, 10], [3, 10], [3, 12]] },
    ],
  },
];

/** Los ejercicios de una rutina tal como se hacían hace `semanasAtras` semanas. */
const ejerciciosDe = (rutina: (typeof RUTINAS)[number], semanasAtras: number): EjercicioRutina[] =>
  rutina.ejercicios.map(({ nombre, ejercicioId, marcas }) => {
    const [series, repeticiones] = marcas[Math.max(0, marcas.length - 1 - semanasAtras)];
    return {
      nombre,
      ejercicioId,
      objetivo: { tipo: 'repeticiones', series, repeticiones: { min: repeticiones, max: repeticiones } },
      descansoSeriesSeg: 90,
      descansoDespuesSeg: 120,
    };
  });

export function crearDemo(hoy: Date) {
  const estaSemana = aFecha(inicioSemana(fechaLocal(hoy)));
  const completadas: RutinaCompletada[] = [];
  // Mediodía: así restar días no se confunde con cambios de horario.
  const dia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 12);
  while (completadas.length < DIAS_ENTRENADOS) {
    // getDay(): domingo = 0, lunes = 1... sábado = 6.
    if (dia.getDay() !== 0) {
      const fecha = fechaLocal(dia);
      const rutina = RUTINAS[(dia.getDay() - 1) % RUTINAS.length];
      const lunes = aFecha(inicioSemana(fecha));
      const semanasAtras = Math.round((estaSemana.getTime() - lunes.getTime()) / (7 * 86_400_000));
      completadas.unshift({
        rutinaId: rutina.id,
        sesionId: `demo-${fecha}`,
        fecha,
        completadaEn: dia.toISOString(),
        ejercicios: ejerciciosDe(rutina, semanasAtras),
      });
    }
    dia.setDate(dia.getDate() - 1);
  }

  const movimientos = completadas.map(
    ({ sesionId, completadaEn }): MovimientoXP => ({
      id: `rutina_completada:${sesionId}`,
      usuarioId: 'local',
      cantidad: XP_POR_RUTINA + BONO_RACHA,
      motivo: 'rutina_completada',
      referenciaId: sesionId,
      otorgadoEn: completadaEn,
    }),
  );
  const rutinas = RUTINAS.map(
    (rutina): Rutina => ({
      id: rutina.id,
      titulo: rutina.titulo,
      dia: null,
      grupos: rutina.grupos,
      ejercicios: ejerciciosDe(rutina, 0),
    }),
  );
  const planSemanal: Ajustes['planSemanal'] = {};
  ORDEN_DIAS.slice(0, 6).forEach((nombre, i) => {
    planSemanal[nombre] = RUTINAS[i % RUTINAS.length].id;
  });
  return { rutinas, completadas, movimientos, planSemanal };
}
