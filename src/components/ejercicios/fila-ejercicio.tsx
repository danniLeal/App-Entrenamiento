/**
 * Una fila del catálogo: foto, nombre, nivel y equipo.
 * - Sin `onElegir` (Explorar ejercicios): toda la fila abre la ficha (`onVer`).
 * - Con `onElegir` (Crear rutina): la foto abre la ficha y el resto de la fila
 *   lo elige; si está `elegido`, se resalta el borde y muestra una marca ✓.
 * La foto y el resto son dos botones, uno al lado del otro (no uno dentro de otro).
 */
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icono } from '@/components/ui/icono';
import { ThemedText } from '@/components/ui/themed-text';
import { NIVELES, NOMBRE_CATEGORIA, NOMBRE_EQUIPO } from '@/constants/ejercicios';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { EjercicioCatalogo } from '@/types/ejercicio';

type FilaEjercicioProps = {
  ejercicio: EjercicioCatalogo;
  /** Abre la ficha con la foto en grande y la descripción. */
  onVer: () => void;
  onElegir?: () => void;
  elegido?: boolean;
};

export function FilaEjercicio({ ejercicio, onVer, onElegir, elegido = false }: FilaEjercicioProps) {
  const theme = useTheme();
  const nivel = NIVELES.find((n) => n.id === ejercicio.nivel)?.nombre;

  return (
    <View
      style={[
        styles.fila,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: elegido ? theme.accent : theme.border,
        },
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ver en qué consiste ${ejercicio.nombre}`}
        onPress={onVer}
        style={({ pressed }) => [styles.zonaFoto, pressed && styles.presionado]}>
        {ejercicio.imagen ? (
          <Image
            source={{ uri: ejercicio.imagen }}
            style={styles.foto}
            contentFit="cover"
            transition={150}
            accessibilityIgnoresInvertColors
          />
        ) : (
          // Algunos ejercicios no tienen foto en la fuente: mostramos su inicial.
          <View style={[styles.foto, styles.sinFoto, { backgroundColor: theme.accentSoft }]}>
            <ThemedText type="smallBold" style={{ color: theme.accent }}>
              {ejercicio.nombre.charAt(0)}
            </ThemedText>
          </View>
        )}

      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityState={onElegir ? { selected: elegido } : undefined}
        onPress={onElegir ?? onVer}
        style={({ pressed }) => [styles.zonaTexto, pressed && styles.presionado]}>
        <View style={styles.texto}>
          <ThemedText type="smallBold">{ejercicio.nombre}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {nivel} · {NOMBRE_EQUIPO[ejercicio.equipo]} · {NOMBRE_CATEGORIA[ejercicio.categoria]}
          </ThemedText>
        </View>

        {onElegir ? (
          <View
            style={[
              styles.marca,
              elegido
                ? { backgroundColor: theme.accentFill, borderColor: theme.accentFill }
                : { borderColor: theme.border },
            ]}>
            {elegido && <Icono nombre="check" color={theme.onAccent} tamano={16} />}
          </View>
        ) : (
          <Icono nombre="flecha" color={theme.textSecondary} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    borderRadius: Radius.boton,
    borderWidth: 1.5,
  },
  // El margen va dentro de cada zona, para que no queden huecos sin respuesta.
  zonaFoto: {
    justifyContent: 'center',
    padding: Spacing.two,
  },
  zonaTexto: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.two,
  },
  foto: {
    width: 56,
    height: 56,
    borderRadius: 12,
  },
  sinFoto: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: {
    flex: 1,
    gap: 2,
  },
  marca: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presionado: {
    opacity: 0.7,
  },
});
