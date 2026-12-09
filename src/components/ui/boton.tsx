/**
 * Botón grande y fácil de pulsar (pensado para usarse mientras se entrena).
 * - 'primario': acción principal de la pantalla, relleno morado y texto blanco.
 * - 'secundario': acciones de menor importancia, fondo neutro.
 * Puede llevar un ícono a la izquierda del texto.
 */
import { Pressable, StyleSheet } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icono, type NombreIcono } from './icono';
import { ThemedText } from './themed-text';

type BotonProps = {
  titulo: string;
  /** Opcional: un botón deshabilitado no necesita acción. */
  onPress?: () => void;
  variante?: 'primario' | 'secundario';
  icono?: NombreIcono;
  deshabilitado?: boolean;
};

export function Boton({
  titulo,
  onPress,
  variante = 'primario',
  icono,
  deshabilitado = false,
}: BotonProps) {
  const theme = useTheme();
  const esPrimario = variante === 'primario';
  const colorTexto = esPrimario ? theme.onAccent : theme.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: deshabilitado }}
      disabled={deshabilitado}
      onPress={onPress}
      style={({ pressed }) => [
        styles.boton,
        { backgroundColor: esPrimario ? theme.accentFill : theme.backgroundSelected },
        (pressed || deshabilitado) && styles.atenuado,
      ]}>
      {icono && <Icono nombre={icono} color={colorTexto} tamano={18} />}
      <ThemedText type="smallBold" style={[styles.texto, { color: colorTexto }]}>
        {titulo}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    minHeight: 54,
    flexDirection: 'row',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.boton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: {
    fontSize: 16,
  },
  atenuado: {
    opacity: 0.5,
  },
});
