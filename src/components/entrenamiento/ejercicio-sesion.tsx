/**
 * Un ejercicio dentro de la sesión. Cambia según su fase:
 * - pendiente:  botón "Comenzar"
 * - serie:      "Serie 2 de 4 · 10–12 reps" y botón "Descanso"
 *               (o "Terminar ejercicio" en la última serie)
 * - descanso:   temporizador (duración en constants/entrenamiento.ts)
 * - completado: marca de hecho
 *
 * No decide nada por sí mismo: avisa a la pantalla con onComenzar,
 * onTerminarSerie y onTerminarDescanso, y la pantalla actualiza el estado.
 */
import { StyleSheet, View } from 'react-native';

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

type EjercicioSesionProps = {
  numero: number;
  ejercicio: EjercicioRutina;
  estado: EstadoEjercicio;
  totalSeries: number;
  /** Segundos de descanso que faltan; solo se usa en la fase de descanso. */
  descansoRestante: number;
  descansoDuracion: number;
  /** true si hay otro ejercicio en curso: no se puede comenzar este. */
  bloqueado: boolean;
  onComenzar: () => void;
  onTerminarSerie: () => void;
  onTerminarDescanso: () => void;
};

export function EjercicioSesion({
  numero,
  ejercicio,
  estado,
  totalSeries,
  descansoRestante,
  descansoDuracion,
  bloqueado,
  onComenzar,
  onTerminarSerie,
  onTerminarDescanso,
}: EjercicioSesionProps) {
  const theme = useTheme();
  const enCurso = estado.fase === 'serie' || estado.fase === 'descanso';
  const completado = estado.fase === 'completado';
  const resumen = describirObjetivo(ejercicio.objetivo);
  const porSerie = describirSerie(ejercicio.objetivo);

  return (
    <Tarjeta variante={enCurso ? 'destacada' : 'normal'} style={completado && styles.completado}>
      {/* Encabezado: número (o ✓), nombre y lo que pide el ejercicio */}
      <View style={styles.encabezado}>
        <View
          style={[
            styles.circulo,
            enCurso || completado
              ? { backgroundColor: theme.accentFill, borderColor: theme.accentFill }
              : { borderColor: theme.accent },
          ]}>
          {completado ? (
            <Icono nombre="check" color={theme.onAccent} tamano={18} />
          ) : (
            <ThemedText
              type="smallBold"
              style={{ color: enCurso ? theme.onAccent : theme.accent }}>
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
      </View>

      {/* Parte que cambia según la fase */}
      {estado.fase === 'pendiente' && (
        <Boton
          titulo="Comenzar"
          icono="play"
          variante="secundario"
          deshabilitado={bloqueado}
          onPress={onComenzar}
        />
      )}

      {estado.fase === 'serie' && (
        <View style={[styles.fase, { backgroundColor: theme.accentSoft }]}>
          <ThemedText type="small" themeColor="textSecondary" style={styles.centrado}>
            Serie {estado.serie} de {totalSeries}
          </ThemedText>
          <ThemedText style={[styles.objetivoSerie, { color: theme.accent }]}>
            {porSerie ?? 'A tu ritmo'}
          </ThemedText>
          <Boton
            titulo={estado.serie < totalSeries ? 'Descanso' : 'Terminar ejercicio'}
            icono={estado.serie < totalSeries ? 'reloj' : 'check'}
            onPress={onTerminarSerie}
          />
        </View>
      )}

      {estado.fase === 'descanso' && (
        <View style={[styles.fase, { backgroundColor: theme.accentSoft }]}>
          <TemporizadorDescanso
            restante={descansoRestante}
            duracion={descansoDuracion}
            serieSiguiente={estado.serieSiguiente}
            totalSeries={totalSeries}
            onTerminar={onTerminarDescanso}
          />
        </View>
      )}

      {completado && (
        <ThemedText type="smallBold" style={{ color: theme.accent }}>
          Completado
        </ThemedText>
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
  objetivoSerie: {
    textAlign: 'center',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: 800,
  },
});
