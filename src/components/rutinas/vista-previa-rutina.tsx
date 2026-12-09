/**
 * Vista previa de la rutina de hoy (Inicio):
 *
 *   Rutina de hoy · 7 ejercicios            ┌─────┐
 *   Pecho, bíceps y tríceps                 │ Mié │
 *   (Pecho) (Brazo)                         │  9  │
 *                                           └─────┘
 *   ●  Calentamiento dinámico          [ 5 min ]
 *   │
 *   ●  Fondos                          [ 3×12–15 ]
 *   │
 *   ○  y 3 más
 *
 *   [ ▶ Comenzar rutina ]     ← children
 *
 * Las etiquetas son los grupos musculares de la rutina (constants/grupos.ts).
 * La lista muestra los primeros ejercicios unidos por una línea, como un camino.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { NOMBRE_DIA_CORTO } from '@/constants/dias';
import { GRUPOS } from '@/constants/grupos';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Rutina } from '@/types/rutina';
import { describirObjetivoCorto } from '@/utils/rutina';

import { InsigniaDia } from './insignia-dia';

/** Cuántos ejercicios se muestran antes de "y N más". */
const MAXIMO_VISIBLES = 4;

/** 0 → "sin ejercicios" · 1 → "1 ejercicio" · 7 → "7 ejercicios" */
function textoCantidad(cantidad: number): string {
  if (cantidad === 0) return 'sin ejercicios';
  return cantidad === 1 ? '1 ejercicio' : `${cantidad} ejercicios`;
}

type VistaPreviaRutinaProps = {
  rutina: Rutina;
  /** Fecha de hoy: se muestra el número del día en la insignia. */
  fecha: Date;
  /** Contenido extra al final de la tarjeta, por ejemplo el botón "Comenzar rutina". */
  children?: ReactNode;
};

export function VistaPreviaRutina({ rutina, fecha, children }: VistaPreviaRutinaProps) {
  const theme = useTheme();
  const cantidad = rutina.ejercicios.length;
  const visibles = rutina.ejercicios.slice(0, MAXIMO_VISIBLES);
  const restantes = cantidad - visibles.length;
  const grupos = GRUPOS.filter((g) => rutina.grupos.includes(g.id));

  // Filas de la lista: los ejercicios visibles y, si sobran, "y N más".
  const filas = [
    ...visibles.map((ejercicio) => ({
      texto: ejercicio.nombre,
      detalle: describirObjetivoCorto(ejercicio.objetivo),
      mas: false,
    })),
    ...(restantes > 0 ? [{ texto: `y ${restantes} más`, detalle: null, mas: true }] : []),
  ];

  return (
    <Tarjeta>
      {/* Encabezado: datos a la izquierda, día a la derecha */}
      <View style={styles.encabezado}>
        <View style={styles.datos}>
          <ThemedText type="small" themeColor="textSecondary">
            Rutina de hoy · {textoCantidad(cantidad)}
          </ThemedText>
          <ThemedText style={[styles.titulo, { color: theme.accent }]}>{rutina.titulo}</ThemedText>
          {grupos.length > 0 && (
            <View style={styles.etiquetas}>
              {grupos.map((grupo) => (
                <View
                  key={grupo.id}
                  style={[
                    styles.etiqueta,
                    { borderColor: `${theme.accent}88`, backgroundColor: theme.accentSoft },
                  ]}>
                  <ThemedText type="small" style={{ color: theme.accent }}>
                    {grupo.nombre}
                  </ThemedText>
                </View>
              ))}
            </View>
          )}
        </View>
        <InsigniaDia
          etiqueta={rutina.dia ? NOMBRE_DIA_CORTO[rutina.dia] : 'Hoy'}
          valor={String(fecha.getDate())}
          variante="relleno"
        />
      </View>

      {/* Lista con línea de puntos */}
      {filas.length > 0 && (
        <View>
          {filas.map((fila, indice) => {
            const primera = indice === 0;
            const ultima = indice === filas.length - 1;
            return (
              <View key={`${indice}-${fila.texto}`} style={styles.fila}>
                <View style={styles.columnaPunto}>
                  {/* La línea une los puntos: empieza en el primero y acaba en el último. */}
                  {filas.length > 1 && (
                    <View
                      style={[
                        styles.linea,
                        { backgroundColor: `${theme.accent}55` },
                        primera && styles.lineaDesdeMitad,
                        ultima && styles.lineaHastaMitad,
                      ]}
                    />
                  )}
                  <View
                    style={[
                      styles.punto,
                      fila.mas
                        ? { borderColor: theme.textSecondary, backgroundColor: theme.backgroundElement }
                        : { borderColor: theme.accent, backgroundColor: theme.accent },
                    ]}
                  />
                </View>
                <ThemedText
                  style={styles.nombreEjercicio}
                  themeColor={fila.mas ? 'textSecondary' : 'text'}
                  numberOfLines={1}>
                  {fila.texto}
                </ThemedText>
                {fila.detalle && (
                  <View style={[styles.detalle, { backgroundColor: theme.backgroundSelected }]}>
                    <ThemedText type="small" style={{ color: theme.accent }}>
                      {fila.detalle}
                    </ThemedText>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}

      {rutina.aviso && (
        <ThemedText type="small" themeColor="textSecondary">
          ⚠ {rutina.aviso}
        </ThemedText>
      )}

      {children}
    </Tarjeta>
  );
}

const TAMANO_PUNTO = 12;

const styles = StyleSheet.create({
  encabezado: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  datos: {
    flex: 1,
    gap: 4,
  },
  titulo: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: 800,
  },
  etiquetas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  etiqueta: {
    borderWidth: 1,
    borderRadius: Radius.chip,
    paddingHorizontal: Spacing.three,
    paddingVertical: 2,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 42,
  },
  columnaPunto: {
    width: TAMANO_PUNTO,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linea: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
  },
  lineaDesdeMitad: {
    top: '50%',
  },
  lineaHastaMitad: {
    bottom: '50%',
  },
  punto: {
    width: TAMANO_PUNTO,
    height: TAMANO_PUNTO,
    borderRadius: TAMANO_PUNTO / 2,
    borderWidth: 2,
  },
  nombreEjercicio: {
    flex: 1,
  },
  detalle: {
    borderRadius: 8,
    paddingHorizontal: Spacing.three,
    paddingVertical: 4,
  },
});
