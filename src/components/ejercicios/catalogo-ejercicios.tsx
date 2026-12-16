/**
 * El catálogo completo: buscador, filtros por nivel y por grupo, y la lista.
 * Lo usan dos pantallas:
 * - Explorar ejercicios: tocar una fila abre la ficha del ejercicio.
 * - Crear rutina: con `onElegir`, tocar la fila la marca o desmarca, y tocar
 *   su foto abre la ficha.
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

import { DetalleEjercicio } from './detalle-ejercicio';
import { FilaEjercicio } from './fila-ejercicio';

type CatalogoEjerciciosProps = {
  /** Si se pasa, las filas se tocan para elegir o quitar un ejercicio. */
  onElegir?: (ejercicio: EjercicioCatalogo) => void;
  /** Ids de los ejercicios ya elegidos (se muestran marcados). */
  elegidos?: ReadonlySet<string>;
};

export function CatalogoEjercicios({ onElegir, elegidos }: CatalogoEjerciciosProps) {
  const [texto, setTexto] = useState('');
  const [nivel, setNivel] = useState<Nivel | null>(null);
  const [grupo, setGrupo] = useState<GrupoId | null>(null);
  /** Ejercicio cuya ficha está abierta, o null. */
  const [abierto, setAbierto] = useState<EjercicioCatalogo | null>(null);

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
        {onElegir
          ? ' · Toca la foto para ver en qué consiste'
          : ' · Toca uno para ver en qué consiste'}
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
            onVer={() => setAbierto(ejercicio)}
            onElegir={onElegir ? () => onElegir(ejercicio) : undefined}
          />
        ))
      )}

      <DetalleEjercicio ejercicio={abierto} onCerrar={() => setAbierto(null)} />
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
