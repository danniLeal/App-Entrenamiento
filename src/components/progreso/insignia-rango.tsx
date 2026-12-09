/**
 * Insignia de rango: la letra dentro de un emblema en forma de rombo,
 * dibujado por capas (de atrás hacia delante):
 *
 *        ✦              ← destellos (solo A y S)
 *       ◇ ◇             ← anillo extra (desde el rango C)
 *      ◇ ◆E◆ ◇          ← anillo + rombo con DEGRADADO y brillo alrededor
 *       ◇ ◇
 *        ✦
 *
 * - El rombo tiene un degradado del tono claro al profundo del rango y un
 *   reflejo de luz en la punta de arriba, para que parezca una gema.
 * - Cuanto más alto el rango, más adornos: anillo extra desde C y
 *   destellos en A y S (dorados en S).
 * - Bloqueado: todo en gris, plano y con candado; no revela su color.
 * - Los adornos solo se dibujan si la insignia mide 56 px o más (en tamaños
 *   pequeños no se distinguirían).
 *
 * Se dibuja con Views girados 45° y expo-linear-gradient, sin imágenes, así
 * que escala a cualquier tamaño. Colores: constants/rangos.ts.
 *
 * También exporta MarcasNivel: una fila de rombos pequeños que indica en
 * qué escalón de los 6 rangos está el usuario.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { Icono } from '@/components/ui/icono';
import { ThemedText } from '@/components/ui/themed-text';
import { colorRango, INSIGNIA_RANGO, RANGOS } from '@/constants/rangos';
import { usePreferenciaTema } from '@/context/preferencia-tema';
import { useTheme } from '@/hooks/use-theme';
import type { RangoId } from '@/types/progreso';

/** Tamaño mínimo para dibujar anillo extra y destellos. */
const TAMANO_ADORNOS = 56;

type InsigniaRangoProps = {
  rango: RangoId;
  /** Ancho y alto total de la insignia, en píxeles. */
  tamano?: number;
  /** En gris y con candado: rango que aún no se ha alcanzado. */
  bloqueado?: boolean;
  /** true si va sobre un fondo oscuro fijo (cabecera de Rangos): usa los tonos claros. */
  sobreOscuro?: boolean;
};

export function InsigniaRango({
  rango,
  tamano = 64,
  bloqueado = false,
  sobreOscuro = false,
}: InsigniaRangoProps) {
  const theme = useTheme();
  const { esquema } = usePreferenciaTema();
  const estilo = INSIGNIA_RANGO[rango];
  const nivel = RANGOS.findIndex((r) => r.id === rango);
  const esS = rango === 'S';
  const conAdornos = !bloqueado && tamano >= TAMANO_ADORNOS;
  const anilloExtra = conAdornos && nivel >= 2; // C, B, A, S
  const destellos = conAdornos && nivel >= 4; // A, S

  // Color de anillos y destellos: el del rango (dorado en S); gris si está bloqueado.
  const colorRangoActual = esS ? estilo.letra : colorRango(rango, sobreOscuro ? 'dark' : esquema);
  const colorAnillo = bloqueado ? theme.textSecondary : colorRangoActual;
  const colorLetra = bloqueado ? theme.textSecondary : estilo.letra;

  // Un cuadrado de lado L girado 45° ocupa L·√2 de ancho: los tamaños están
  // pensados para que todo quepa dentro de `tamano`.
  const ladoExtra = tamano * 0.7;
  const ladoAnillo = tamano * (anilloExtra ? 0.6 : 0.68);
  const ladoRombo = tamano * (anilloExtra ? 0.46 : 0.52);
  const radio = (lado: number) => lado * 0.16;
  const ladoDestello = tamano * 0.09;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Rango ${rango}, ${estilo.nombre}${bloqueado ? ', bloqueado' : ''}`}
      style={[styles.contenedor, { width: tamano, height: tamano }]}>
      {/* Anillo extra, fino y suave (desde el rango C) */}
      {anilloExtra && (
        <View
          style={[
            styles.rombo,
            {
              width: ladoExtra,
              height: ladoExtra,
              borderRadius: radio(ladoExtra),
              borderWidth: Math.max(1, tamano * 0.018),
              borderColor: colorAnillo,
              opacity: 0.35,
            },
          ]}
        />
      )}

      {/* Anillo principal */}
      <View
        style={[
          styles.rombo,
          {
            width: ladoAnillo,
            height: ladoAnillo,
            borderRadius: radio(ladoAnillo),
            borderWidth: Math.max(2, tamano * 0.035),
            borderColor: colorAnillo,
            opacity: bloqueado ? 0.5 : esS ? 1 : 0.75,
          },
        ]}
      />

      {/* Rombo: degradado + reflejo. overflow hidden recorta ambos a su forma. */}
      <View
        style={[
          styles.rombo,
          styles.gema,
          {
            width: ladoRombo,
            height: ladoRombo,
            borderRadius: radio(ladoRombo),
            borderWidth: Math.max(1.5, tamano * 0.025),
            borderColor: bloqueado
              ? theme.border
              : esS
                ? estilo.letra
                : 'rgba(255,255,255,0.35)',
            backgroundColor: bloqueado ? theme.backgroundSelected : estilo.relleno,
            // Brillo alrededor, del color del rango.
            boxShadow: bloqueado ? undefined : `0 0 ${Math.round(tamano * 0.2)}px ${colorRangoActual}80`,
          },
        ]}>
        {!bloqueado && (
          <>
            {/* En el cuadrado girado, la esquina (0,0) es la punta de arriba del rombo. */}
            <LinearGradient
              colors={[estilo.brillo, estilo.relleno, estilo.profundo]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            {/* Reflejo de luz en la punta de arriba */}
            <View style={[styles.reflejo, { borderBottomRightRadius: ladoRombo * 0.5 }]} />
          </>
        )}
      </View>

      {/* Destellos en las cuatro puntas (A y S) */}
      {destellos &&
        (['arriba', 'abajo', 'izquierda', 'derecha'] as const).map((lado) => (
          <View
            key={lado}
            style={[
              styles.destello,
              {
                width: ladoDestello,
                height: ladoDestello,
                backgroundColor: colorRangoActual,
                ...(lado === 'arriba' && { top: 0, left: (tamano - ladoDestello) / 2 }),
                ...(lado === 'abajo' && { bottom: 0, left: (tamano - ladoDestello) / 2 }),
                ...(lado === 'izquierda' && { left: 0, top: (tamano - ladoDestello) / 2 }),
                ...(lado === 'derecha' && { right: 0, top: (tamano - ladoDestello) / 2 }),
              },
            ]}
          />
        ))}

      {/* Letra (no gira: va encima, centrada) */}
      <ThemedText
        style={[
          styles.letra,
          {
            color: colorLetra,
            fontSize: tamano * (anilloExtra ? 0.3 : 0.34),
            lineHeight: tamano * 0.4,
          },
        ]}>
        {rango}
      </ThemedText>

      {/* Candado en la esquina inferior derecha */}
      {bloqueado && (
        <View
          style={[
            styles.candado,
            {
              width: tamano * 0.36,
              height: tamano * 0.36,
              borderRadius: tamano * 0.18,
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}>
          <Icono nombre="candado" color={theme.textSecondary} tamano={tamano * 0.2} />
        </View>
      )}
    </View>
  );
}

type MarcasNivelProps = {
  rango: RangoId;
};

/** Seis rombos pequeños: cada uno con el color de su rango hasta el actual, vacíos el resto. */
export function MarcasNivel({ rango }: MarcasNivelProps) {
  const theme = useTheme();
  const { esquema } = usePreferenciaTema();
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
            { backgroundColor: i <= nivel ? colorRango(r.id, esquema) : theme.backgroundSelected },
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
  gema: {
    overflow: 'hidden',
  },
  reflejo: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '55%',
    height: '55%',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  destello: {
    position: 'absolute',
    borderRadius: 1.5,
    transform: [{ rotate: '45deg' }],
  },
  letra: {
    fontWeight: 900,
    textAlign: 'center',
    // Sombra suave para que la letra "salga" del rombo.
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  candado: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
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
