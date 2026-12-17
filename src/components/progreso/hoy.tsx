/**
 * "Hoy" (pantalla Progreso): las rutinas que completaste hoy, con sus series y
 * repeticiones. Al día siguiente siguen en la pantalla Historial.
 */
import { TablaEjercicios } from '@/components/progreso/tabla-ejercicios';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import type { RutinaCompletada } from '@/types/progreso';

type HoyProps = {
  completadas: readonly RutinaCompletada[];
  /** "2026-12-17" */
  hoy: string;
};

export function Hoy({ completadas, hoy }: HoyProps) {
  const { buscarRutina } = useRutinasUsuario();
  const deHoy = completadas.filter((c) => c.fecha === hoy);

  return (
    <>
      <ThemedText type="smallBold" themeColor="textSecondary">
        Hoy
      </ThemedText>
      {deHoy.length === 0 && (
        <Tarjeta>
          <ThemedText type="small" themeColor="textSecondary">
            Cuando completes una rutina hoy, aquí verás las series y repeticiones que hiciste.
          </ThemedText>
        </Tarjeta>
      )}
      {deHoy.map(({ sesionId, rutinaId, ejercicios }) => (
        <Tarjeta key={sesionId}>
          <ThemedText type="smallBold">
            {buscarRutina(rutinaId)?.titulo ?? 'Rutina eliminada'}
          </ThemedText>
          <TablaEjercicios ejercicios={ejercicios} />
        </Tarjeta>
      ))}
    </>
  );
}
