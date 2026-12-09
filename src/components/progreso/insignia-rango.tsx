/**
 * Insignia de rango: la letra dentro de un emblema en forma de rombo.
 *
 *        ◇   ← anillo exterior (contorno)
 *       ◆E◆  ← rombo relleno con la letra en el centro
 *
 * Se dibuja solo con Views girados 45°, sin imágenes, así que escala a
 * cualquier tamaño. Los colores de cada rango están en constants/rangos.ts.
 * En modo oscuro el anillo exterior se aclara para que el emblema no se
 * pierda contra el fondo.
 *
 * También exporta MarcasNivel: una fila de rombos pequeños que indica en
 * qué escalón de los 6 rangos está el usuario.
 */
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { INSIGNIA_RANGO, RANGOS } from '@/constants/rangos';
import { usePreferenciaTema } from '@/context/preferencia-tema';
import { useTheme } from '@/hooks/use-theme';
import type { RangoId } from '@/types/progreso';

type InsigniaRangoProps = {
  rango: RangoId;
  /** Ancho y alto total de la insignia, en píxeles. */
  tamano?: number;
};

export function InsigniaRango({ rango, tamano = 64 }: InsigniaRangoProps) {
  const theme = useTheme();
  const { esquema } = usePreferenciaTema();
  const estilo = INSIGNIA_RANGO[rango];
  const esS = rango === 'S';
  const oscuro = esquema === 'dark';

  // Color del anillo exterior. En modo oscuro los rombos más oscuros (B, A, S) se
  // confundirían con el fondo, así que el anillo usa el morado claro del tema.
  let colorAnillo: string = estilo.relleno;
  if (esS) colorAnillo = estilo.acento;
  else if (oscuro) colorAnillo = theme.accent;

  // Un cuadrado de lado L girado 45° ocupa L·√2 de ancho: lo ajustamos para que quepa.
  const ladoAnillo = tamano * 0.7;
  const ladoRombo = tamano * 0.54;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Rango ${rango}, ${estilo.nombre}`}
      style={[styles.contenedor, { width: tamano, height: tamano }]}>
      {/* Anillo exterior */}
      <View
        style={[
          styles.rombo,
          {
            width: ladoAnillo,
            height: ladoAnillo,
            borderRadius: ladoAnillo * 0.16,
            borderWidth: Math.max(2, tamano * 0.035),
            borderColor: colorAnillo,
            opacity: esS ? 1 : oscuro ? 0.85 : 0.55,
          },
        ]}
      />
      {/* Rombo relleno, con un borde interior claro que le da relieve */}
      <View
        style={[
          styles.rombo,
          {
            width: ladoRombo,
            height: ladoRombo,
            borderRadius: ladoRombo * 0.16,
            backgroundColor: estilo.relleno,
            borderWidth: Math.max(1.5, tamano * 0.025),
            borderColor: esS
              ? estilo.acento
              : oscuro
                ? 'rgba(255,255,255,0.4)'
                : 'rgba(255,255,255,0.28)',
          },
        ]}
      />
      {/* Letra (no gira: va encima, centrada) */}
      <ThemedText
        style={[
          styles.letra,
          {
            color: estilo.acento,
            fontSize: tamano * 0.34,
            lineHeight: tamano * 0.4,
          },
        ]}>
        {rango}
      </ThemedText>
    </View>
  );
}

type MarcasNivelProps = {
  rango: RangoId;
};

/** Seis rombos pequeños: rellenos hasta el rango actual, vacíos el resto. */
export function MarcasNivel({ rango }: MarcasNivelProps) {
  const theme = useTheme();
  const nivel = RANGOS.findIndex((r) => r.id === rango);

  return (
    <View
      style={styles.marcas}
      accessible
      accessibilityLabel={`Nivel ${nivel + 1} de ${RANGOS.length}`}>
      {RANGOS.map((r, i) => (
        <View
          key={r.id}
          style={[
            styles.marca,
            { backgroundColor: i <= nivel ? theme.accent : theme.backgroundSelected },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rombo: {
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
  },
  letra: {
    fontWeight: 900,
    textAlign: 'center',
    // Sombra suave para que la letra "salga" del rombo.
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  marcas: {
    flexDirection: 'row',
    gap: 5,
  },
  marca: {
    width: 8,
    height: 8,
    borderRadius: 1.5,
    transform: [{ rotate: '45deg' }],
  },
});
