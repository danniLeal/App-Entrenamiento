/**
 * Tarjeta principal del rango (Inicio):
 *
 *   ◆E◆   Novato
 *          Rango E · 0 XP
 *          ◆ ◇ ◇ ◇ ◇ ◇      ← escalón 1 de 6
 *
 *   Camino al rango D                0 / 500 XP
 *   ◆E◆ ━━━━━━━━━━━━━━━━━━━━━━━━━━━ ◆D◆
 *   Faltan 500 XP. Completa rutinas para sumar XP.
 *
 * La insignia grande va entre dos pesas (como una mancuerna) y arriba a la
 * izquierda hay una franja corta del color del rango.
 * Tocar la insignia grande abre la pantalla Rangos (todos los rangos).
 * Los textos de XP y la barra usan el color del rango actual, y el fondo
 * lleva un degradado suave de ese color (de la esquina de arriba hacia abajo).
 *
 * Recibe la XP y calcula todo con utils/rangos.ts; no sabe de dónde sale esa XP.
 *
 * ANIMACIÓN: cuando la XP cambia, el número cuenta hasta el nuevo valor y
 * todo lo demás (barra, rango, XP que falta) se calcula a partir de ese
 * número animado. Así la barra crece al mismo ritmo que el contador y, si
 * se alcanza un rango nuevo, la insignia cambia justo al cruzar el umbral.
 * Mientras sube, junto a la XP aparece la ganancia ("+100 XP").
 *
 * `pausado` congela la animación mientras la pantalla no se ve; al volver
 * a estar a la vista, cuenta desde el valor anterior hasta el nuevo.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { BarraProgreso } from '@/components/ui/barra-progreso';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { colorRango, INSIGNIA_RANGO } from '@/constants/rangos';
import { Radius, Spacing } from '@/constants/theme';
import { usePreferenciaTema } from '@/context/preferencia-tema';
import { useNumeroAnimado } from '@/hooks/use-numero-animado';
import { useTheme } from '@/hooks/use-theme';
import { calcularProgresoRango } from '@/utils/rangos';

import { InsigniaRango, MarcasNivel } from './insignia-rango';

type TarjetaRangoProps = {
  xp: number;
  /** true mientras la pantalla está oculta: la animación espera a que vuelva. */
  pausado?: boolean;
};

/** Espera a que termine la transición entre pantallas antes de contar. */
const RETRASO_ANIMACION_MS = 400;

export function TarjetaRango({ xp, pausado = false }: TarjetaRangoProps) {
  const theme = useTheme();
  const { valor: xpAnimada, ganancia } = useNumeroAnimado(xp, {
    pausado,
    retrasoMs: RETRASO_ANIMACION_MS,
  });
  // La barra usa el valor con decimales para crecer suave; el texto, la parte entera.
  const { actual, siguiente, fraccion } = calcularProgresoRango(xpAnimada);
  const xpVisible = Math.floor(xpAnimada);
  const xpFaltante = siguiente ? siguiente.xpMinima - xpVisible : null;
  const { esquema } = usePreferenciaTema();
  const color = colorRango(actual.id, esquema);

  return (
    <Tarjeta style={[styles.tarjeta, { borderColor: `${color}55` }]}>
      {/* Fondo: el color del rango, de suave (22 = 13 %) a transparente (00). */}
      <LinearGradient
        colors={[`${color}22`, `${color}00`]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={[StyleSheet.absoluteFill, styles.sinToques]}
      />
      {/* Franja de color arriba a la izquierda */}
      <View style={[styles.franja, { backgroundColor: color }]} />

      {/* Insignia grande y datos del rango actual */}
      <View style={styles.cabecera}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Rango ${actual.id}, ${INSIGNIA_RANGO[actual.id].nombre}. Ver todos los rangos`}
          onPress={() => router.push('/rangos')}
          style={({ pressed }) => [styles.insignia, pressed && styles.presionado]}>
          <View style={styles.mancuerna}>
            <Pesa color={color} lado="izquierda" />
            <InsigniaRango rango={actual.id} tamano={96} />
            <Pesa color={color} lado="derecha" />
          </View>
          <ThemedText type="smallBold" style={[styles.verRangos, { color }]}>
            Ver rangos
          </ThemedText>
        </Pressable>
        <View style={styles.datos}>
          <ThemedText type="small" themeColor="textSecondary">
            Rango actual
          </ThemedText>
          <ThemedText style={styles.nombre} numberOfLines={1}>
            {INSIGNIA_RANGO[actual.id].nombre}
          </ThemedText>
          <View style={styles.filaXp}>
            <ThemedText type="smallBold" style={{ color }}>
              Rango {actual.id} · {xpVisible} XP
            </ThemedText>
            {ganancia > 0 && (
              <View style={[styles.ganancia, { backgroundColor: theme.accentFill }]}>
                <ThemedText type="smallBold" style={{ color: theme.onAccent }}>
                  +{ganancia} XP
                </ThemedText>
              </View>
            )}
          </View>
          <View style={styles.marcas}>
            <MarcasNivel rango={actual.id} />
          </View>
        </View>
      </View>

      {/* Progreso hacia el siguiente rango */}
      {siguiente ? (
        <View style={styles.progreso}>
          <View style={styles.filaTitulo}>
            <ThemedText type="smallBold">Camino al rango {siguiente.id}</ThemedText>
            <ThemedText type="smallBold" style={{ color }}>
              {xpVisible} / {siguiente.xpMinima} XP
            </ThemedText>
          </View>
          <View style={styles.filaBarra}>
            <InsigniaRango rango={actual.id} tamano={30} />
            <View style={styles.barra}>
              <BarraProgreso
                fraccion={fraccion}
                etiqueta={`Progreso al rango ${siguiente.id}`}
                grosor={12}
                color={color}
              />
            </View>
            {/* El siguiente rango aún no se alcanzó: se ve bloqueado, sin su color. */}
            <InsigniaRango rango={siguiente.id} tamano={30} bloqueado />
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            Faltan {xpFaltante} XP. Completa rutinas para sumar XP.
          </ThemedText>
        </View>
      ) : (
        <ThemedText type="small" themeColor="textSecondary">
          Has alcanzado el rango más alto.
        </ThemedText>
      )}
    </Tarjeta>
  );
}

/**
 * Pesa de la mancuerna: un disco grande junto a la insignia y uno pequeño
 * por fuera, unidos a la insignia por un trozo de barra.
 */
function Pesa({ color, lado }: { color: string; lado: 'izquierda' | 'derecha' }) {
  const piezas = [
    <View key="chico" style={[styles.discoChico, { backgroundColor: `${color}99` }]} />,
    <View key="grande" style={[styles.discoGrande, { backgroundColor: color }]} />,
    <View key="barra" style={[styles.barraPesa, { backgroundColor: color }]} />,
  ];
  return (
    <View style={styles.pesa} accessible={false}>
      {lado === 'izquierda' ? piezas : piezas.reverse()}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    overflow: 'hidden',
  },
  // El degradado es decorativo: los toques pasan a través de él.
  sinToques: {
    pointerEvents: 'none',
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  franja: {
    position: 'absolute',
    top: 0,
    left: Spacing.four,
    width: 96,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  insignia: {
    alignItems: 'center',
  },
  mancuerna: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pesa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  discoChico: {
    width: 5,
    height: 20,
    borderRadius: 2,
  },
  discoGrande: {
    width: 8,
    height: 34,
    borderRadius: 3,
  },
  barraPesa: {
    width: 4,
    height: 5,
  },
  verRangos: {
    fontSize: 12,
    lineHeight: 16,
  },
  presionado: {
    opacity: 0.6,
  },
  datos: {
    flex: 1,
    gap: 2,
  },
  nombre: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: 800,
  },
  filaXp: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  ganancia: {
    borderRadius: Radius.chip,
    paddingHorizontal: Spacing.two,
    paddingVertical: 1,
  },
  marcas: {
    marginTop: Spacing.two,
    marginLeft: 2,
  },
  progreso: {
    gap: Spacing.two,
  },
  filaTitulo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  filaBarra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  barra: {
    flex: 1,
  },
});
