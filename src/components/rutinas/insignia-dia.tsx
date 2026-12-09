/**
 * Insignia del día: un cuadro redondeado con el día abreviado arriba y el
 * número del mes debajo, en la esquina de las tarjetas de rutina:
 *
 *   ┌─────┐
 *   │ Mié │
 *   │  9  │
 *   └─────┘
 *
 * - 'relleno': morado con texto blanco, para HOY.
 * - 'borde': borde morado, para el resto.
 * - 'apagado': gris, para una rutina que todavía no está disponible.
 */
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { useTheme } from '@/hooks/use-theme';

type InsigniaDiaProps = {
  /** Día abreviado: "Mié" (ver NOMBRE_DIA_CORTO en constants/dias.ts). */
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
    <View
      accessible
      accessibilityLabel={`${etiqueta} ${valor}`}
      style={[
        styles.cuadro,
        { backgroundColor: colores.fondo, borderColor: colores.borde },
        variante === 'relleno' && { boxShadow: `0 6px 16px ${theme.accentFill}55` },
      ]}>
      <ThemedText type="small" style={[styles.etiqueta, { color: colores.texto }]} numberOfLines={1}>
        {etiqueta}
      </ThemedText>
      <ThemedText style={[styles.valor, { color: colores.texto }]} numberOfLines={1}>
        {valor}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  cuadro: {
    width: 64,
    minHeight: 68,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  etiqueta: {
    fontSize: 13,
    lineHeight: 16,
  },
  valor: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: 800,
  },
});
