/**
 * Columna izquierda de las tarjetas de rutina (como en el historial del diseño):
 * el nombre del día arriba y, debajo, un círculo con el número del mes o la
 * abreviatura del día.
 * - 'relleno': círculo morado, para HOY.
 * - 'borde': círculo con borde morado, para el resto.
 * - 'apagado': círculo gris, para una rutina que todavía no está disponible.
 */
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { useTheme } from '@/hooks/use-theme';

type InsigniaDiaProps = {
  etiqueta: string;
  valor: string;
  variante?: 'relleno' | 'borde' | 'apagado';
};

export function InsigniaDia({ etiqueta, valor, variante = 'borde' }: InsigniaDiaProps) {
  const theme = useTheme();
  const colores =
    variante === 'relleno'
      ? { fondo: theme.accentFill, borde: theme.accentFill, texto: theme.onAccent }
      : variante === 'apagado'
        ? { fondo: theme.backgroundSelected, borde: theme.border, texto: theme.textSecondary }
        : { fondo: 'transparent', borde: theme.accent, texto: theme.accent };

  return (
    <View style={styles.columna}>
      <ThemedText type="small" themeColor="textSecondary">
        {etiqueta}
      </ThemedText>
      <View
        style={[
          styles.circulo,
          { backgroundColor: colores.fondo, borderColor: colores.borde },
        ]}>
        <ThemedText
          style={[styles.valor, { color: colores.texto }]}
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
