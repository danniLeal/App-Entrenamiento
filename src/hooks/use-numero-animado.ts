/**
 * Hace que un número "cuente" hasta su nuevo valor en vez de saltar.
 *
 *   const { valor, ganancia } = useNumeroAnimado(xp);   // xp pasa de 0 a 100
 *   // valor vale 0, 3, 11, 24 ... 100 durante ~1,2 s
 *   // ganancia vale 100 mientras sube (para mostrar "+100 XP") y luego 0
 *
 * La primera vez devuelve el valor tal cual (sin animación); solo anima
 * los CAMBIOS. Si el teléfono tiene activado "reducir movimiento", salta
 * directamente al valor final.
 *
 * Opciones:
 * - pausado: mientras sea true, el número se queda quieto aunque cambie el
 *   objetivo. Sirve para no animar en una pantalla que no se está viendo:
 *   la animación empieza cuando la pantalla vuelve a estar a la vista.
 * - retrasoMs: espera antes de empezar (por ejemplo, a que termine la
 *   transición entre pantallas).
 */
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

const DURACION_MS = 1200;
/** Cuánto sigue visible la ganancia ("+100 XP") después de terminar de contar. */
const GANANCIA_VISIBLE_MS = 1500;

interface OpcionesNumeroAnimado {
  pausado?: boolean;
  retrasoMs?: number;
  duracionMs?: number;
}

/** Empieza rápido y frena al final, como un contador que se detiene. */
function salidaSuave(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function useNumeroAnimado(
  objetivo: number,
  { pausado = false, retrasoMs = 0, duracionMs = DURACION_MS }: OpcionesNumeroAnimado = {},
): { valor: number; ganancia: number } {
  const reducirMovimiento = useReducedMotion();
  const [valor, cambiarValor] = useState(objetivo);
  const [ganancia, cambiarGanancia] = useState(0);
  // Último valor dibujado: si llega un cambio a mitad de animación, sigue desde ahí.
  const ultimo = useRef(objetivo);

  useEffect(() => {
    const desde = ultimo.current;
    if (pausado || desde === objetivo) return;

    const duracion = reducirMovimiento ? 0 : duracionMs;
    let fotograma = 0;
    let inicio = 0;
    let ocultarGanancia: ReturnType<typeof setTimeout> | undefined;

    const paso = () => {
      const t = duracion > 0 ? Math.min(1, (Date.now() - inicio) / duracion) : 1;
      const actual = desde + (objetivo - desde) * salidaSuave(t);
      ultimo.current = actual;
      cambiarValor(actual);
      if (t < 1) {
        fotograma = requestAnimationFrame(paso);
      } else {
        ocultarGanancia = setTimeout(() => cambiarGanancia(0), GANANCIA_VISIBLE_MS);
      }
    };

    const empezar = setTimeout(
      () => {
        inicio = Date.now();
        cambiarGanancia(Math.round(objetivo - desde));
        fotograma = requestAnimationFrame(paso);
      },
      reducirMovimiento ? 0 : retrasoMs,
    );

    // Si la pantalla se oculta o el objetivo cambia, se detiene esta animación.
    return () => {
      clearTimeout(empezar);
      clearTimeout(ocultarGanancia);
      cancelAnimationFrame(fotograma);
    };
  }, [objetivo, pausado, retrasoMs, duracionMs, reducirMovimiento]);

  return { valor, ganancia };
}
