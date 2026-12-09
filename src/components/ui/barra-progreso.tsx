/**
 * Barra de progreso horizontal (XP, ejercicios completados, descanso).
 * `fraccion` va de 0 (vacía) a 1 (llena); valores fuera de rango se recortan.
 */
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type BarraProgresoProps = {
  fraccion: number;
  /** Texto para lectores de pantalla, por ejemplo "Progreso al rango D". */
  etiqueta: string;
  grosor?: number;
  /** Color del relleno. Por defecto, el morado de la app. */
  color?: string;
};

export function BarraProgreso({ fraccion, etiqueta, grosor = 10, color }: BarraProgresoProps) {
  const theme = useTheme();
  const valor = Math.min(1, Math.max(0, fraccion));
  // El ancho usa decimales (crece suave al animarse); el lector de pantalla, un entero.
  const porcentaje = Math.round(valor * 100);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={etiqueta}
      accessibilityValue={{ min: 0, max: 100, now: porcentaje }}
      style={[
        styles.pista,
        { height: grosor, borderRadius: grosor / 2, backgroundColor: theme.backgroundSelected },
      ]}>
      <View
        style={{
          width: `${valor * 100}%`,
          height: '100%',
          borderRadius: grosor / 2,
          backgroundColor: color ?? theme.accent,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pista: {
    overflow: 'hidden',
  },
});
