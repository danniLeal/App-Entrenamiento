/**
 * Selector de un tiempo de descanso, con un desplegable para los minutos y
 * otro para los segundos:
 *
 *   Descanso entre repeticiones
 *   minutos   segundos
 *   [ 01 ⌄ ] : [ 30 ⌄ ]
 *
 * Empieza en "--": no propone ningún tiempo. Al elegir uno de los dos, el
 * otro pasa a 00. 00:00 significa sin descanso.
 * Las opciones se abren en una ventana, igual en teléfono y en la web.
 */
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { BotonIcono } from '@/components/ui/boton-icono';
import { Icono } from '@/components/ui/icono';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** De 0 a 59, tanto para minutos como para segundos. */
const OPCIONES = Array.from({ length: 60 }, (_, n) => n);

/** 5 → "05" */
const dosCifras = (n: number) => String(n).padStart(2, '0');

type CampoDescansoProps = {
  etiqueta: string;
  /** Para lectores de pantalla: de qué ejercicio es. */
  ejercicio: string;
  /** Segundos en total, o null si aún no se ha elegido. */
  valor: number | null;
  onCambiar: (segundos: number) => void;
};

export function CampoDescanso({ etiqueta, ejercicio, valor, onCambiar }: CampoDescansoProps) {
  const minutos = valor === null ? null : Math.floor(valor / 60);
  const segundos = valor === null ? null : valor % 60;
  const descripcion = `${etiqueta} de ${ejercicio}`;

  return (
    <View>
      <ThemedText type="small" themeColor="textSecondary" style={styles.etiqueta}>
        {etiqueta}
      </ThemedText>
      <View style={styles.fila}>
        <Desplegable
          unidad="minutos"
          descripcion={descripcion}
          valor={minutos}
          onElegir={(n) => onCambiar(n * 60 + (segundos ?? 0))}
        />
        <ThemedText type="smallBold" style={styles.dosPuntos}>
          :
        </ThemedText>
        <Desplegable
          unidad="segundos"
          descripcion={descripcion}
          valor={segundos}
          onElegir={(n) => onCambiar((minutos ?? 0) * 60 + n)}
        />
      </View>
    </View>
  );
}

type DesplegableProps = {
  unidad: 'minutos' | 'segundos';
  descripcion: string;
  valor: number | null;
  onElegir: (n: number) => void;
};

/** Una casilla con flecha; al tocarla se abre la ventana con los números. */
function Desplegable({ unidad, descripcion, valor, onElegir }: DesplegableProps) {
  const theme = useTheme();
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  return (
    <View style={styles.columna}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.unidad}>
        {unidad}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${descripcion}, ${unidad}: ${valor ?? 'sin elegir'}`}
        onPress={() => setAbierto(true)}
        style={({ pressed }) => [
          styles.casilla,
          { backgroundColor: theme.backgroundSelected, borderColor: theme.textSecondary },
          pressed && styles.presionado,
        ]}>
        <ThemedText
          type="smallBold"
          themeColor={valor === null ? 'textSecondary' : 'text'}
          style={styles.valor}>
          {valor === null ? '--' : dosCifras(valor)}
        </ThemedText>
        <View style={styles.flecha}>
          <Icono nombre="flechaAbajo" color={theme.textSecondary} tamano={14} />
        </View>
      </Pressable>

      <Modal
        visible={abierto}
        animationType="fade"
        transparent
        statusBarTranslucent
        onRequestClose={cerrar}>
        <View style={styles.pantalla}>
          {/* Fondo oscuro: al tocarlo se cierra sin cambiar nada. */}
          <Pressable
            style={styles.fondo}
            onPress={cerrar}
            accessibilityRole="button"
            accessibilityLabel="Cerrar sin cambiar"
          />
          <View
            style={[
              styles.ventana,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}
            accessibilityViewIsModal>
            <View style={styles.cabecera}>
              <View style={styles.titulo}>
                <ThemedText type="smallBold">Elige los {unidad}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {descripcion}
                </ThemedText>
              </View>
              <BotonIcono icono="cerrar" etiqueta="Cerrar" onPress={cerrar} />
            </View>
            <ScrollView style={styles.desplazable} contentContainerStyle={styles.opciones}>
              {OPCIONES.map((n) => {
                const elegida = n === valor;
                return (
                  <Pressable
                    key={n}
                    accessibilityRole="button"
                    accessibilityLabel={`${n} ${unidad}`}
                    accessibilityState={{ selected: elegida }}
                    onPress={() => {
                      onElegir(n);
                      cerrar();
                    }}
                    style={({ pressed }) => [
                      styles.opcion,
                      { backgroundColor: elegida ? theme.accentFill : theme.backgroundSelected },
                      pressed && styles.presionado,
                    ]}>
                    <ThemedText
                      type="smallBold"
                      style={{ color: elegida ? theme.onAccent : theme.text }}>
                      {dosCifras(n)}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  etiqueta: {
    fontSize: 13,
    lineHeight: 18,
    // En dos líneas ("Descanso entre / repeticiones"): así el título no es más
    // ancho que las casillas y los dos descansos caben en la misma fila.
    maxWidth: 120,
    // Centrado sobre las dos casillas.
    alignSelf: 'center',
    textAlign: 'center',
    marginBottom: Spacing.three,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.one,
  },
  dosPuntos: {
    // A la altura del centro de las casillas.
    lineHeight: 44,
  },
  columna: {
    gap: Spacing.one + Spacing.half,
  },
  unidad: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
  casilla: {
    // Con este ancho caben los dos descansos en una fila desde 360 de pantalla.
    width: 62,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
  },
  // Fuera de la fila: así el número queda en el centro exacto de la casilla.
  flecha: {
    position: 'absolute',
    right: 3,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  valor: {
    fontSize: 18,
  },
  presionado: {
    opacity: 0.6,
  },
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
  ventana: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '80%',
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
  titulo: {
    flex: 1,
  },
  desplazable: {
    flexGrow: 0,
    flexShrink: 1,
  },
  opciones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  opcion: {
    width: 48,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
});
