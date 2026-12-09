/**
 * Cabecera de la pantalla Rangos: tu rango actual en grande, sobre un
 * degradado de su color.
 *
 *   ┌──────────────────────────────────────┐
 *   │        ✦ ◆E◆ ✦       (insignia)       │
 *   │         TU RANGO                       │
 *   │         Novato                         │
 *   │         Rango E · 120 XP               │
 *   │  ━━━━━━━━━━░░░░░░░░░░░░░░░░░░░░░░░░░   │
 *   │  Faltan 380 XP para el rango D         │
 *   └──────────────────────────────────────┘
 *
 * El texto va en blanco (también en Leyenda, que lleva borde carmesí) sobre los tonos medio y
 * profundo del rango: contraste de al menos 4,8:1.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { INSIGNIA_RANGO } from '@/constants/rangos';
import { Radius, Spacing } from '@/constants/theme';
import { calcularProgresoRango } from '@/utils/rangos';

import { InsigniaRango } from './insignia-rango';

/** 7000 → "7.000" */
function miles(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function CabeceraRangos({ xp }: { xp: number }) {
  const { actual, siguiente, fraccion, xpFaltante } = calcularProgresoRango(xp);
  const estilo = INSIGNIA_RANGO[actual.id];
  const esS = actual.id === 'S';
  // Blanco en todos los rangos: el carmesí sobre el carmesí de Leyenda no se leería bien.
  const colorPrincipal = '#FFFFFF';
  const valor = Math.min(1, Math.max(0, fraccion));

  return (
    <View
      style={[
        styles.contenedor,
        { boxShadow: `0 8px 24px ${estilo.relleno}55` },
        esS && { borderWidth: 2, borderColor: estilo.letra },
      ]}>
      <LinearGradient
        colors={[estilo.relleno, estilo.profundo]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Círculos decorativos semitransparentes, para dar profundidad */}
      <View style={[styles.circulo, styles.circuloGrande]} />
      <View style={[styles.circulo, styles.circuloPequeno]} />

      <InsigniaRango rango={actual.id} tamano={124} sobreOscuro />

      <View style={styles.textos}>
        <ThemedText type="smallBold" style={[styles.antetitulo, { color: colorPrincipal }]}>
          TU RANGO
        </ThemedText>
        <ThemedText style={[styles.nombre, { color: colorPrincipal }]}>{estilo.nombre}</ThemedText>
        <ThemedText type="smallBold" style={styles.blanco}>
          Rango {actual.id} · {miles(Math.floor(xp))} XP
        </ThemedText>
      </View>

      {siguiente ? (
        <View style={styles.progreso}>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel={`Progreso al rango ${siguiente.id}`}
            accessibilityValue={{ min: 0, max: 100, now: Math.round(valor * 100) }}
            style={styles.pista}>
            <View style={[styles.relleno, { width: `${valor * 100}%`, backgroundColor: colorPrincipal }]} />
          </View>
          <ThemedText type="small" style={styles.blanco}>
            Faltan {miles(xpFaltante ?? 0)} XP para el rango {siguiente.id}
          </ThemedText>
        </View>
      ) : (
        <ThemedText type="small" style={styles.blanco}>
          Has llegado a lo más alto. ¡Eres una leyenda!
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.tarjeta,
    overflow: 'hidden',
  },
  circulo: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  circuloGrande: {
    width: 260,
    height: 260,
    top: -120,
    right: -90,
  },
  circuloPequeno: {
    width: 160,
    height: 160,
    bottom: -70,
    left: -60,
  },
  textos: {
    alignItems: 'center',
    gap: 2,
  },
  antetitulo: {
    fontSize: 12,
    letterSpacing: 2,
  },
  nombre: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: 900,
  },
  blanco: {
    color: '#FFFFFF',
    textAlign: 'center',
  },
  progreso: {
    alignSelf: 'stretch',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  pista: {
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  relleno: {
    height: '100%',
    borderRadius: 5,
  },
});
