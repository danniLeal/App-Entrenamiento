/**
 * MI SEMANA: el plan semanal propio, en la pantalla "Mi rutina".
 *
 *   Lunes      Espalda y bíceps   ›
 *   Martes     Pierna             ›
 *   Miércoles  Descanso           ›   ← al tocar un día se abren sus opciones:
 *     [Espalda y bíceps] [Pierna] [✓ Descanso]
 *
 * Cada día tiene una rutina propia o es de descanso. Una misma rutina puede
 * ir en varios días. Si no hay ningún día asignado, Inicio usa el plan del PDF.
 */
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { Icono } from '@/components/ui/icono';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { NOMBRE_DIA, ORDEN_DIAS } from '@/constants/dias';
import { Spacing } from '@/constants/theme';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import { useTheme } from '@/hooks/use-theme';
import type { DiaSemana } from '@/types/rutina';

export function MiSemana() {
  const theme = useTheme();
  const { rutinas, asignaciones, asignarDia, planPropio } = useRutinasUsuario();
  /** Día cuyas opciones están abiertas (solo uno a la vez). */
  const [abierto, setAbierto] = useState<DiaSemana | null>(null);

  const elegir = (dia: DiaSemana, rutinaId: string | null) => {
    asignarDia(dia, rutinaId);
    setAbierto(null);
  };

  return (
    <Tarjeta>
      <View style={styles.cabecera}>
        <ThemedText style={styles.titulo}>Mi semana</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {planPropio
            ? 'Inicio muestra la rutina de cada día. Los días sin rutina son de descanso.'
            : 'Asigna tus rutinas a los días. Mientras no asignes ninguno, Inicio usa el plan del PDF.'}
        </ThemedText>
      </View>

      {ORDEN_DIAS.map((dia) => {
        const rutina = rutinas.find((r) => r.id === asignaciones[dia]);
        const estaAbierto = abierto === dia;
        return (
          <View key={dia} style={styles.dia}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${NOMBRE_DIA[dia]}: ${rutina ? rutina.titulo : 'descanso'}. Cambiar`}
              accessibilityState={{ expanded: estaAbierto }}
              onPress={() => setAbierto(estaAbierto ? null : dia)}
              style={({ pressed }) => [styles.fila, pressed && styles.presionado]}>
              <ThemedText type="smallBold" style={styles.nombreDia}>
                {NOMBRE_DIA[dia]}
              </ThemedText>
              <ThemedText
                type="small"
                numberOfLines={1}
                style={[styles.rutina, { color: rutina ? theme.accent : theme.textSecondary }]}>
                {rutina ? rutina.titulo : 'Descanso'}
              </ThemedText>
              <View style={estaAbierto && styles.flechaAbierta}>
                <Icono nombre="flecha" color={theme.textSecondary} tamano={18} />
              </View>
            </Pressable>

            {estaAbierto && (
              <View style={styles.opciones}>
                {rutinas.map((r) => (
                  <Chip
                    key={r.id}
                    texto={r.titulo}
                    seleccionado={r.id === rutina?.id}
                    onPress={() => elegir(dia, r.id)}
                  />
                ))}
                <Chip texto="Descanso" seleccionado={!rutina} onPress={() => elegir(dia, null)} />
              </View>
            )}
          </View>
        );
      })}
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  cabecera: {
    gap: 2,
  },
  titulo: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 800,
  },
  dia: {
    gap: Spacing.two,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  presionado: {
    opacity: 0.6,
  },
  nombreDia: {
    width: 88,
  },
  rutina: {
    flex: 1,
  },
  flechaAbierta: {
    transform: [{ rotate: '90deg' }],
  },
  opciones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    paddingBottom: Spacing.two,
  },
});
