/**
 * EXPLORAR EJERCICIOS (ruta "/ejercicios"): el catálogo completo para mirar,
 * con buscador y filtros. Para añadir ejercicios a una rutina se usa
 * "Crear rutina", que muestra este mismo catálogo con casillas.
 */
import { CatalogoEjercicios } from '@/components/ejercicios/catalogo-ejercicios';
import { Pantalla } from '@/components/ui/pantalla';
import { ThemedText } from '@/components/ui/themed-text';

export default function ExplorarEjerciciosScreen() {
  return (
    <Pantalla>
      <ThemedText type="small" themeColor="textSecondary">
        Ejercicios con tu propio peso, para casa o el parque. Fuente: Free Exercise DB.
      </ThemedText>
      <CatalogoEjercicios />
    </Pantalla>
  );
}
