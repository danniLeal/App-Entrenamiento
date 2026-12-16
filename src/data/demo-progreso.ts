/**
 * ⚠ TEMPORAL: datos de ejemplo para ver la pantalla Progreso sin cuenta.
 * Una rutina completada hoy y en las tres semanas anteriores: la primera es el
 * punto de partida, la segunda sube y la tercera queda igual (monitoreo). Solo se usa al desarrollar (__DEV__), nunca en la app publicada.
 *
 * Para quitarlo: borrar este archivo y su uso en services/almacen-local.ts.
 */
import type { Ajustes } from '@/types/ajustes';
import type { MovimientoXP, RutinaCompletada } from '@/types/progreso';
import type { EjercicioRutina, Rutina } from '@/types/rutina';
import { diaDeLaSemana, fechaLocal } from '@/utils/rutina';

const ID = 'propia-demo';

/** [series, repeticiones] de cada entrenamiento, del más antiguo al de hoy. */
const EJERCICIOS = [
  { nombre: 'Dominadas', ejercicioId: 'Pullups', marcas: [[3, 8], [4, 10], [4, 10], [4, 12]] },
  { nombre: 'Flexiones', ejercicioId: 'Pushups', marcas: [[3, 10], [3, 12], [3, 12], [4, 12]] },
  { nombre: 'Sentadilla', ejercicioId: 'propio-sentadilla', marcas: [[3, 15], [3, 15], [3, 15], [4, 15]] },
];

const ejerciciosDe = (semana: number): EjercicioRutina[] =>
  EJERCICIOS.map(({ nombre, ejercicioId, marcas }) => {
    const [series, repeticiones] = marcas[semana];
    return {
      nombre,
      ejercicioId,
      objetivo: { tipo: 'repeticiones', series, repeticiones: { min: repeticiones, max: repeticiones } },
      descansoSeriesSeg: 90,
      descansoDespuesSeg: 120,
    };
  });

export function crearDemo(hoy: Date) {
  const rutina: Rutina = {
    id: ID,
    titulo: 'Rutina de ejemplo',
    dia: null,
    grupos: ['espalda', 'pecho', 'pierna'],
    ejercicios: ejerciciosDe(3),
  };
  const completadas = [0, 1, 2, 3].map((semana): RutinaCompletada => {
    const fecha = new Date(hoy);
    fecha.setDate(fecha.getDate() - 7 * (3 - semana));
    return {
      rutinaId: ID,
      sesionId: `demo-${semana}`,
      fecha: fechaLocal(fecha),
      completadaEn: fecha.toISOString(),
      ejercicios: ejerciciosDe(semana),
    };
  });
  const movimientos = completadas.map(
    ({ sesionId, completadaEn }): MovimientoXP => ({
      id: `rutina_completada:${sesionId}`,
      usuarioId: 'local',
      cantidad: 105,
      motivo: 'rutina_completada',
      referenciaId: sesionId,
      otorgadoEn: completadaEn,
    }),
  );
  const planSemanal: Ajustes['planSemanal'] = { [diaDeLaSemana(hoy)]: ID };
  return { rutinas: [rutina], completadas, movimientos, planSemanal };
}
