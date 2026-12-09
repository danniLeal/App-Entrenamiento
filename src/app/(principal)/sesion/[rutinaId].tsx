/**
 * MODO ENTRENAMIENTO (ruta "/sesion/<rutinaId>"), por ejemplo "/sesion/miercoles".
 *
 * Muestra cada ejercicio de la rutina con su botón "Comenzar". Durante un
 * ejercicio: al terminar las repeticiones de una serie se pulsa "Descanso",
 * corre el temporizador de descanso (1 min) y luego se pasa a la siguiente serie.
 *
 * El estado de la sesión vive en memoria (useReducer): si se cierra la
 * pantalla, el progreso de ESTA sesión se pierde.
 *
 * CASTIGO: si es la rutina de hoy y te saltaste tu último día de
 * entrenamiento, las repeticiones van ×2 (ver utils/racha.ts).
 *
 * Al completar el último ejercicio la rutina queda marcada como hecha hoy y
 * se suma su XP (con la bonificación por racha) una sola vez por sesión; al
 * volver a Inicio, la tarjeta de rango anima el aumento.
 */
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useReducer, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EjercicioSesion } from '@/components/entrenamiento/ejercicio-sesion';
import { BarraProgreso } from '@/components/ui/barra-progreso';
import { Boton } from '@/components/ui/boton';
import { Pantalla } from '@/components/ui/pantalla';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { DESCANSO_SEG } from '@/constants/entrenamiento';
import { MULTIPLICADOR_CASTIGO } from '@/constants/xp';
import { useProgreso, type Premio } from '@/context/progreso';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import { useAhora } from '@/hooks/use-ahora';
import { useTheme } from '@/hooks/use-theme';
import { NOMBRE_DIA } from '@/constants/dias';
import { RUTINAS } from '@/data/rutina-basica';
import { aplicarCastigo, hayCastigo } from '@/utils/racha';
import { describirDuracion, diaDeLaSemana, puedeIniciarse } from '@/utils/rutina';
import {
  crearSesion,
  ejerciciosCompletados,
  reducirSesion,
  sesionCompletada,
  type AccionSesion,
} from '@/utils/sesion';

export default function SesionScreen() {
  // Las rutinas propias se leen del dispositivo al abrir la app. Hasta que
  // terminen de cargar no se sabe si la rutina existe, así que se espera:
  // la sesión empieza con los ejercicios correctos, no con una lista vacía.
  // También el progreso: hace falta para saber si hay castigo.
  const { cargando: cargandoRutinas } = useRutinasUsuario();
  const { cargando: cargandoProgreso } = useProgreso();
  if (cargandoRutinas || cargandoProgreso) {
    return (
      <Pantalla>
        <ThemedText themeColor="textSecondary">Cargando rutina…</ThemedText>
      </Pantalla>
    );
  }
  return <Sesion />;
}

function Sesion() {
  const theme = useTheme();
  const { rutinaId } = useLocalSearchParams<{ rutinaId: string }>();
  const { completarRutina, rutinasCompletadas } = useProgreso();
  // Busca entre las rutinas del PDF y las creadas por el usuario.
  const original = useRutinasUsuario().buscarRutina(rutinaId);
  // El castigo se decide al abrir la sesión y ya no cambia mientras dura.
  const [castigada] = useState(() => {
    const hoy = new Date();
    return (
      original?.dia === diaDeLaSemana(hoy) &&
      hayCastigo(
        rutinasCompletadas.map((r) => r.fecha),
        RUTINAS,
        hoy,
      )
    );
  });
  const rutina = original && castigada ? aplicarCastigo(original) : original;

  // estado = situación actual de la sesión · despachar = enviar una acción para cambiarla.
  const [estado, despachar] = useReducer(reducirSesion, rutina?.ejercicios ?? [], crearSesion);

  // Identificador de ESTA sesión: evita premiar dos veces el mismo entrenamiento.
  const [sesionId] = useState(() => `${rutinaId}-${Date.now()}`);
  // XP ganada al terminar (con el desglose de la bonificación).
  const [premio, setPremio] = useState<Premio | null>(null);

  /** Envía la acción y, si con ella se completa la rutina, suma la XP. */
  const enviar = (accion: AccionSesion) => {
    const siguiente = reducirSesion(estado, accion);
    if (!sesionCompletada(estado) && sesionCompletada(siguiente)) {
      if (rutina) {
        const ganado = completarRutina(rutina.id, sesionId);
        if (ganado) setPremio(ganado);
      }
    }
    despachar(accion);
  };

  // El reloj solo corre mientras hay un descanso en marcha.
  const ejercicioActivo = estado.activo !== null ? estado.ejercicios[estado.activo] : null;
  const ahora = useAhora(ejercicioActivo?.fase === 'descanso');

  if (!rutina) {
    return (
      <Pantalla>
        <Stack.Screen options={{ title: 'Rutina no encontrada' }} />
        <ThemedText>No existe la rutina «{rutinaId}».</ThemedText>
      </Pantalla>
    );
  }

  // Una rutina de otro día no se puede empezar antes de tiempo
  // (por ejemplo, entrando a "/sesion/jueves" un miércoles).
  if (!puedeIniciarse(rutina, new Date()) && rutina.dia) {
    return (
      <Pantalla>
        <Stack.Screen options={{ title: rutina.titulo }} />
        <Tarjeta>
          <ThemedText style={styles.numero}>Todavía no</ThemedText>
          <ThemedText themeColor="textSecondary">
            Esta rutina es del {NOMBRE_DIA[rutina.dia].toLowerCase()}. Podrás empezarla ese día.
          </ThemedText>
          <Boton titulo="Volver al inicio" onPress={() => router.dismissTo('/')} />
        </Tarjeta>
      </Pantalla>
    );
  }

  // Segundos de descanso que faltan (nunca menos de 0).
  const descansoRestante =
    ejercicioActivo?.fase === 'descanso'
      ? Math.max(0, DESCANSO_SEG - Math.floor((ahora - ejercicioActivo.desde) / 1000))
      : DESCANSO_SEG;

  const completados = ejerciciosCompletados(estado);
  const total = rutina.ejercicios.length;

  return (
    <Pantalla>
      <Stack.Screen options={{ title: rutina.titulo }} />

      {/* Resumen del avance, como las tarjetas de datos del diseño */}
      <Tarjeta>
        <View style={styles.filaResumen}>
          <View>
            <ThemedText type="small" themeColor="textSecondary">
              Ejercicios completados
            </ThemedText>
            <View style={styles.filaNumero}>
              <ThemedText style={styles.numero}>{completados}</ThemedText>
              <ThemedText type="smallBold" themeColor="textSecondary">
                / {total}
              </ThemedText>
            </View>
          </View>
          <View style={styles.descanso}>
            <ThemedText type="small" themeColor="textSecondary">
              Descanso
            </ThemedText>
            <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>
              {describirDuracion(DESCANSO_SEG)} entre series
            </ThemedText>
          </View>
        </View>
        <BarraProgreso
          fraccion={total > 0 ? completados / total : 0}
          etiqueta="Progreso de la rutina"
          grosor={12}
        />
      </Tarjeta>

      {castigada && (
        <Tarjeta style={{ borderColor: theme.peligro, backgroundColor: theme.peligroSuave }}>
          <ThemedText type="smallBold" style={{ color: theme.peligro }}>
            Castigo: repeticiones ×{MULTIPLICADOR_CASTIGO}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Te saltaste tu último día de entrenamiento, así que hoy cada serie lleva el doble de
            repeticiones. Los ejercicios por tiempo no cambian.
          </ThemedText>
        </Tarjeta>
      )}

      {rutina.ejercicios.map((ejercicio, indice) => (
        <EjercicioSesion
          key={`${indice}-${ejercicio.nombre}`}
          numero={indice + 1}
          ejercicio={ejercicio}
          estado={estado.ejercicios[indice]}
          totalSeries={estado.totales[indice]}
          descansoRestante={descansoRestante}
          descansoDuracion={DESCANSO_SEG}
          bloqueado={estado.activo !== null}
          onComenzar={() => enviar({ tipo: 'comenzar', indice })}
          onTerminarSerie={() => enviar({ tipo: 'terminar_serie', ahora: Date.now() })}
          onTerminarDescanso={() => enviar({ tipo: 'terminar_descanso' })}
          onCancelar={() => enviar({ tipo: 'cancelar' })}
        />
      ))}

      {sesionCompletada(estado) && (
        <Tarjeta variante="destacada" style={{ backgroundColor: theme.accentSoft }}>
          <ThemedText style={[styles.numero, { color: '#FFFFFF' }]}>¡Rutina completada!</ThemedText>
          {premio && (
            <View style={styles.premio}>
              <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>
                +{premio.base} XP por la rutina
              </ThemedText>
              {premio.bono > 0 && (
                <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>
                  +{premio.bono} XP por tu racha de {premio.racha}{' '}
                  {premio.racha === 1 ? 'día' : 'días'}
                </ThemedText>
              )}
              <ThemedText style={[styles.total, { color: '#FFFFFF' }]}>
                Total: +{premio.base + premio.bono} XP
              </ThemedText>
            </View>
          )}
          <ThemedText type="small" themeColor="textSecondary">
            Vuelve al inicio para ver cómo sube tu barra.
          </ThemedText>
          <Boton titulo="Volver al inicio" onPress={() => router.back()} />
        </Tarjeta>
      )}
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  premio: {
    gap: 2,
  },
  total: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 800,
  },
  filaResumen: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  filaNumero: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  numero: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: 800,
  },
  descanso: {
    alignItems: 'flex-end',
  },
});
