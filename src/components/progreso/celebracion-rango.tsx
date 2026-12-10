/**
 * Celebración a PANTALLA COMPLETA al subir de rango.
 *
 *   ┌──────────────────────────────┐
 *   │                              │
 *   │          ✦ ◆D◆ ✦             │  ← entra creciendo con un rebote;
 *   │                              │    detrás, un brillo que late
 *   │        ¡FELICIDADES!         │
 *   │     Subiste al rango D       │  ← los textos aparecen uno tras otro
 *   │         Aprendiz             │
 *   │    Ya conoces la rutina.     │
 *   │                              │
 *   │       [  Continuar  ]        │
 *   └──────────────────────────────┘
 *
 * Mismo estilo que la cabecera de la pantalla Rangos (cabecera-rangos.tsx):
 * degradado del color del rango, círculos decorativos y texto en blanco.
 *
 * Usa el Modal de React Native, que se dibuja por encima de toda la app
 * (también de la barra de título). Se cierra con "Continuar" o con el botón
 * "atrás" de Android. Con "reducir movimiento" se muestra sin animaciones.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton } from '@/components/ui/boton';
import { ThemedText } from '@/components/ui/themed-text';
import { INSIGNIA_RANGO } from '@/constants/rangos';
import { Spacing } from '@/constants/theme';
import type { RangoId } from '@/types/progreso';

import { InsigniaRango } from './insignia-rango';

const TAMANO_INSIGNIA = 170;
/** Cada texto aparece un poco después del anterior (milisegundos). */
const PASO_TEXTO_MS = 150;
/** Los textos empiezan cuando la insignia ya casi llegó a su tamaño. */
const INICIO_TEXTOS_MS = 450;

type CelebracionRangoProps = {
  /** Rango recién alcanzado, o null para no mostrar nada. */
  rango: RangoId | null;
  onCerrar: () => void;
};

export function CelebracionRango({ rango, onCerrar }: CelebracionRangoProps) {
  return (
    <Modal
      visible={rango !== null}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onCerrar}>
      {rango && <Contenido rango={rango} onCerrar={onCerrar} />}
    </Modal>
  );
}

function Contenido({ rango, onCerrar }: { rango: RangoId; onCerrar: () => void }) {
  const estilo = INSIGNIA_RANGO[rango];
  const reducirMovimiento = useReducedMotion();

  // Brillo detrás de la insignia: crece y se apaga una y otra vez.
  const latido = useSharedValue(0);
  useEffect(() => {
    if (reducirMovimiento) return;
    latido.set(
      withRepeat(
        withSequence(withTiming(1, { duration: 900 }), withTiming(0, { duration: 900 })),
        -1,
      ),
    );
  }, [latido, reducirMovimiento]);
  const estiloBrillo = useAnimatedStyle(() => ({
    opacity: 0.25 + latido.get() * 0.35,
    transform: [{ scale: 1 + latido.get() * 0.25 }],
  }));

  /** Entrada de cada texto: sube un poco mientras aparece, en orden. */
  const entradaTexto = (orden: number) =>
    FadeInDown.delay(INICIO_TEXTOS_MS + orden * PASO_TEXTO_MS).duration(400);

  return (
    <View style={styles.fondo} accessibilityViewIsModal>
      <LinearGradient
        colors={[estilo.relleno, estilo.profundo]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Círculos decorativos semitransparentes, como en la pantalla Rangos */}
      <View style={[styles.circulo, styles.circuloGrande]} />
      <View style={[styles.circulo, styles.circuloPequeno]} />

      <SafeAreaView style={styles.contenido}>
        <View style={styles.centro}>
          <View style={styles.zonaInsignia}>
            <Animated.View style={[styles.brillo, { backgroundColor: estilo.brillo }, estiloBrillo]} />
            <Animated.View entering={ZoomIn.springify().damping(9)}>
              <InsigniaRango rango={rango} tamano={TAMANO_INSIGNIA} sobreOscuro />
            </Animated.View>
          </View>

          <Animated.View entering={entradaTexto(0)}>
            <ThemedText type="smallBold" style={[styles.blanco, styles.antetitulo]}>
              ¡FELICIDADES!
            </ThemedText>
          </Animated.View>
          <Animated.View entering={entradaTexto(1)}>
            <ThemedText style={[styles.blanco, styles.subiste]}>Subiste al rango {rango}</ThemedText>
          </Animated.View>
          <Animated.View entering={entradaTexto(2)}>
            <ThemedText style={[styles.blanco, styles.nombre]}>{estilo.nombre}</ThemedText>
          </Animated.View>
          <Animated.View entering={entradaTexto(3)}>
            <ThemedText style={[styles.blanco, styles.lema]}>{estilo.lema}</ThemedText>
          </Animated.View>
        </View>

        <Animated.View entering={FadeIn.delay(INICIO_TEXTOS_MS + 5 * PASO_TEXTO_MS).duration(400)}>
          <Boton titulo="Continuar" onPress={onCerrar} />
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    overflow: 'hidden',
  },
  circulo: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  circuloGrande: {
    width: 420,
    height: 420,
    top: -160,
    right: -170,
  },
  circuloPequeno: {
    width: 280,
    height: 280,
    bottom: -110,
    left: -120,
  },
  contenido: {
    flex: 1,
    padding: Spacing.four,
    justifyContent: 'space-between',
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  zonaInsignia: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.four,
  },
  brillo: {
    position: 'absolute',
    width: TAMANO_INSIGNIA * 1.2,
    height: TAMANO_INSIGNIA * 1.2,
    borderRadius: TAMANO_INSIGNIA,
  },
  blanco: {
    color: '#FFFFFF',
    textAlign: 'center',
  },
  antetitulo: {
    fontSize: 14,
    letterSpacing: 3,
  },
  subiste: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 600,
  },
  nombre: {
    fontSize: 44,
    lineHeight: 52,
    fontWeight: 900,
  },
  lema: {
    fontSize: 16,
    lineHeight: 22,
    opacity: 0.9,
  },
});
