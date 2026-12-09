/**
 * RANGOS (ruta "/rangos"): todos los rangos, de E a S, con su estado.
 * Se abre al tocar la insignia de la tarjeta de rango en Inicio.
 *
 * - Arriba, la cabecera con tu rango actual en grande (cabecera-rangos.tsx).
 * - Debajo, el CAMINO: los rangos en orden, unidos por una línea a la
 *   izquierda. Cada punto del camino está:
 *     ✓ relleno del color del rango → alcanzado
 *     ◉ anillo del color del rango  → tu rango actual
 *     🔒 gris                        → bloqueado
 *   La línea se pinta hasta tu rango; el resto queda gris.
 *
 * Los que aún no se alcanzan aparecen bloqueados y SIN su color: el color de
 * un rango solo se descubre al llegar a él (ver tarjeta-detalle-rango.tsx).
 */
import { StyleSheet, View } from 'react-native';

import { CabeceraRangos } from '@/components/progreso/cabecera-rangos';
import { TarjetaDetalleRango } from '@/components/progreso/tarjeta-detalle-rango';
import { Icono } from '@/components/ui/icono';
import { Pantalla } from '@/components/ui/pantalla';
import { ThemedText } from '@/components/ui/themed-text';
import { colorRango, RANGOS } from '@/constants/rangos';
import { Spacing } from '@/constants/theme';
import { usePreferenciaTema } from '@/context/preferencia-tema';
import { useProgreso } from '@/context/progreso';
import { useTheme } from '@/hooks/use-theme';
import type { Rango } from '@/types/progreso';
import { estadoRango } from '@/utils/rangos';

export default function RangosScreen() {
  const { xp, cargando } = useProgreso();

  if (cargando) {
    return (
      <Pantalla>
        <ThemedText themeColor="textSecondary">Cargando tu XP…</ThemedText>
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <CabeceraRangos xp={xp} />

      <View style={styles.titulo}>
        <ThemedText type="subtitle" style={styles.textoTitulo}>
          El camino
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Completa rutinas para sumar XP y desbloquear el siguiente rango.
        </ThemedText>
      </View>

      <View>
        {RANGOS.map((rango, indice) => (
          <PasoCamino
            key={rango.id}
            rango={rango}
            xp={xp}
            primero={indice === 0}
            ultimo={indice === RANGOS.length - 1}
            siguienteAlcanzado={
              indice < RANGOS.length - 1 && estadoRango(RANGOS[indice + 1], xp) !== 'bloqueado'
            }
          />
        ))}
      </View>
    </Pantalla>
  );
}

type PasoCaminoProps = {
  rango: Rango;
  xp: number;
  primero: boolean;
  ultimo: boolean;
  /** Si el rango de abajo ya se alcanzó, el tramo de línea hacia él va de color. */
  siguienteAlcanzado: boolean;
};

/** Una fila del camino: el punto y la línea a la izquierda, la tarjeta a la derecha. */
function PasoCamino({ rango, xp, primero, ultimo, siguienteAlcanzado }: PasoCaminoProps) {
  const theme = useTheme();
  const { esquema } = usePreferenciaTema();
  const estado = estadoRango(rango, xp);
  const color = colorRango(rango.id, esquema);
  const gris = theme.backgroundSelected;

  // Tramo de arriba: de color si este rango está alcanzado (o es el actual).
  const colorArriba = estado === 'bloqueado' ? gris : color;
  const colorAbajo = siguienteAlcanzado ? color : gris;

  return (
    <View style={styles.paso}>
      <View style={styles.columnaCamino}>
        <View style={[styles.linea, { backgroundColor: primero ? 'transparent' : colorArriba }]} />
        {estado === 'alcanzado' && (
          <View style={[styles.punto, { backgroundColor: color, borderColor: color }]}>
            <Icono nombre="check" color={esquema === 'dark' ? theme.background : '#FFFFFF'} tamano={14} />
          </View>
        )}
        {estado === 'actual' && (
          <View
            style={[
              styles.punto,
              styles.puntoActual,
              { borderColor: color, backgroundColor: theme.background, boxShadow: `0 0 10px ${color}99` },
            ]}>
            <View style={[styles.nucleo, { backgroundColor: color }]} />
          </View>
        )}
        {estado === 'bloqueado' && (
          <View style={[styles.punto, { backgroundColor: gris, borderColor: theme.border }]}>
            <Icono nombre="candado" color={theme.textSecondary} tamano={12} />
          </View>
        )}
        <View style={[styles.linea, { backgroundColor: ultimo ? 'transparent' : colorAbajo }]} />
      </View>

      <View style={styles.tarjeta}>
        <TarjetaDetalleRango rango={rango} xp={xp} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  titulo: {
    marginTop: Spacing.two,
    gap: Spacing.one,
  },
  textoTitulo: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: 800,
  },
  paso: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  columnaCamino: {
    width: 28,
    alignItems: 'center',
  },
  linea: {
    flex: 1,
    width: 4,
    borderRadius: 2,
  },
  punto: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  puntoActual: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
  },
  nucleo: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  tarjeta: {
    flex: 1,
    paddingVertical: Spacing.two,
  },
});
