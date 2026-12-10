/**
 * Temporizador de un ejercicio POR TIEMPO (calentamiento 5 min, cardio 10 min).
 *
 * A diferencia del descanso, no arranca solo: tiene tres momentos.
 * - Sin iniciar: muestra la duración completa y el botón "Iniciar".
 * - Corriendo:   cuenta atrás, barra que se vacía y "Terminar antes".
 * - Terminado:   "¡Tiempo!" y el botón "Terminar ejercicio".
 *
 * La alarma al llegar a 0 no la programa este componente, sino la pantalla
 * de entrenamiento (ver services/alarma.ts).
 */
import { StyleSheet, View } from 'react-native';

import { BarraProgreso } from '@/components/ui/barra-progreso';
import { Boton } from '@/components/ui/boton';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { formatearMinutos } from '@/utils/rutina';

type TemporizadorEjercicioProps = {
  /** false hasta que se pulsa "Iniciar". */
  iniciado: boolean;
  /** Segundos que faltan (0 = tiempo cumplido). */
  restante: number;
  /** Duración total en segundos, para la barra y para mostrar antes de iniciar. */
  duracion: number;
  onIniciar: () => void;
  onTerminar: () => void;
};

export function TemporizadorEjercicio({
  iniciado,
  restante,
  duracion,
  onIniciar,
  onTerminar,
}: TemporizadorEjercicioProps) {
  const terminado = iniciado && restante <= 0;
  const segundos = iniciado ? restante : duracion;
  const fraccion = duracion > 0 ? segundos / duracion : 0;

  let etiqueta = 'Listo para empezar';
  if (terminado) etiqueta = '¡Tiempo!';
  else if (iniciado) etiqueta = 'En marcha';

  return (
    <View style={styles.contenedor}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.etiqueta}>
        {etiqueta}
      </ThemedText>

      <ThemedText
        type="title"
        accessibilityRole="timer"
        accessibilityLabel={
          iniciado ? `Quedan ${restante} segundos` : `Duración: ${formatearMinutos(duracion)} minutos`
        }
        style={[styles.reloj, { color: '#FFFFFF' }]}>
        {formatearMinutos(segundos)}
      </ThemedText>

      <BarraProgreso fraccion={fraccion} etiqueta="Tiempo restante del ejercicio" />

      {!iniciado && <Boton titulo="Iniciar" icono="play" onPress={onIniciar} />}
      {iniciado && (
        <Boton
          titulo={terminado ? 'Terminar ejercicio' : 'Terminar antes'}
          icono={terminado ? 'check' : undefined}
          variante={terminado ? 'primario' : 'secundario'}
          onPress={onTerminar}
        />
      )}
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
