/**
 * Temporizador de descanso: cuenta atrás grande y una barra que se vacía.
 * Sirve para el descanso entre series y para el descanso entre ejercicios.
 * Al llegar a 0 invita a empezar lo siguiente; antes de eso, permite
 * saltarse el descanso.
 */
import { StyleSheet, View } from 'react-native';

import { BarraProgreso } from '@/components/ui/barra-progreso';
import { Boton } from '@/components/ui/boton';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { formatearMinutos } from '@/utils/rutina';

type TemporizadorDescansoProps = {
  /** Segundos que faltan (0 = descanso terminado). */
  restante: number;
  /** Duración total del descanso, para dibujar la barra. */
  duracion: number;
  /** Qué viene después, para la etiqueta: "serie 2 de 4", "Sentadillas"… */
  siguiente: string;
  /** Texto del botón cuando el descanso termina: "Comenzar serie 2"… */
  tituloComenzar: string;
  onTerminar: () => void;
};

export function TemporizadorDescanso({
  restante,
  duracion,
  siguiente,
  tituloComenzar,
  onTerminar,
}: TemporizadorDescansoProps) {
  const terminado = restante <= 0;
  const fraccion = duracion > 0 ? restante / duracion : 0;

  return (
    <View style={styles.contenedor}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.etiqueta}>
        {terminado ? '¡Descanso terminado!' : 'Descanso'} · siguiente: {siguiente}
      </ThemedText>

      <ThemedText
        type="title"
        accessibilityRole="timer"
        accessibilityLabel={`Quedan ${restante} segundos de descanso`}
        style={[styles.reloj, { color: '#FFFFFF' }]}>
        {formatearMinutos(restante)}
      </ThemedText>

      <BarraProgreso fraccion={fraccion} etiqueta="Tiempo de descanso restante" />

      <Boton
        titulo={terminado ? tituloComenzar : 'Saltar descanso'}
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
