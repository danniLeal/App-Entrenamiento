/**
 * Columna izquierda de las tarjetas de rutina (como en el historial del diseño):
 * el nombre del día arriba y, debajo, un círculo con el número del mes o la
 * abreviatura del día.
 * - 'relleno': círculo morado, para HOY.
 * - 'borde': círculo con borde morado, para el resto.
 */
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { useTheme } from '@/hooks/use-theme';

type InsigniaDiaProps = {
  etiqueta: string;
  valor: string;
  variante?: 'relleno' | 'borde';
};

export function InsigniaDia({ etiqueta, valor, variante = 'borde' }: InsigniaDiaProps) {
  const theme = useTheme();
  const relleno = variante === 'relleno';

  return (
    <View style={styles.columna}>
      <ThemedText type="small" themeColor="textSecondary">
        {etiqueta}
      </ThemedText>
      <View
        style={[
          styles.circulo,
          relleno
            ? { backgroundColor: theme.accentFill, borderColor: theme.accentFill }
            : { borderColor: theme.accent },
        ]}>
        <ThemedText
          style={[styles.valor, { color: relleno ? theme.onAccent : theme.accent }]}
          numberOfLines={1}>
          {valor}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  columna: {
    alignItems: 'center',
    gap: 6,
    width: 72,
  },
  circulo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valor: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: 800,
  },
});
