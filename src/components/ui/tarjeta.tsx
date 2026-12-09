/**
 * Tarjeta: el bloque redondeado sobre el que se presenta casi todo el contenido.
 * - 'normal': fondo de tarjeta con un borde sutil.
 * - 'destacada': borde morado, para lo que está en curso.
 */
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type TarjetaProps = ViewProps & {
  variante?: 'normal' | 'destacada';
  style?: StyleProp<ViewStyle>;
};

export function Tarjeta({ variante = 'normal', style, ...resto }: TarjetaProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.tarjeta,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: variante === 'destacada' ? theme.accent : theme.border,
        },
        style,
      ]}
      {...resto}
    />
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    padding: Spacing.three + Spacing.one,
    borderRadius: Radius.tarjeta,
    borderWidth: 1.5,
    gap: Spacing.three,
  },
});
