/**
 * Selector del modo de color: Claro u Oscuro.
 * Lee y cambia la preferencia compartida (context/preferencia-tema.tsx).
 */
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { usePreferenciaTema, type PreferenciaTema } from '@/context/preferencia-tema';

import { Chip } from './chip';
import type { NombreIcono } from './icono';

const OPCIONES: { valor: PreferenciaTema; texto: string; icono: NombreIcono }[] = [
  { valor: 'claro', texto: 'Claro', icono: 'sol' },
  { valor: 'oscuro', texto: 'Oscuro', icono: 'luna' },
];

export function SelectorTema() {
  const { preferencia, cambiarPreferencia } = usePreferenciaTema();

  return (
    <View style={styles.fila} accessibilityRole="radiogroup" accessibilityLabel="Modo de color">
      {OPCIONES.map((opcion) => (
        <Chip
          key={opcion.valor}
          texto={opcion.texto}
          icono={opcion.icono}
          seleccionado={preferencia === opcion.valor}
          onPress={() => cambiarPreferencia(opcion.valor)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
});
