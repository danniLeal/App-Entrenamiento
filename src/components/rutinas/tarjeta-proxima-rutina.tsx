/**
 * Tarjeta compacta de la PRÓXIMA rutina (Inicio), debajo de la rutina de hoy
 * cuando esta ya se completó:
 *
 *   Próxima rutina · mañana          ┌─────┐
 *   Pierna: cuádriceps y aductor     │ Jue │
 *   8 ejercicios                     │ 10  │
 *                                    └─────┘
 *   [ ⏱ Disponible mañana ]        ← gris y bloqueado
 *
 * Va en gris y su botón no se puede pulsar: una rutina solo se empieza el
 * día que le toca (ver puedeIniciarse en utils/rutina.ts).
 */
import { StyleSheet, View } from 'react-native';

import { Boton } from '@/components/ui/boton';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { NOMBRE_DIA, NOMBRE_DIA_CORTO } from '@/constants/dias';
import { Spacing } from '@/constants/theme';
import { diaDeLaSemana, type RutinaProgramada } from '@/utils/rutina';

import { InsigniaDia } from './insignia-dia';

/** 1 → "mañana" · 3 → "el sábado" */
function cuandoToca({ fecha, diasHasta }: RutinaProgramada): string {
  if (diasHasta === 1) return 'mañana';
  return `el ${NOMBRE_DIA[diaDeLaSemana(fecha)].toLowerCase()}`;
}

type TarjetaProximaRutinaProps = {
  proxima: RutinaProgramada;
};

export function TarjetaProximaRutina({ proxima }: TarjetaProximaRutinaProps) {
  const { rutina, fecha } = proxima;
  const cuando = cuandoToca(proxima);
  const cantidad = rutina.ejercicios.length;

  return (
    <Tarjeta style={styles.tarjeta}>
      <View style={styles.fila}>
        <View style={styles.contenido}>
          <ThemedText type="small" themeColor="textSecondary">
            Próxima rutina · {cuando}
          </ThemedText>
          <ThemedText style={styles.titulo} themeColor="textSecondary">
            {rutina.titulo}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {cantidad === 1 ? '1 ejercicio' : `${cantidad} ejercicios`}
          </ThemedText>
        </View>
        <InsigniaDia
          etiqueta={NOMBRE_DIA_CORTO[diaDeLaSemana(fecha)]}
          valor={String(fecha.getDate())}
          variante="apagado"
        />
      </View>

      {/* Bloqueado: no se puede empezar antes de su día. */}
      <Boton titulo={`Disponible ${cuando}`} icono="reloj" variante="secundario" deshabilitado />
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  // Más compacta que la tarjeta de la rutina de hoy.
  tarjeta: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  contenido: {
    flex: 1,
    gap: 2,
  },
  titulo: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 700,
  },
});
