/**
 * Una fila del catálogo: foto, nombre, nivel y equipo.
 * - Sin `onPress`: solo informa (Explorar ejercicios).
 * - Con `onPress`: se puede tocar para elegirlo (Crear rutina); si está
 *   `elegido`, se resalta con borde morado y una marca ✓.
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
  onPress?: () => void;
  elegido?: boolean;
};

export function FilaEjercicio({ ejercicio, onPress, elegido = false }: FilaEjercicioProps) {
  const theme = useTheme();
  const nivel = NIVELES.find((n) => n.id === ejercicio.nivel)?.nombre;

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={onPress ? { selected: elegido } : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.fila,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: elegido ? theme.accent : theme.border,
        },
        pressed && styles.presionado,
      ]}>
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

      <View style={styles.texto}>
        <ThemedText type="smallBold">{ejercicio.nombre}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {nivel} · {NOMBRE_EQUIPO[ejercicio.equipo]} · {NOMBRE_CATEGORIA[ejercicio.categoria]}
        </ThemedText>
      </View>

      {onPress && (
        <View
          style={[
            styles.marca,
            elegido
              ? { backgroundColor: theme.accentFill, borderColor: theme.accentFill }
              : { borderColor: theme.border },
          ]}>
          {elegido && <Icono nombre="check" color={theme.onAccent} tamano={16} />}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.two,
    borderRadius: Radius.boton,
    borderWidth: 1.5,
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
