/**
 * Contador con botones − y + (por ejemplo, "Series: − 3 +").
 * No deja bajar del mínimo ni pasar del máximo.
 */
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';

import { BotonIcono } from './boton-icono';
import { ThemedText } from './themed-text';

type ContadorProps = {
  etiqueta: string;
  valor: number;
  min: number;
  max: number;
  onCambiar: (valor: number) => void;
  /** Espacio entre la etiqueta y los botones. */
  separacion?: number;
};

export function Contador({
  etiqueta,
  valor,
  min,
  max,
  onCambiar,
  separacion = Spacing.three,
}: ContadorProps) {
  return (
    <View style={[styles.contenedor, { gap: separacion }]}>
      <ThemedText type="small" themeColor="textSecondary">
        {etiqueta}
      </ThemedText>
      <View style={styles.fila}>
        <BotonIcono
          icono="menos"
          etiqueta={`Menos ${etiqueta.toLowerCase()}`}
          deshabilitado={valor <= min}
          onPress={() => onCambiar(Math.max(min, valor - 1))}
        />
        <ThemedText type="smallBold" style={styles.valor}>
          {valor}
        </ThemedText>
        <BotonIcono
          icono="mas"
          etiqueta={`Más ${etiqueta.toLowerCase()}`}
          deshabilitado={valor >= max}
          onPress={() => onCambiar(Math.min(max, valor + 1))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    // La etiqueta queda centrada sobre los botones.
    alignItems: 'center',
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  valor: {
    fontSize: 18,
    minWidth: 28,
    textAlign: 'center',
  },
});
