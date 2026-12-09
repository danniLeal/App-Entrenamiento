/**
 * Formas de las insignias de rango: cada rango tiene la suya, y se vuelven
 * más elaboradas a medida que se sube:
 *
 *   E Novato        → rombo con puntas redondeadas (la forma original)
 *   D Aprendiz      → hexágono
 *   C Constante     → escudo
 *   B Disciplinado  → estrella de 6 puntas cortas
 *   A Élite         → estrella de 8 puntas
 *   S Leyenda       → sol de 12 puntas
 *
 * Cada forma es una lista de puntos (un polígono) en coordenadas "unidad":
 * centro en (0, 0), radio 1 y la Y hacia abajo, como en la pantalla.
 * `puntosForma` la escala y la mueve al lugar donde se dibuja, y la devuelve
 * con el formato que usa SVG: "x1,y1 x2,y2 ...".
 *
 * Son funciones puras, sin React: se pueden probar con un script.
 */
import type { RangoId } from '@/types/progreso';

type Punto = readonly [number, number];

/** Polígono regular (o estrella si `interior` < 1) empezando por la punta de arriba. */
function poligonoRadial(lados: number, interior = 1): Punto[] {
  const total = interior < 1 ? lados * 2 : lados;
  return Array.from({ length: total }, (_, i) => {
    const angulo = -Math.PI / 2 + (i * 2 * Math.PI) / total;
    const radio = interior < 1 && i % 2 === 1 ? interior : 1;
    return [Math.cos(angulo) * radio, Math.sin(angulo) * radio] as const;
  });
}

/** Refleja la mitad derecha (de arriba abajo) para obtener la forma completa y simétrica. */
function simetrica(mitadDerecha: Punto[]): Punto[] {
  const izquierda = [...mitadDerecha]
    .reverse()
    .filter(([x]) => x !== 0)
    .map(([x, y]) => [-x, y] as const);
  return [...mitadDerecha, ...izquierda];
}

/**
 * Rombo con las puntas redondeadas: un cuadrado de esquinas redondeadas
 * girado 45°, como la primera versión de la insignia. Se escala para que la
 * punta de arriba quede justo en radio 1, como en las demás formas.
 */
function romboRedondeado(): Punto[] {
  const mitad = Math.SQRT1_2; // mitad del lado: con esquinas en punta, la diagonal mediría 1
  const curva = 0.16 * 2 * mitad; // radio de las esquinas (16 % del lado, como antes)
  const centro = mitad - curva;
  // Centros de las esquinas, en orden horario empezando por la de arriba a la izquierda.
  const esquinas: [number, number, number][] = [
    [-centro, -centro, 180],
    [centro, -centro, 270],
    [centro, centro, 0],
    [-centro, centro, 90],
  ];
  const cuadrado = esquinas.flatMap(([cx, cy, desde]) =>
    // 7 puntos por esquina, cada 15°: el del medio (45°) es la punta exacta.
    Array.from({ length: 7 }, (_, i) => {
      const angulo = ((desde + i * 15) * Math.PI) / 180;
      return [cx + Math.cos(angulo) * curva, cy + Math.sin(angulo) * curva] as const;
    }),
  );
  // Girar 45° (la esquina de arriba a la izquierda pasa a ser la punta de arriba)
  // y escalar para que esa punta quede en radio 1.
  const giro = Math.SQRT1_2;
  const escala = 1 / (centro * Math.SQRT2 + curva);
  const puntos = cuadrado.map(
    ([x, y]) => [(x * giro - y * giro) * escala, (x * giro + y * giro) * escala] as const,
  );
  // Empezar por la punta de arriba (el punto del medio de la primera esquina).
  return [...puntos.slice(3), ...puntos.slice(0, 3)];
}

const ESCUDO = simetrica([
  [0, -1],
  [0.35, -0.9],
  [0.85, -0.82],
  [0.85, 0.05],
  [0.72, 0.45],
  [0.42, 0.76],
  [0, 1],
]);

export const FORMA_RANGO: Record<RangoId, readonly Punto[]> = {
  E: romboRedondeado(),
  D: poligonoRadial(6),
  C: ESCUDO,
  B: poligonoRadial(6, 0.75), // picos cortos: anticipa la estrella de A
  A: poligonoRadial(8, 0.72),
  S: poligonoRadial(12, 0.8),
};

/**
 * Puntos de la forma del rango para SVG, con centro (cx, cy) y radio `radio`.
 * Ejemplo: puntosForma('D', 50, 50, 30) → "50,20 75.98,35 ...".
 */
export function puntosForma(rango: RangoId, cx: number, cy: number, radio: number): string {
  return FORMA_RANGO[rango]
    .map(([x, y]) => `${redondear(cx + x * radio)},${redondear(cy + y * radio)}`)
    .join(' ');
}

function redondear(valor: number): number {
  return Math.round(valor * 100) / 100;
}
