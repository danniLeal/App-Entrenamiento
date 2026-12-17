/**
 * Días entrenados (pantalla Historial): todos los días que entrenaste este mes.
 * Cada día es una fila; al tocarla se abre con las series y repeticiones que
 * hiciste. El día 1 de cada mes empieza de nuevo (ver utils/historial.ts).
 */
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { TablaEjercicios } from '@/components/progreso/tabla-ejercicios';
import { Icono } from '@/components/ui/icono';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import { useTheme } from '@/hooks/use-theme';
import type { RutinaCompletada } from '@/types/progreso';
import {
  describirDia,
  describirDiasDelMes,
  historialDelMes,
  type DiaHistorial,
} from '@/utils/historial';

type HistorialMesProps = {
  completadas: readonly RutinaCompletada[];
  /** "2026-12-17" */
  hoy: string;
};

export function HistorialMes({ completadas, hoy }: HistorialMesProps) {
  const dias = historialDelMes(completadas, hoy);
  // Fecha del día abierto; solo uno a la vez.
  const [abierto, setAbierto] = useState<string | null>(null);

  return (
    <Tarjeta>
      <View>
        <ThemedText type="smallBold">{describirDiasDelMes(completadas, hoy)}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {dias.length === 0
            ? 'Cada día que completes una rutina quedará guardado aquí.'
            : 'Toca un día para ver lo que hiciste. El día 1 empieza el historial del mes nuevo.'}
        </ThemedText>
      </View>
      {dias.length > 0 && (
        <View>
          {dias.map((dia) => (
            <FilaDia
              key={dia.fecha}
              dia={dia}
              abierto={abierto === dia.fecha}
              onPress={() => setAbierto(abierto === dia.fecha ? null : dia.fecha)}
            />
          ))}
        </View>
      )}
    </Tarjeta>
  );
}

function FilaDia({
  dia,
  abierto,
  onPress,
}: {
  dia: DiaHistorial;
  abierto: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const { buscarRutina } = useRutinasUsuario();
  const tituloDe = (rutinaId: string) => buscarRutina(rutinaId)?.titulo ?? 'Rutina eliminada';

  return (
    <View style={[styles.dia, { borderColor: theme.backgroundSelected }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
        onPress={onPress}
        style={({ pressed }) => [styles.fila, pressed && styles.pulsada]}>
        <ThemedText type="smallBold" style={[styles.fecha, { color: theme.accent }]}>
          {describirDia(dia.fecha)}
        </ThemedText>
        <ThemedText type="small" style={styles.rutina}>
          {dia.entrenamientos.map((e) => tituloDe(e.rutinaId)).join(' + ')}
        </ThemedText>
        <Icono nombre={abierto ? 'flechaAbajo' : 'flecha'} color={theme.textSecondary} />
      </Pressable>
      {abierto &&
        dia.entrenamientos.map(({ sesionId, rutinaId, ejercicios }) => (
          <View key={sesionId} style={styles.detalle}>
            {/* Con varias rutinas el mismo día, cada tabla lleva su nombre. */}
            {dia.entrenamientos.length > 1 && (
              <ThemedText type="smallBold">{tituloDe(rutinaId)}</ThemedText>
            )}
            <TablaEjercicios ejercicios={ejercicios} />
          </View>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dia: {
    borderTopWidth: 1,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    // Alto cómodo para tocar con el dedo.
    minHeight: 48,
    paddingVertical: Spacing.two,
  },
  pulsada: {
    opacity: 0.6,
  },
  fecha: {
    width: 84,
  },
  rutina: {
    flex: 1,
  },
  detalle: {
    paddingBottom: Spacing.three,
  },
});
