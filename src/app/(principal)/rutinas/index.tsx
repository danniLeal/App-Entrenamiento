/**
 * MI RUTINA (ruta "/rutinas"): las rutinas que creó y guardó el usuario.
 * Cada una se puede comenzar (cualquier día) o eliminar. Quedan guardadas
 * en el dispositivo, así que siguen ahí al recargar o cerrar la app.
 * El botón de arriba abre "Crear rutina" (también está en el menú lateral).
 */
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Boton } from '@/components/ui/boton';
import { Pantalla } from '@/components/ui/pantalla';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import { useTheme } from '@/hooks/use-theme';
import { describirObjetivo } from '@/utils/rutina';

export default function MiRutinaScreen() {
  const theme = useTheme();
  const { rutinas, cargando, eliminarRutina } = useRutinasUsuario();

  return (
    <Pantalla>
      <Boton titulo="Crear rutina" icono="mas" onPress={() => router.push('/rutinas/nueva')} />

      {cargando ? (
        <ThemedText themeColor="textSecondary">Cargando tus rutinas…</ThemedText>
      ) : rutinas.length === 0 ? (
        <Tarjeta>
          <ThemedText type="smallBold">Todavía no tienes rutinas propias</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Crea una eligiendo ejercicios del catálogo. Podrás hacerla el día que quieras.
          </ThemedText>
        </Tarjeta>
      ) : (
        rutinas.map((rutina) => (
          <Tarjeta key={rutina.id}>
            <View style={styles.cabecera}>
              <ThemedText style={[styles.titulo, { color: theme.accent }]}>{rutina.titulo}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {rutina.ejercicios.length === 1
                  ? '1 ejercicio'
                  : `${rutina.ejercicios.length} ejercicios`}
              </ThemedText>
            </View>

            <View style={styles.lista}>
              {rutina.ejercicios.map((ejercicio, indice) => (
                <View key={`${indice}-${ejercicio.nombre}`} style={styles.ejercicio}>
                  <ThemedText type="small" style={styles.nombre}>
                    {ejercicio.nombre}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: theme.accent }}>
                    {describirObjetivo(ejercicio.objetivo)}
                  </ThemedText>
                </View>
              ))}
            </View>

            <Boton
              titulo="Comenzar rutina"
              icono="play"
              onPress={() =>
                router.push({ pathname: '/sesion/[rutinaId]', params: { rutinaId: rutina.id } })
              }
            />
            <Boton
              titulo="Eliminar"
              icono="papelera"
              variante="secundario"
              onPress={() => eliminarRutina(rutina.id)}
            />
          </Tarjeta>
        ))
      )}
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  cabecera: {
    gap: 2,
  },
  titulo: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 800,
  },
  lista: {
    gap: Spacing.two,
  },
  ejercicio: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  nombre: {
    flex: 1,
  },
});
