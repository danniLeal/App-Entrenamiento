/**
 * Temporizador de descanso entre series: cuenta atrás grande y una barra
 * que se vacía. Al llegar a 0 invita a empezar la siguiente serie;
 * antes de eso, permite saltarse el descanso.
 */
import { StyleSheet, View } from 'react-native';

import { BarraProgreso } from '@/components/ui/barra-progreso';
import { Boton } from '@/components/ui/boton';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatearMinutos } from '@/utils/rutina';

type TemporizadorDescansoProps = {
  /** Segundos que faltan (0 = descanso terminado). */
  restante: number;
  /** Duración total del descanso, para dibujar la barra. */
  duracion: number;
  serieSiguiente: number;
  totalSeries: number;
  onTerminar: () => void;
};

export function TemporizadorDescanso({
  restante,
  duracion,
  serieSiguiente,
  totalSeries,
  onTerminar,
}: TemporizadorDescansoProps) {
  const theme = useTheme();
  const terminado = restante <= 0;
  const fraccion = duracion > 0 ? restante / duracion : 0;

  return (
    <View style={styles.contenedor}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.etiqueta}>
        {terminado ? '¡Descanso terminado!' : 'Descanso'} · siguiente: serie {serieSiguiente} de{' '}
        {totalSeries}
      </ThemedText>

      <ThemedText
        type="title"
        accessibilityRole="timer"
        accessibilityLabel={`Quedan ${restante} segundos de descanso`}
        style={[styles.reloj, { color: theme.accent }]}>
        {formatearMinutos(restante)}
      </ThemedText>

      <BarraProgreso fraccion={fraccion} etiqueta="Tiempo de descanso restante" />

      <Boton
        titulo={terminado ? `Comenzar serie ${serieSiguiente}` : 'Saltar descanso'}
        icono={terminado ? 'play' : undefined}
        variante={terminado ? 'primario' : 'secundario'}
        onPress={onTerminar}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    gap: Spacing.two,
  },
  etiqueta: {
    textAlign: 'center',
  },
  reloj: {
    textAlign: 'center',
    fontSize: 56,
    lineHeight: 64,
    fontWeight: 800,
    fontVariant: ['tabular-nums'],
  },
});
