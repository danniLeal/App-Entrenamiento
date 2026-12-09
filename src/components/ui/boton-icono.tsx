/**
 * Botón redondo que solo muestra un ícono (menú, cerrar, cambiar tema).
 * Se puede deshabilitar (se ve atenuado).
 * Como no tiene texto visible, exige una `etiqueta` para los lectores de pantalla.
 */
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { Icono, type NombreIcono } from './icono';

type BotonIconoProps = {
  icono: NombreIcono;
  etiqueta: string;
  onPress: () => void;
  deshabilitado?: boolean;
};

export function BotonIcono({ icono, etiqueta, onPress, deshabilitado = false }: BotonIconoProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      accessibilityState={{ disabled: deshabilitado }}
      disabled={deshabilitado}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.boton,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        (pressed || deshabilitado) && styles.presionado,
      ]}>
      <Icono nombre={icono} color={theme.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presionado: {
    opacity: 0.6,
  },
});
