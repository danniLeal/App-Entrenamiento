/**
 * El catálogo completo: buscador, filtros por nivel y por grupo, y la lista.
 * Lo usan dos pantallas:
 * - Explorar ejercicios: solo para mirar.
 * - Crear rutina: con `onElegir`, cada fila se puede marcar o desmarcar.
 *
 * Los filtros viven aquí dentro (useState): cada pantalla que lo use
 * empieza con el buscador vacío y sin filtros.
 */
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { CampoTexto } from '@/components/ui/campo-texto';
import { ThemedText } from '@/components/ui/themed-text';
import { NIVELES } from '@/constants/ejercicios';
import { GRUPOS, type GrupoId } from '@/constants/grupos';
import { Spacing } from '@/constants/theme';
import { CATALOGO_EJERCICIOS } from '@/data/catalogo-ejercicios';
import type { EjercicioCatalogo, Nivel } from '@/types/ejercicio';
import { filtrarEjercicios } from '@/utils/ejercicios';

import { FilaEjercicio } from './fila-ejercicio';

type CatalogoEjerciciosProps = {
  /** Si se pasa, las filas se pueden tocar para elegir o quitar un ejercicio. */
  onElegir?: (ejercicio: EjercicioCatalogo) => void;
  /** Ids de los ejercicios ya elegidos (se muestran marcados). */
  elegidos?: ReadonlySet<string>;
};

export function CatalogoEjercicios({ onElegir, elegidos }: CatalogoEjerciciosProps) {
  const [texto, setTexto] = useState('');
  const [nivel, setNivel] = useState<Nivel | null>(null);
  const [grupo, setGrupo] = useState<GrupoId | null>(null);

  const lista = filtrarEjercicios(CATALOGO_EJERCICIOS, { texto, nivel, grupo });

  return (
    <View style={styles.contenedor}>
      <CampoTexto
        icono="buscar"
        value={texto}
        onChangeText={setTexto}
        placeholder="Buscar ejercicio"
        autoCorrect={false}
        accessibilityLabel="Buscar ejercicio"
      />

      {/* Tocar el chip activo lo desactiva (vuelve a "todos"). */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {NIVELES.map((n) => (
          <Chip
            key={n.id}
            texto={n.nombre}
            seleccionado={nivel === n.id}
            onPress={() => setNivel(nivel === n.id ? null : n.id)}
          />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {GRUPOS.map((g) => (
          <Chip
            key={g.id}
            texto={g.nombre}
            seleccionado={grupo === g.id}
            onPress={() => setGrupo(grupo === g.id ? null : g.id)}
          />
        ))}
      </ScrollView>

      <ThemedText type="small" themeColor="textSecondary">
        {lista.length === 1 ? '1 ejercicio' : `${lista.length} ejercicios`}
      </ThemedText>

      {lista.length === 0 ? (
        <ThemedText themeColor="textSecondary">
          No hay ejercicios con esos filtros. Prueba con otra búsqueda.
        </ThemedText>
      ) : (
        lista.map((ejercicio) => (
          <FilaEjercicio
            key={ejercicio.id}
            ejercicio={ejercicio}
            elegido={elegidos?.has(ejercicio.id) ?? false}
            onPress={onElegir ? () => onElegir(ejercicio) : undefined}
          />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    gap: Spacing.two,
  },
  chips: {
    gap: Spacing.two,
  },
});
