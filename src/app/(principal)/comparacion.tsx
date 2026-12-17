/**
 * COMPARACIÓN SEMANAL (ruta "/comparacion"): se abre desde su tarjeta en Progreso.
 *
 * Series y repeticiones de cada semana terminada del mes frente a la vez
 * anterior, como "Progreso" o "Monitoreo" (components/progreso/registro-semanal.tsx).
 */
import { RegistroSemanal } from '@/components/progreso/registro-semanal';
import { Pantalla } from '@/components/ui/pantalla';
import { ThemedText } from '@/components/ui/themed-text';
import { useProgreso } from '@/context/progreso';
import { fechaLocal } from '@/utils/rutina';

export default function ComparacionScreen() {
  const { rutinasCompletadas, cargando } = useProgreso();

  return (
    <Pantalla>
      {cargando ? (
        <ThemedText themeColor="textSecondary">Cargando tus semanas…</ThemedText>
      ) : (
        <RegistroSemanal completadas={rutinasCompletadas} hoy={fechaLocal(new Date())} />
      )}
    </Pantalla>
  );
}
