/**
 * Campo de texto con los colores del tema (buscador, nombre de la rutina...).
 * Puede llevar un ícono a la izquierda.
 */
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { FUENTE, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icono, type NombreIcono } from './icono';

type CampoTextoProps = TextInputProps & {
  icono?: NombreIcono;
};

export function CampoTexto({ icono, style, ...resto }: CampoTextoProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.contenedor,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}>
      {icono && <Icono nombre={icono} color={theme.textSecondary} tamano={18} />}
      <TextInput
        placeholderTextColor={theme.textSecondary}
        style={[styles.entrada, { color: theme.text, fontFamily: FUENTE }, style]}
        {...resto}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: 50,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.boton,
    borderWidth: 1.5,
  },
  entrada: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.two,
  },
});
