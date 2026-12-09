/**
 * Letra del rango con estilo de videojuego (E, D, C, B, A, S): gruesa,
 * inclinada, con contorno oscuro, relieve 3D hacia abajo y relleno "cromado"
 * (blanco arriba y un tono claro del rango abajo).
 *
 * Se dibuja apilando copias de la misma letra, de atrás hacia delante:
 *
 *   1. Relieve: copias oscuras desplazadas hacia abajo → parece que tiene grosor.
 *   2. Contorno: 8 copias del color profundo alrededor (arriba, abajo, lados y
 *      diagonales) → un borde grueso.
 *   3. Relleno: la letra en blanco.
 *   4. Mitad de abajo: la letra en el tono claro, recortada para que solo se
 *      vea su parte inferior → efecto cromado con corte nítido.
 *
 * Así no hace falta ningún paquete extra y se ve igual en el teléfono y en la web.
 * CENTRADO: el contorno crece igual hacia arriba y hacia abajo, pero el
 * relieve solo hacia abajo, así que el dibujo completo queda más bajo en
 * media profundidad: se sube eso. Además, en la web la fuente del sistema
 * (Segoe UI en Windows) coloca las mayúsculas algo por debajo del centro de
 * su caja; AJUSTE_FUENTE lo compensa. En Android (Roboto) e iPhone (SF) ya
 * quedan centradas.
 *
 * FUENTE: a propósito NO usa Poppins (la fuente del resto de la app) sino la
 * del sistema, por eso usa Text de React Native y no ThemedText.
 * Todo escala con `tamano` (el tamaño de la letra).
 */
import { Platform, StyleSheet, Text, View } from 'react-native';

export type ColoresLetra = {
  /** Relleno de la mitad de arriba. */
  arriba: string;
  /** Relleno de la mitad de abajo. */
  abajo: string;
  /** Borde grueso alrededor. */
  contorno: string;
  /** Sombra del relieve 3D. */
  relieve: string;
};

type LetraRangoProps = {
  letra: string;
  /** Tamaño de la letra, en píxeles. */
  tamano: number;
  colores: ColoresLetra;
};

/** Altura (relativa a la caja) donde cambia el color del relleno: más o menos la mitad de la letra. */
const CORTE = 0.55;

/**
 * Cuánto (en proporción del tamaño de la letra) quedan las mayúsculas por
 * debajo del centro de su caja. Web: término medio entre Segoe UI (Windows,
 * 0,064) y Roboto (Android, −0,013).
 */
const AJUSTE_FUENTE = Platform.OS === 'web' ? 0.03 : 0;

/** Las 8 direcciones del contorno: lados y diagonales. */
const DIRECCIONES = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
] as const;

export function LetraRango({ letra, tamano, colores }: LetraRangoProps) {
  const alto = Math.round(tamano * 1.2);
  const ancho = Math.round(tamano * 1.4);
  const grosor = Math.max(1, Math.round(tamano * 0.07));
  const profundidad = Math.max(1, Math.round(tamano * 0.1));
  const corte = Math.round(alto * CORTE);
  const subida = profundidad / 2 + tamano * AJUSTE_FUENTE;

  /** Una copia de la letra, desplazada (dx, dy) píxeles. */
  const copia = (color: string, dx: number, dy: number, clave: string) => (
    <Text
      key={clave}
      style={[
        styles.texto,
        { fontSize: tamano, lineHeight: alto, width: ancho, color, left: dx, top: dy },
      ]}>
      {letra}
    </Text>
  );

  // Relieve: de grosor+1 a grosor+profundidad píxeles hacia abajo.
  const relieve = Array.from({ length: profundidad }, (_, i) =>
    copia(colores.relieve, 0, grosor + i + 1, `relieve-${i}`),
  );
  const contorno = DIRECCIONES.map(([x, y]) =>
    copia(colores.contorno, x * grosor, y * grosor, `contorno-${x}-${y}`),
  );

  return (
    <View
      style={[
        styles.caja,
        { width: ancho, height: alto, transform: [{ translateY: -subida }, { skewX: '-10deg' }] },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {relieve}
      {contorno}
      {copia(colores.arriba, 0, 0, 'relleno')}
      {/* Ventana que solo deja ver la parte de abajo de la letra. */}
      <View style={[styles.mitadAbajo, { top: corte, height: alto - corte }]}>
        {copia(colores.abajo, 0, -corte, 'abajo')}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // La caja va subida e inclinada como las letras de la referencia (transform en línea).
  caja: {
    position: 'relative',
  },
  texto: {
    position: 'absolute',
    fontWeight: 900,
    textAlign: 'center',
    includeFontPadding: false,
  },
  mitadAbajo: {
    position: 'absolute',
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
});
