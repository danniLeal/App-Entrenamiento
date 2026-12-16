/**
 * Ficha de un ejercicio: ventana encima del catálogo con la foto en grande,
 * el nombre, el nivel y equipo, y una descripción muy corta.
 * Se cierra con la X, tocando fuera o con el botón atrás del teléfono.
 * `ejercicio` = null: la ventana está cerrada.
 */
import { Image } from 'expo-image';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { BotonIcono } from '@/components/ui/boton-icono';
import { ThemedText } from '@/components/ui/themed-text';
import { NIVELES, NOMBRE_CATEGORIA, NOMBRE_EQUIPO } from '@/constants/ejercicios';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { EjercicioCatalogo } from '@/types/ejercicio';

type DetalleEjercicioProps = {
  ejercicio: EjercicioCatalogo | null;
  onCerrar: () => void;
};

export function DetalleEjercicio({ ejercicio, onCerrar }: DetalleEjercicioProps) {
  return (
    <Modal
      visible={ejercicio !== null}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onCerrar}>
      {ejercicio && <Ficha ejercicio={ejercicio} onCerrar={onCerrar} />}
    </Modal>
  );
}

function Ficha({ ejercicio, onCerrar }: { ejercicio: EjercicioCatalogo; onCerrar: () => void }) {
  const theme = useTheme();
  // Las fotos vienen de internet: sin conexión no se pueden cargar.
  const [fotoFallida, setFotoFallida] = useState(false);
  const nivel = NIVELES.find((n) => n.id === ejercicio.nivel)?.nombre;

  return (
    <View style={styles.pantalla}>
      {/* Fondo oscuro: va detrás de la ficha, y al tocarlo se cierra. */}
      <Pressable
        style={styles.fondo}
        onPress={onCerrar}
        accessibilityRole="button"
        accessibilityLabel="Cerrar la ficha del ejercicio"
      />
      <View
        style={[
          styles.ficha,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        ]}
        accessibilityViewIsModal>
        <View style={styles.cabecera}>
          <ThemedText type="smallBold" style={styles.nombre}>
            {ejercicio.nombre}
          </ThemedText>
          <BotonIcono icono="cerrar" etiqueta="Cerrar" onPress={onCerrar} />
        </View>

        {/* Se puede desplazar si no cabe (teléfono en horizontal o letra grande). */}
        <ScrollView style={styles.desplazable} contentContainerStyle={styles.contenido}>
          {ejercicio.imagen && !fotoFallida ? (
            <Image
              source={{ uri: ejercicio.imagen }}
              style={[styles.foto, { backgroundColor: theme.backgroundSelected }]}
              contentFit="contain"
              transition={150}
              onError={() => setFotoFallida(true)}
              accessibilityLabel={`Foto de ${ejercicio.nombre}`}
              accessibilityIgnoresInvertColors
            />
          ) : (
            <View style={[styles.foto, styles.sinFoto, { backgroundColor: theme.accentSoft }]}>
              <ThemedText type="small" themeColor="textSecondary">
                {fotoFallida
                  ? 'No se pudo cargar la foto. Revisa tu conexión.'
                  : 'Este ejercicio no tiene foto.'}
              </ThemedText>
            </View>
          )}
          <ThemedText type="small" themeColor="textSecondary">
            {nivel} · {NOMBRE_EQUIPO[ejercicio.equipo]} · {NOMBRE_CATEGORIA[ejercicio.categoria]}
          </ThemedText>
          <ThemedText>{ejercicio.descripcion}</ThemedText>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.three,
  },
  fondo: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  ficha: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '85%',
    padding: Spacing.three,
    gap: Spacing.three,
    borderRadius: Radius.tarjeta,
    borderWidth: 1.5,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  nombre: {
    flex: 1,
    fontSize: 20,
    lineHeight: 26,
  },
  desplazable: {
    flexGrow: 0,
    flexShrink: 1,
  },
  contenido: {
    gap: Spacing.two,
  },
  foto: {
    width: '100%',
    // Proporción de las fotos de Free Exercise DB.
    aspectRatio: 3 / 2,
    borderRadius: Radius.boton,
  },
  sinFoto: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.three,
  },
});
