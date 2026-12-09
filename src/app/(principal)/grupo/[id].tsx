/**
 * SECCIÓN POR GRUPO MUSCULAR (ruta "/grupo/<id>"): por ejemplo "/grupo/brazo".
 * Muestra todas las rutinas que trabajan ese grupo: primero las de la
 * semana (con su día) y después las variantes.
 *
 * Arriba hay una fila de chips para saltar a otro grupo sin volver a Inicio,
 * como las pestañas "Activity / Body measurements / History" del diseño.
 *
 * Los corchetes en el nombre del archivo hacen que la ruta sea dinámica:
 * una sola pantalla sirve para Brazo, Espalda, Pecho, etc.
 */
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { TarjetaRutina } from '@/components/rutinas/tarjeta-rutina';
import { Chip } from '@/components/ui/chip';
import { Pantalla } from '@/components/ui/pantalla';
import { ThemedText } from '@/components/ui/themed-text';
import { DESCANSO_SEG } from '@/constants/entrenamiento';
import { GRUPOS } from '@/constants/grupos';
import { Spacing } from '@/constants/theme';
import { RUTINAS } from '@/data/rutina-basica';
import { diaDeLaSemana, describirDuracion, rutinasDelGrupo } from '@/utils/rutina';

export default function GrupoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const grupo = GRUPOS.find((g) => g.id === id);

  // Si alguien abre una dirección como "/grupo/xyz", no rompemos la app.
  if (!grupo) {
    return (
      <Pantalla>
        <Stack.Screen options={{ title: 'Sección no encontrada' }} />
        <ThemedText>No existe la sección «{id}».</ThemedText>
      </Pantalla>
    );
  }

  const hoy = diaDeLaSemana(new Date());
  const rutinas = rutinasDelGrupo(RUTINAS, grupo.id);

  return (
    <Pantalla>
      {/* Pone el nombre de la sección en la barra superior. */}
      <Stack.Screen options={{ title: grupo.nombre }} />

      {/* Chips para cambiar de grupo. setParams cambia el "id" de esta misma pantalla. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}>
        {GRUPOS.map((g) => (
          <Chip
            key={g.id}
            texto={g.nombre}
            seleccionado={g.id === grupo.id}
            onPress={() => router.setParams({ id: g.id })}
          />
        ))}
      </ScrollView>

      <ThemedText style={styles.titulo}>Para {grupo.nombre.toLowerCase()}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Haz siempre 5 min de calentamiento dinámico antes de empezar. Descanso de{' '}
        {describirDuracion(DESCANSO_SEG)} entre series.
      </ThemedText>

      {rutinas.length === 0 ? (
        <ThemedText>Todavía no hay rutinas para esta sección.</ThemedText>
      ) : (
        rutinas.map((rutina) => (
          <TarjetaRutina key={rutina.id} rutina={rutina} esHoy={rutina.dia === hoy} />
        ))
      )}
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  chips: {
    gap: Spacing.two,
  },
  titulo: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: 800,
  },
});
