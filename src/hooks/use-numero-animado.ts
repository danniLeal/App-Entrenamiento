/**
 * Hace que un número "cuente" hasta su nuevo valor en vez de saltar.
 *
 *   const mostrado = useNumeroAnimado(xp);   // xp pasa de 0 a 100
 *   // mostrado vale 0, 3, 11, 24 ... 100 durante ~1,2 s
 *
 * La primera vez devuelve el valor tal cual (sin animación); solo anima
 * los CAMBIOS. Si el teléfono tiene activado "reducir movimiento", salta
 * directamente al valor final.
 */
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

const DURACION_MS = 1200;

/** Empieza rápido y frena al final, como un contador que se detiene. */
function salidaSuave(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function useNumeroAnimado(objetivo: number, duracionMs = DURACION_MS): number {
  const reducirMovimiento = useReducedMotion();
  const [mostrado, cambiarMostrado] = useState(objetivo);
  // Último valor dibujado: si llega un cambio a mitad de animación, sigue desde ahí.
  const ultimo = useRef(objetivo);

  useEffect(() => {
    const desde = ultimo.current;
    if (desde === objetivo) return;

    const duracion = reducirMovimiento ? 0 : duracionMs;
    const inicio = Date.now();
    let fotograma = 0;

    const paso = () => {
      const t = duracion > 0 ? Math.min(1, (Date.now() - inicio) / duracion) : 1;
      const valor = desde + (objetivo - desde) * salidaSuave(t);
      ultimo.current = valor;
      cambiarMostrado(valor);
      if (t < 1) fotograma = requestAnimationFrame(paso);
    };
    fotograma = requestAnimationFrame(paso);

    // Si el componente desaparece o el objetivo cambia, se detiene esta animación.
    return () => cancelAnimationFrame(fotograma);
  }, [objetivo, duracionMs, reducirMovimiento]);

  return mostrado;
}
