/**
 * Campo de texto con los colores del tema (buscador, nombre de la rutina...).
 * Puede llevar un ícono a la izquierda y un "accesorio" a la derecha
 * (por ejemplo, el botón para ver la contraseña).
 */
import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { FUENTE, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icono, type NombreIcono } from './icono';

type CampoTextoProps = TextInputProps & {
  icono?: NombreIcono;
  accesorio?: ReactNode;
};

export function CampoTexto({ icono, accesorio, style, onFocus, onBlur, ...resto }: CampoTextoProps) {
  const theme = useTheme();
  // Con el cursor dentro, el borde toma el color de acento.
  const [enfocado, setEnfocado] = useState(false);

  return (
    <View
      style={[
        styles.contenedor,
        { backgroundColor: theme.backgroundElement, borderColor: enfocado ? theme.accent : theme.border },
      ]}>
      {icono && <Icono nombre={icono} color={theme.textSecondary} tamano={18} />}
      <TextInput
        placeholderTextColor={theme.textSecondary}
        style={[styles.entrada, { color: theme.text, fontFamily: FUENTE }, style]}
        onFocus={(e) => {
          setEnfocado(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setEnfocado(false);
          onBlur?.(e);
        }}
        {...resto}
      />
      {accesorio}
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
