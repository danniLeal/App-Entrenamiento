/**
 * Devuelve la hora actual (en milisegundos) y la actualiza cada segundo
 * mientras `activo` sea true. Lo usa el temporizador de descanso.
 *
 * El temporizador no cuenta "ticks": compara la hora actual con la hora
 * en que empezó el descanso. Así sigue siendo exacto aunque el teléfono
 * se bloquee o la app pase a segundo plano un momento.
 */
import { useEffect, useState } from 'react';

export function useAhora(activo: boolean): number {
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    if (!activo) return;
    const intervalo = setInterval(() => setAhora(Date.now()), 250);
    // Al terminar (o al desmontar la pantalla) se detiene el intervalo.
    return () => clearInterval(intervalo);
  }, [activo]);

  return ahora;
}
