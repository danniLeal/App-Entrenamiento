/**
 * Vista previa de la rutina de hoy (Inicio), con el estilo de las tarjetas
 * del historial del diseño: a la izquierda el día (círculo morado con la
 * fecha) y a la derecha la rutina que toca, cuántos ejercicios hay y los
 * primeros de la lista. Debajo va el botón "Comenzar rutina" (children).
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { NOMBRE_DIA } from '@/constants/dias';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Rutina } from '@/types/rutina';
import { describirObjetivo } from '@/utils/rutina';

import { InsigniaDia } from './insignia-dia';

/** Cuántos ejercicios se muestran antes de "y N más". */
const MAXIMO_VISIBLES = 4;

/** 0 → "Sin ejercicios definidos" · 1 → "1 ejercicio por realizar" · 7 → "7 ejercicios por realizar" */
function textoCantidad(cantidad: number): string {
  if (cantidad === 0) return 'Sin ejercicios definidos';
  return cantidad === 1 ? '1 ejercicio por realizar' : `${cantidad} ejercicios por realizar`;
}

type VistaPreviaRutinaProps = {
  rutina: Rutina;
  /** Fecha de hoy: se muestra el número del día en el círculo. */
  fecha: Date;
  /** Contenido extra al final de la tarjeta, por ejemplo el botón "Comenzar rutina". */
  children?: ReactNode;
};

export function VistaPreviaRutina({ rutina, fecha, children }: VistaPreviaRutinaProps) {
  const theme = useTheme();
  const cantidad = rutina.ejercicios.length;
  const visibles = rutina.ejercicios.slice(0, MAXIMO_VISIBLES);
  const restantes = cantidad - visibles.length;

  return (
    <Tarjeta>
      <View style={styles.fila}>
        <InsigniaDia
          etiqueta={rutina.dia ? NOMBRE_DIA[rutina.dia] : 'Hoy'}
          valor={String(fecha.getDate())}
          variante="relleno"
        />

        <View style={styles.contenido}>
          <ThemedText type="small" themeColor="textSecondary">
            Rutina de hoy
          </ThemedText>
          <ThemedText style={[styles.titulo, { color: theme.accent }]}>{rutina.titulo}</ThemedText>
          <ThemedText type="smallBold">{textoCantidad(cantidad)}</ThemedText>

          <View style={styles.lista}>
            {visibles.map((ejercicio, indice) => {
              const detalle = describirObjetivo(ejercicio.objetivo);
              return (
                <ThemedText
                  key={`${indice}-${ejercicio.nombre}`}
                  type="small"
                  themeColor="textSecondary">
                  {detalle ? `${detalle}  ·  ` : ''}
                  {ejercicio.nombre}
                </ThemedText>
              );
            })}
            {restantes > 0 && (
              <ThemedText type="small" themeColor="textSecondary">
                y {restantes} más
              </ThemedText>
            )}
          </View>
        </View>
      </View>

      {rutina.aviso && (
        <ThemedText type="small" themeColor="textSecondary">
          ⚠ {rutina.aviso}
        </ThemedText>
      )}

      {children}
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
    gap: 2,
  },
  titulo: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 800,
  },
  lista: {
    marginTop: Spacing.two,
    gap: 4,
  },
});
