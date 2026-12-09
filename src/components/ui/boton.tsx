/**
 * Botón grande y fácil de pulsar (pensado para usarse mientras se entrena).
 * - 'primario': acción principal de la pantalla, relleno azul (accentFill) y texto blanco.
 * - 'secundario': acciones de menor importancia, fondo neutro.
 * Puede llevar un ícono a la izquierda del texto.
 * `inclinado`: el fondo se dibuja como un paralelogramo (acción destacada de
 * Inicio); el texto y el ícono se quedan rectos.
 */
import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icono, type NombreIcono } from './icono';
import { ThemedText } from './themed-text';

type BotonProps = {
  titulo: string;
  /** Opcional: un botón deshabilitado no necesita acción. */
  onPress?: () => void;
  variante?: 'primario' | 'secundario';
  icono?: NombreIcono;
  deshabilitado?: boolean;
  /** Fondo inclinado (paralelogramo). */
  inclinado?: boolean;
};

export function Boton({
  titulo,
  onPress,
  variante = 'primario',
  icono,
  deshabilitado = false,
  inclinado = false,
}: BotonProps) {
  const theme = useTheme();
  const esPrimario = variante === 'primario';
  const colorTexto = esPrimario ? theme.onAccent : theme.text;
  const colorFondo = esPrimario ? theme.accentFill : theme.backgroundSelected;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: deshabilitado }}
      disabled={deshabilitado}
      onPress={onPress}
      style={({ pressed }) => [
        styles.boton,
        // Inclinado: el color va en la capa girada de abajo, no en el botón.
        inclinado ? styles.botonInclinado : { backgroundColor: colorFondo },
        (pressed || deshabilitado) && styles.atenuado,
      ]}>
      {inclinado && (
        <View
          style={[
            styles.fondoInclinado,
            { backgroundColor: colorFondo },
            esPrimario && { boxShadow: `0 8px 20px ${theme.accentFill}55` },
          ]}
        />
      )}
      {icono && <Icono nombre={icono} color={colorTexto} tamano={18} />}
      <ThemedText type="smallBold" style={[styles.texto, { color: colorTexto }]}>
        {titulo}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    minHeight: 54,
    flexDirection: 'row',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.boton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonInclinado: {
    // Deja sitio a las puntas del paralelogramo, que sobresalen al inclinarse.
    marginHorizontal: Spacing.two,
  },
  fondoInclinado: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 6,
    transform: [{ skewX: '-14deg' }],
    pointerEvents: 'none',
  },
  texto: {
    fontSize: 16,
  },
  atenuado: {
    opacity: 0.5,
  },
});
