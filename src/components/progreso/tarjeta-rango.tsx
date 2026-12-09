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
import { StyleSheet, View } from 'react-native';

import { BarraProgreso } from '@/components/ui/barra-progreso';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { INSIGNIA_RANGO } from '@/constants/rangos';
import { Radius, Spacing } from '@/constants/theme';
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

  return (
    <Tarjeta>
      {/* Insignia grande y datos del rango actual */}
      <View style={styles.cabecera}>
        <InsigniaRango rango={actual.id} tamano={96} />
        <View style={styles.datos}>
          <ThemedText type="small" themeColor="textSecondary">
            Rango actual
          </ThemedText>
          <ThemedText style={styles.nombre} numberOfLines={1}>
            {INSIGNIA_RANGO[actual.id].nombre}
          </ThemedText>
          <View style={styles.filaXp}>
            <ThemedText type="smallBold" style={{ color: theme.accent }}>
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
            <ThemedText type="smallBold" style={{ color: theme.accent }}>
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
              />
            </View>
            <InsigniaRango rango={siguiente.id} tamano={30} />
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

const styles = StyleSheet.create({
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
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
