/**
 * Tarjeta de una rutina completa (en cada sección: Brazo, Espalda...),
 * con el estilo de historial del diseño: a la izquierda el día y a la
 * derecha el enfoque y la lista de ejercicios con series y notas.
 */
import { StyleSheet, View } from 'react-native';

import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { NOMBRE_DIA } from '@/constants/dias';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Rutina } from '@/types/rutina';
import { describirObjetivo } from '@/utils/rutina';

import { InsigniaDia } from './insignia-dia';

type TarjetaRutinaProps = {
  rutina: Rutina;
  /** true si es la rutina que toca hoy: el círculo del día va relleno. */
  esHoy?: boolean;
};

export function TarjetaRutina({ rutina, esHoy = false }: TarjetaRutinaProps) {
  const theme = useTheme();
  const nombreDia = rutina.dia ? NOMBRE_DIA[rutina.dia] : null;

  return (
    <Tarjeta variante={esHoy ? 'destacada' : 'normal'}>
      <View style={styles.fila}>
        <InsigniaDia
          etiqueta={esHoy ? 'Hoy' : (nombreDia ?? 'Variante')}
          // Abreviatura de 3 letras: "Lun", "Mié"... Las variantes muestran "+".
          valor={nombreDia ? nombreDia.slice(0, 3) : '+'}
          variante={esHoy ? 'relleno' : 'borde'}
        />

        <View style={styles.contenido}>
          <ThemedText style={[styles.titulo, { color: theme.accent }]}>{rutina.titulo}</ThemedText>

          {rutina.aviso && (
            <ThemedText type="small" themeColor="textSecondary">
              ⚠ {rutina.aviso}
            </ThemedText>
          )}

          <View style={styles.lista}>
            {rutina.ejercicios.map((ejercicio, indice) => {
              const detalle = describirObjetivo(ejercicio.objetivo);
              return (
                <View key={`${indice}-${ejercicio.nombre}`} style={styles.ejercicio}>
                  <ThemedText type="smallBold">{ejercicio.nombre}</ThemedText>
                  {detalle && (
                    <ThemedText type="small" style={{ color: theme.accent }}>
                      {detalle}
                    </ThemedText>
                  )}
                  {ejercicio.nota && (
                    <ThemedText type="small" themeColor="textSecondary">
                      {ejercicio.nota}
                    </ThemedText>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  contenido: {
    flex: 1,
    gap: Spacing.one,
  },
  titulo: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: 800,
  },
  lista: {
    marginTop: Spacing.two,
    gap: Spacing.three,
  },
  ejercicio: {
    gap: 1,
  },
});
