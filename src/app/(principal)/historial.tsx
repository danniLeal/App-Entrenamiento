/**
 * HISTORIAL (ruta "/historial"): se abre desde la tarjeta "Historial" de Progreso.
 *
 * Solo los días que entrenaste este mes; al tocar uno se ve lo que hiciste.
 * El día 1 de cada mes empieza de nuevo (ver utils/historial.ts).
 */
import { HistorialMes } from '@/components/progreso/historial-mes';
import { Pantalla } from '@/components/ui/pantalla';
import { ThemedText } from '@/components/ui/themed-text';
import { useProgreso } from '@/context/progreso';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import { fechaLocal } from '@/utils/rutina';

export default function HistorialScreen() {
  const { rutinasCompletadas, cargando } = useProgreso();
  // Las rutinas dan el nombre de cada entrenamiento.
  const { cargando: cargandoRutinas } = useRutinasUsuario();

  if (cargando || cargandoRutinas) {
    return (
      <Pantalla>
        <ThemedText themeColor="textSecondary">Cargando tu historial…</ThemedText>
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <HistorialMes completadas={rutinasCompletadas} hoy={fechaLocal(new Date())} />
    </Pantalla>
  );
}
