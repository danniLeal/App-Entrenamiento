/**
 * EDITAR RUTINA (ruta "/rutinas/editar/<rutinaId>"), desde "Mi rutina".
 * Es el mismo formulario de Crear rutina, con los datos de la rutina ya puestos.
 */
import { useLocalSearchParams } from 'expo-router';

import { FormularioRutina } from '@/components/rutinas/formulario-rutina';
import { Pantalla } from '@/components/ui/pantalla';
import { ThemedText } from '@/components/ui/themed-text';
import { useRutinasUsuario } from '@/context/rutinas-usuario';

export default function EditarRutinaScreen() {
  const { rutinaId } = useLocalSearchParams<{ rutinaId: string }>();
  const { buscarRutina, cargando } = useRutinasUsuario();
  const rutina = buscarRutina(rutinaId);

  // El formulario copia los datos al abrirse: hay que esperar a que se lean.
  if (cargando || !rutina) {
    return (
      <Pantalla>
        <ThemedText themeColor="textSecondary">
          {cargando ? 'Cargando rutina…' : 'Esta rutina ya no existe.'}
        </ThemedText>
      </Pantalla>
    );
  }
  return <FormularioRutina key={rutina.id} rutina={rutina} />;
}
