/**
 * Chip: botón pequeño en forma de píldora. Sirve para elegir entre opciones
 * (secciones, modo de tema). El chip seleccionado se rellena de morado y
 * muestra una marca ✓.
 */
import { Pressable, StyleSheet } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icono, type NombreIcono } from './icono';
import { ThemedText } from './themed-text';

type ChipProps = {
  texto: string;
  seleccionado?: boolean;
  /** Ícono opcional a la izquierda (si no está seleccionado). */
  icono?: NombreIcono;
  onPress: () => void;
};

export function Chip({ texto, seleccionado = false, icono, onPress }: ChipProps) {
  const theme = useTheme();
  const colorTexto = seleccionado ? theme.onAccent : theme.text;
  const iconoVisible = seleccionado ? 'check' : icono;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: seleccionado }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: seleccionado ? theme.accentFill : theme.backgroundSelected },
        pressed && styles.presionado,
      ]}>
      {iconoVisible && <Icono nombre={iconoVisible} color={colorTexto} tamano={16} />}
      <ThemedText type="smallBold" style={{ color: colorTexto }}>
        {texto}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.chip,
  },
  presionado: {
    opacity: 0.7,
  },
});
