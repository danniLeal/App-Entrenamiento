/**
 * Contenedor base de todas las pantallas: fondo del tema, márgenes
 * y desplazamiento vertical. Así cada pantalla no repite este código.
 */
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type PantallaProps = {
  children: ReactNode;
  /**
   * true en pantallas sin barra de título (las pestañas), para no
   * quedar debajo del reloj o la cámara del teléfono.
   */
  sinEncabezado?: boolean;
};

export function Pantalla({ children, sinEncabezado = false }: PantallaProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.contenido,
        sinEncabezado && { paddingTop: insets.top + Spacing.three },
      ]}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: {
    padding: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
});
