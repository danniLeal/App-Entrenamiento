/**
 * Tablas de las pantallas Progreso, Historial y Comparación semanal:
 * - TablaEjercicios: series, repeticiones y total de un entrenamiento.
 * - FilaTitulos y estilosTabla: la base común, que también usa la tabla
 *   que compara semanas (registro-semanal.tsx).
 */
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { EjercicioRutina } from '@/types/rutina';
import { describirObjetivoCorto } from '@/utils/rutina';

/** `ejercicios` falta en los entrenamientos antiguos, que no los guardaban. */
export function TablaEjercicios({ ejercicios }: { ejercicios?: EjercicioRutina[] }) {
  const theme = useTheme();
  if (!ejercicios) {
    return (
      <ThemedText type="small" themeColor="textSecondary">
        De este entrenamiento no se guardaron las series ni las repeticiones.
      </ThemedText>
    );
  }
  return (
    <View>
      <FilaTitulos columnas={['Ejercicio', 'Series', 'Reps', 'Total']} />
      {ejercicios.map(({ nombre, objetivo }, indice) => {
        // El cardio no tiene repeticiones: solo se muestran sus minutos.
        const datos =
          objetivo.tipo === 'repeticiones'
            ? [
                objetivo.series,
                objetivo.repeticiones.min,
                objetivo.series * objetivo.repeticiones.min,
              ]
            : ['—', '—', describirObjetivoCorto(objetivo) ?? '—'];
        return (
          <View
            key={`${indice}-${nombre}`}
            style={[estilosTabla.fila, { borderColor: theme.backgroundSelected }]}>
            <ThemedText type="small" style={estilosTabla.nombre}>
              {nombre}
            </ThemedText>
            {datos.map((dato, i) => (
              <ThemedText
                key={i}
                type={i === 2 ? 'smallBold' : 'small'}
                style={estilosTabla.dato}>
                {dato}
              </ThemedText>
            ))}
          </View>
        );
      })}
    </View>
  );
}

/** Primera fila: el nombre ocupa el espacio libre; los datos, un ancho fijo. */
export function FilaTitulos({
  columnas,
  anchoUltima,
}: {
  columnas: string[];
  anchoUltima?: number;
}) {
  const theme = useTheme();
  return (
    <View style={[estilosTabla.fila, { borderColor: theme.backgroundSelected }]}>
      {columnas.map((titulo, i) => (
        <ThemedText
          key={titulo}
          type="small"
          themeColor="textSecondary"
          style={[
            i === 0 ? estilosTabla.nombre : estilosTabla.dato,
            i === columnas.length - 1 && anchoUltima !== undefined && { width: anchoUltima },
          ]}>
          {titulo}
        </ThemedText>
      ))}
    </View>
  );
}

export const estilosTabla = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    borderBottomWidth: 1,
  },
  nombre: {
    flex: 1,
  },
  dato: {
    width: 50,
    textAlign: 'center',
  },
});
