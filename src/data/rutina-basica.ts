/**
 * Rutina básica, transcrita de tu archivo "Rutina_Ejercicios.pdf".
 *
 * Cómo leer cada ejercicio:
 *   "Pull ups abiertas 3x8/12"  →  objetivo: 3 series de 8 a 12 repeticiones
 *
 * Los descansos del PDF no se usan: todas las series descansan lo que diga
 * DESCANSO_SEG (constants/entrenamiento.ts).
 *
 * Reglas de las notas generales del PDF aplicadas aquí:
 * - Calentamiento dinámico de 5 min al inicio de cada día con ejercicios.
 * - 10 min de cardio después de los días de pierna.
 * Las notas de suplementos (creatina, proteína) no se incluyen en la rutina.
 *
 * El jueves ("Pierna") repite exactamente la rutina del martes: el PDF solo
 * indicaba "Estiramiento" para ese día.
 */
import type { EjercicioRutina, Rutina } from '@/types/rutina';


/** Atajo para escribir "4x10/12" como series(4, 10, 12). */
function series(numero: number, min: number, max: number = min) {
  return { tipo: 'repeticiones', series: numero, repeticiones: { min, max } } as const;
}

const CALENTAMIENTO: EjercicioRutina = {
  nombre: 'Calentamiento dinámico',
  objetivo: { tipo: 'tiempo', minutos: 5 },
};

const CARDIO: EjercicioRutina = {
  nombre: 'Cardio',
  objetivo: { tipo: 'tiempo', minutos: 10 },
  nota: 'Después de los ejercicios de pierna.',
};

const ESTIRAMIENTO: EjercicioRutina = {
  nombre: 'Estiramiento',
  objetivo: { tipo: 'libre' },
};

/** Día de pierna: lo hacen el martes y el jueves. Cambiarlo aquí cambia los dos días. */
const EJERCICIOS_PIERNA: EjercicioRutina[] = [
  CALENTAMIENTO,
  { nombre: 'Sentadilla', objetivo: series(4, 20, 25) },
  {
    nombre: 'Tijera + isometría',
    objetivo: series(3, 15),
    nota: 'Cada serie termina con 25 s de isometría.',
  },
  { nombre: 'Lunges', objetivo: series(4, 12, 15) },
  { nombre: 'Sentadilla sumo', objetivo: series(3, 15, 20) },
  CARDIO,
  ESTIRAMIENTO,
];

export const RUTINAS: readonly Rutina[] = [
  // ───────────────────────────── Rutina semanal ─────────────────────────────
  {
    id: 'lunes',
    titulo: 'Espalda y bíceps',
    dia: 'lunes',
    grupos: ['espalda', 'brazo'],
    ejercicios: [
      CALENTAMIENTO,
      { nombre: 'Pull ups abiertas', objetivo: series(3, 8, 12) },
      {
        nombre: 'Dominadas agarre cerrado prono',
        objetivo: series(4, 8, 12),
      },
      {
        nombre: 'Remo o australian pull ups agarre supino',
        objetivo: series(4, 8, 12),
      },
      { nombre: 'Dominadas abiertas con agarre prono', objetivo: { tipo: 'maximas', series: 1 } },
      ESTIRAMIENTO,
    ],
  },
  {
    id: 'martes',
    titulo: 'Pierna',
    dia: 'martes',
    grupos: ['pierna'],
    ejercicios: EJERCICIOS_PIERNA,
  },
  {
    id: 'miercoles',
    titulo: 'Pecho, bíceps y tríceps',
    dia: 'miercoles',
    grupos: ['pecho', 'brazo'],
    ejercicios: [
      CALENTAMIENTO,
      {
        nombre: 'Fondos',
        objetivo: series(3, 12, 15),
        nota: 'Si cuesta, hacerlos en negativas.',
      },
      { nombre: 'Flexiones inclinadas', objetivo: series(4, 10, 12) },
      { nombre: 'Flexiones en pika', objetivo: series(3, 10, 12) },
      {
        nombre: 'Enterradoras (tríceps)',
        objetivo: series(3, 8, 10),
        nota: 'Si cuesta, hacerlas con la rodilla apoyada.',
      },
      { nombre: 'Flexiones', objetivo: series(4, 10, 12) },
      ESTIRAMIENTO,
    ],
  },
  {
    id: 'jueves',
    titulo: 'Pierna',
    dia: 'jueves',
    grupos: ['pierna'],
    // La misma rutina que el martes.
    ejercicios: EJERCICIOS_PIERNA,
  },
  {
    id: 'viernes',
    titulo: 'Cardio y core',
    dia: 'viernes',
    grupos: ['cardio_core'],
    aviso: 'Tu archivo no define ejercicios para este día.',
    ejercicios: [],
  },
  {
    id: 'sabado',
    titulo: 'Abdomen',
    dia: 'sabado',
    grupos: ['abdomen'],
    aviso: 'Tu archivo no indica series ni repeticiones para estos ejercicios.',
    ejercicios: [
      CALENTAMIENTO,
      { nombre: 'Isometría con toque de talón (oblicuos)', objetivo: { tipo: 'libre' } },
      { nombre: 'Plancha escalando rodilla', objetivo: { tipo: 'libre' } },
      { nombre: 'Elevación de piernas', objetivo: { tipo: 'libre' } },
      { nombre: 'Elevación de pierna y brazo', objetivo: { tipo: 'libre' } },
    ],
  },

  // ─────────────────────── Variantes (sin día fijo) ───────────────────────
  {
    id: 'variante-cuadriceps-aductor',
    titulo: 'Variante: cuádriceps y aductor',
    dia: null,
    grupos: ['pierna'],
    ejercicios: [
      {
        nombre: 'Sentadilla goblet',
        objetivo: series(4, 10),
        nota: 'Con peso; después, una serie sin peso al fallo.',
      },
      { nombre: 'Sumo', objetivo: series(4, 10, 12) },
      {
        nombre: 'Drop set búlgaras',
        objetivo: { tipo: 'libre' },
        nota: 'Sin pausa: 2 mancuernas × 10, 1 mancuerna × 10, sin mancuerna × 12.',
      },
    ],
  },
  {
    id: 'variante-femoral-gluteos',
    titulo: 'Variante: femoral y glúteos',
    dia: null,
    grupos: ['pierna'],
    ejercicios: [
      {
        nombre: 'Curl femoral de pie con banda',
        objetivo: series(3, 12, 15),
        nota: 'O en su lugar: femoral acostado con talones al piso.',
      },
      {
        nombre: 'Patadas en polea',
        objetivo: series(4, 12),
        nota: 'Biserie: repeticiones cortas y completas.',
      },
      {
        nombre: 'Apertura para glúteo en máquina',
        objetivo: series(3, 8, 12),
        nota: 'Series de 8, 10 y 12, bajando el peso.',
      },
      { nombre: 'Ranitas para glúteos', objetivo: series(4, 10) },
      { nombre: 'Patada lateral en máquina o con disco', objetivo: series(4, 8) },
    ],
  },
  {
    id: 'variante-abdomen',
    titulo: 'Abdomen (opciones)',
    dia: null,
    grupos: ['abdomen'],
    ejercicios: [
      {
        nombre: 'Plancha',
        objetivo: { tipo: 'libre' },
        nota: 'Elige una: escalando rodilla, normal o con rotación de cadera.',
      },
      {
        nombre: 'Isometría con toque de talón (oblicuos) + plancha lateral',
        objetivo: { tipo: 'libre' },
      },
      {
        nombre: 'Elevaciones',
        objetivo: { tipo: 'libre' },
        nota: 'Elige una: elevación de piernas, tijeras o elevación de pierna y brazo.',
      },
      { nombre: 'Rotación de tronco de pie en polea', objetivo: { tipo: 'libre' } },
    ],
  },
];
