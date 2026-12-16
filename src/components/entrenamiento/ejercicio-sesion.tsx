/**
 * Un ejercicio dentro de la sesión. Cambia según su fase:
 * - pendiente:  botón "Comenzar"
 * - serie:      "Serie 2 de 4 · 10–12 reps" y botón "Descanso"
 *               ("Terminar serie" si se eligió no descansar)
 *               (o "Terminar ejercicio" en la última serie).
 *               Si el ejercicio es POR TIEMPO: temporizador con botón "Iniciar".
 * - descanso:   temporizador (con el tiempo elegido al crear la rutina)
 * - completado: marca de hecho
 *
 * No decide nada por sí mismo: avisa a la pantalla con onComenzar,
 * onIniciarTemporizador, onTerminarSerie, onTerminarDescanso y onCancelar (la ✕ a la derecha del
 * nombre mientras el ejercicio está en curso), y la pantalla actualiza el estado.
 */
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, Keyframe, LinearTransition } from 'react-native-reanimated';

import { Boton } from '@/components/ui/boton';
import { Icono } from '@/components/ui/icono';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { EjercicioRutina } from '@/types/rutina';
import { describirObjetivo, describirSerie } from '@/utils/rutina';
import type { EstadoEjercicio } from '@/utils/sesion';

import { TemporizadorDescanso } from './temporizador-descanso';
import { TemporizadorEjercicio } from './temporizador-ejercicio';

// Animación al cerrar (✕) o terminar el ejercicio: el recuadro se desvanece
// y se encoge un poco. Reanimated la omite si el teléfono pide reducir movimiento.
const SALIDA_RECUADRO = new Keyframe({
  0: { opacity: 1, transform: [{ scale: 1 }] },
  100: { opacity: 0, transform: [{ scale: 0.92 }] },
}).duration(220);
const ENTRADA = FadeIn.duration(220);
/** La tarjeta cambia de alto con suavidad y las de abajo se acomodan. */
const TRANSICION = LinearTransition.duration(250);

type EjercicioSesionProps = {
  numero: number;
  ejercicio: EjercicioRutina;
  estado: EstadoEjercicio;
  totalSeries: number;
  /** Segundos de descanso que faltan; solo se usa en la fase de descanso. */
  descansoRestante: number;
  /** Descanso entre series de este ejercicio, en segundos (0 = sin descanso). */
  descansoDuracion: number;
  /** Segundos que faltan del temporizador de un ejercicio por tiempo ya iniciado. */
  tiempoRestante: number;
  /** true si hay otro ejercicio en curso: no se puede comenzar este. */
  bloqueado: boolean;
  onComenzar: () => void;
  /** Pulsar "Iniciar" en un ejercicio por tiempo. */
  onIniciarTemporizador: () => void;
  onTerminarSerie: () => void;
  onTerminarDescanso: () => void;
  /** Cierra el ejercicio en curso: vuelve a "Comenzar" y se pierde su avance. */
  onCancelar: () => void;
};

export function EjercicioSesion({
  numero,
  ejercicio,
  estado,
  totalSeries,
  descansoRestante,
  descansoDuracion,
  tiempoRestante,
  bloqueado,
  onComenzar,
  onIniciarTemporizador,
  onTerminarSerie,
  onTerminarDescanso,
  onCancelar,
}: EjercicioSesionProps) {
  const theme = useTheme();
  const enCurso = estado.fase === 'serie' || estado.fase === 'descanso';
  const completado = estado.fase === 'completado';
  const resumen = describirObjetivo(ejercicio.objetivo);
  const tituloSiguiente = descansoDuracion > 0 ? 'Descanso' : 'Terminar serie';
  const porSerie = describirSerie(ejercicio.objetivo);

  // ✕ a la derecha del nombre, solo mientras el ejercicio está en curso.
  const botonCerrar = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Cerrar ejercicio"
      hitSlop={10}
      onPress={onCancelar}
      style={({ pressed }) => [
        styles.cerrar,
        { backgroundColor: theme.backgroundElement },
        pressed && styles.presionado,
      ]}>
      <Icono nombre="cerrar" color={theme.text} tamano={16} />
    </Pressable>
  );

  return (
    <Tarjeta variante={enCurso ? 'destacada' : 'normal'} style={completado && styles.completado}>
      {/* Encabezado: número (o ✓), nombre y lo que pide el ejercicio */}
      <View style={styles.encabezado}>
        <View
          style={[
            styles.circulo,
            enCurso || completado
              ? {
                  backgroundColor: theme.accentFill,
                  borderColor: theme.accentFill,
                }
              : { borderColor: theme.accent },
          ]}>
          {completado ? (
            <Icono nombre="check" color={theme.onAccent} tamano={18} />
          ) : (
            <ThemedText type="smallBold" style={{ color: enCurso ? theme.onAccent : theme.accent }}>
              {numero}
            </ThemedText>
          )}
        </View>
        <View style={styles.textos}>
          <ThemedText style={styles.nombre}>{ejercicio.nombre}</ThemedText>
          {resumen && (
            <ThemedText type="small" style={{ color: theme.accent }}>
              {resumen}
            </ThemedText>
          )}
          {ejercicio.nota && (
            <ThemedText type="small" themeColor="textSecondary">
              {ejercicio.nota}
            </ThemedText>
          )}
        </View>
        {enCurso && (
          <Animated.View entering={ENTRADA} exiting={FadeOut.duration(180)}>
            {botonCerrar}
          </Animated.View>
        )}
      </View>

      {/* Parte que cambia según la fase */}
      {estado.fase === 'pendiente' && (
        <Animated.View entering={ENTRADA} layout={TRANSICION}>
          <Boton
            titulo="Comenzar"
            icono="play"
            deshabilitado={bloqueado}
            onPress={onComenzar}
          />
        </Animated.View>
      )}

      {/* Un solo bloque animado para serie y descanso: así la animación de salida
          solo se ve al cerrar o terminar el ejercicio, no al pasar al descanso. */}
      {enCurso && (
        <Animated.View entering={ENTRADA} exiting={SALIDA_RECUADRO} layout={TRANSICION}>
          {estado.fase === 'serie' && ejercicio.objetivo.tipo === 'tiempo' && (
            <View style={[styles.fase, { backgroundColor: theme.backgroundSelected }]}>
              <TemporizadorEjercicio
                iniciado={estado.desde !== undefined}
                restante={tiempoRestante}
                duracion={ejercicio.objetivo.minutos * 60}
                onIniciar={onIniciarTemporizador}
                onTerminar={onTerminarSerie}
              />
            </View>
          )}

          {estado.fase === 'serie' && ejercicio.objetivo.tipo !== 'tiempo' && (
            <View style={[styles.fase, { backgroundColor: theme.backgroundSelected }]}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.centrado}>
                Serie {estado.serie} de {totalSeries}
              </ThemedText>
              <ThemedText style={[styles.objetivoSerie, { color: '#FFFFFF' }]}>
                {porSerie ?? 'A tu ritmo'}
              </ThemedText>
              <Boton
                titulo={estado.serie < totalSeries ? tituloSiguiente : 'Terminar ejercicio'}
                icono={estado.serie < totalSeries && descansoDuracion > 0 ? 'reloj' : 'check'}
                onPress={onTerminarSerie}
              />
            </View>
          )}

          {estado.fase === 'descanso' && (
            <View style={[styles.fase, { backgroundColor: theme.backgroundSelected }]}>
              <TemporizadorDescanso
                restante={descansoRestante}
                duracion={descansoDuracion}
                siguiente={`serie ${estado.serieSiguiente} de ${totalSeries}`}
                tituloComenzar={`Comenzar serie ${estado.serieSiguiente}`}
                onTerminar={onTerminarDescanso}
              />
            </View>
          )}
        </Animated.View>
      )}

      {completado && (
        <Animated.View entering={ENTRADA}>
          <ThemedText type="smallBold" style={{ color: theme.accent }}>
            Completado
          </ThemedText>
        </Animated.View>
      )}
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  completado: {
    opacity: 0.65,
  },
  encabezado: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  circulo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: {
    flex: 1,
    gap: 2,
  },
  nombre: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: 700,
  },
  fase: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: 18,
  },
  centrado: {
    textAlign: 'center',
  },
  cerrar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presionado: {
    opacity: 0.6,
  },
  objetivoSerie: {
    textAlign: 'center',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: 800,
  },
});
