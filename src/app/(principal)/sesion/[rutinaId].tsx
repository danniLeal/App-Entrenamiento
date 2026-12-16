/**
 * MODO ENTRENAMIENTO (ruta "/sesion/<rutinaId>"), por ejemplo "/sesion/miercoles".
 *
 * Muestra cada ejercicio de la rutina con su botón "Comenzar". Durante un
 * ejercicio: al terminar las repeticiones de una serie se pulsa "Descanso",
 * corre el temporizador de descanso y luego se pasa a la siguiente serie.
 * Al terminar TODAS las series de un ejercicio hay otro descanso antes del
 * siguiente ejercicio (se muestra debajo del ejercicio terminado).
 * Los dos tiempos se eligen al crear la rutina; con 0 no hay descanso.
 * Los ejercicios POR TIEMPO (calentamiento, cardio) tienen su propio
 * temporizador, que arranca al pulsar "Iniciar".
 * Al terminar el descanso o el temporizador de un ejercicio suena una alarma,
 * también con la pantalla apagada (ver services/alarma.ts).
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
import { Fragment, useEffect, useReducer, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EjercicioSesion } from '@/components/entrenamiento/ejercicio-sesion';
import { TemporizadorDescanso } from '@/components/entrenamiento/temporizador-descanso';
import { BarraProgreso } from '@/components/ui/barra-progreso';
import { Boton } from '@/components/ui/boton';
import { Pantalla } from '@/components/ui/pantalla';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { MULTIPLICADOR_CASTIGO } from '@/constants/xp';
import { useProgreso, type Premio } from '@/context/progreso';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import { useAhora } from '@/hooks/use-ahora';
import { useTheme } from '@/hooks/use-theme';
import { cancelarAlarma, programarAlarma } from '@/services/alarma';
import { NOMBRE_DIA } from '@/constants/dias';
import type { DiaSemana } from '@/types/rutina';
import { aplicarCastigo, hayCastigo } from '@/utils/racha';
import {
  describirDescansos,
  diaDeLaSemana,
  diasPermitidos,
  puedeEmpezarseEl,
  rutinaDelDia,
} from '@/utils/rutina';
import {
  crearSesion,
  ejerciciosCompletados,
  reducirSesion,
  sesionCompletada,
  siguientePendiente,
  type AccionSesion,
} from '@/utils/sesion';

/** ['martes', 'jueves'] → "del martes y el jueves" */
function listarDias(dias: readonly DiaSemana[]): string {
  const nombres = dias.map((d, i) => `${i === 0 ? 'del' : 'el'} ${NOMBRE_DIA[d].toLowerCase()}`);
  return nombres.length <= 1
    ? (nombres[0] ?? '')
    : `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
}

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
  // Busca entre las rutinas creadas por el usuario.
  // `plan`: el plan semanal de Inicio, para calcular la racha al terminar.
  const { buscarRutina, plan, diasDe } = useRutinasUsuario();
  const original = buscarRutina(rutinaId);
  // El castigo se decide al abrir la sesión y ya no cambia mientras dura.
  // Se aplica a la rutina que toca hoy en tu plan semanal.
  const [castigada] = useState(() => {
    const hoy = new Date();
    return (
      original !== undefined &&
      rutinaDelDia(plan, diaDeLaSemana(hoy))?.id === original.id &&
      hayCastigo(
        rutinasCompletadas.map((r) => r.fecha),
        plan,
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
      if (original) {
        // La original, sin el ×2 del castigo: si no, parecería un avance.
        const ganado = completarRutina(original, sesionId, plan);
        if (ganado) setPremio(ganado);
      }
    }
    despachar(accion);
  };

  const ejercicioActivo = estado.activo !== null ? estado.ejercicios[estado.activo] : null;
  const datosActivo = estado.activo !== null ? rutina?.ejercicios[estado.activo] : undefined;

  // Temporizador de un ejercicio por tiempo, si se pulsó "Iniciar".
  const temporizador =
    ejercicioActivo?.fase === 'serie' &&
    ejercicioActivo.desde !== undefined &&
    datosActivo?.objetivo.tipo === 'tiempo'
      ? {
          desde: ejercicioActivo.desde,
          segundos: datosActivo.objetivo.minutos * 60,
          nombre: datosActivo.nombre,
        }
      : null;

  // Descanso entre ejercicios (tras completar todas las series de uno) y
  // el ejercicio que toca después.
  const descansoEjercicio = estado.descansoEjercicio;
  const duracionDescansoEjercicio =
    descansoEjercicio !== null ? estado.descansos[descansoEjercicio.tras].despues : 0;
  // Descanso entre series del ejercicio en curso.
  const duracionDescanso = estado.activo !== null ? estado.descansos[estado.activo].series : 0;
  const indiceSiguiente =
    descansoEjercicio !== null ? siguientePendiente(estado, descansoEjercicio.tras) : null;
  const nombreSiguiente =
    indiceSiguiente !== null ? rutina?.ejercicios[indiceSiguiente]?.nombre : undefined;

  // El reloj solo corre mientras hay un descanso o un temporizador en marcha.
  const ahora = useAhora(
    ejercicioActivo?.fase === 'descanso' || temporizador !== null || descansoEjercicio !== null,
  );

  // La alarma del temporizador que esté corriendo (descanso o ejercicio):
  // notificación con sonido y, si la app está a la vista, vibración.
  let alarma: { fin: number; titulo: string; cuerpo: string } | null = null;
  if (ejercicioActivo?.fase === 'descanso') {
    alarma = {
      fin: ejercicioActivo.desde + duracionDescanso * 1000,
      titulo: '¡Descanso terminado!',
      cuerpo: `A por la serie ${ejercicioActivo.serieSiguiente}.`,
    };
  } else if (descansoEjercicio) {
    alarma = {
      fin: descansoEjercicio.desde + duracionDescansoEjercicio * 1000,
      titulo: '¡Descanso terminado!',
      cuerpo: nombreSiguiente
        ? `A por el siguiente ejercicio: ${nombreSiguiente}.`
        : 'A por el siguiente ejercicio.',
    };
  } else if (temporizador) {
    alarma = {
      fin: temporizador.desde + temporizador.segundos * 1000,
      titulo: '¡Tiempo!',
      cuerpo: `${temporizador.nombre}: terminado.`,
    };
  }

  // Se programa al empezar el temporizador y se cancela si acaba antes
  // (Saltar descanso, Terminar antes, ✕) o si se sale de la pantalla.
  const alarmaFin = alarma?.fin ?? null;
  const alarmaTitulo = alarma?.titulo ?? '';
  const alarmaCuerpo = alarma?.cuerpo ?? '';
  useEffect(() => {
    if (alarmaFin === null) return;
    const alarmaId = programarAlarma(alarmaFin, { titulo: alarmaTitulo, cuerpo: alarmaCuerpo });
    return () => {
      if (alarmaId) cancelarAlarma(alarmaId);
    };
  }, [alarmaFin, alarmaTitulo, alarmaCuerpo]);

  if (!rutina) {
    return (
      <Pantalla>
        <Stack.Screen options={{ title: 'Rutina no encontrada' }} />
        <ThemedText>No existe la rutina «{rutinaId}».</ThemedText>
      </Pantalla>
    );
  }

  // Una rutina de otro día no se puede empezar antes de tiempo (por ejemplo,
  // entrando a "/sesion/jueves" un miércoles). Vale para las rutinas con
  // días asignados en "Mi semana".
  const permitidos = diasPermitidos(rutina, diasDe(rutina.id));
  if (!puedeEmpezarseEl(permitidos, new Date())) {
    return (
      <Pantalla>
        <Stack.Screen options={{ title: rutina.titulo }} />
        <Tarjeta>
          <ThemedText style={styles.numero}>Todavía no</ThemedText>
          <ThemedText themeColor="textSecondary">
            Esta rutina es {listarDias(permitidos)}. Podrás empezarla{' '}
            {permitidos.length === 1 ? 'ese día' : 'esos días'}.
          </ThemedText>
          <Boton titulo="Volver al inicio" onPress={() => router.dismissTo('/')} />
        </Tarjeta>
      </Pantalla>
    );
  }

  // Segundos de descanso que faltan (nunca menos de 0).
  const descansoRestante =
    ejercicioActivo?.fase === 'descanso'
      ? Math.max(0, duracionDescanso - Math.floor((ahora - ejercicioActivo.desde) / 1000))
      : duracionDescanso;

  // Segundos que faltan del descanso entre ejercicios (nunca menos de 0).
  const descansoEjercicioRestante = descansoEjercicio
    ? Math.max(0, duracionDescansoEjercicio - Math.floor((ahora - descansoEjercicio.desde) / 1000))
    : 0;

  /** Al acabar el descanso entre ejercicios, el botón empieza directamente el siguiente. */
  const terminarDescansoEjercicio = () => {
    enviar({ tipo: 'terminar_descanso_ejercicio' });
    if (descansoEjercicioRestante <= 0 && indiceSiguiente !== null) {
      enviar({ tipo: 'comenzar', indice: indiceSiguiente });
    }
  };

  // Segundos que faltan del ejercicio por tiempo en marcha (nunca menos de 0).
  const tiempoRestante = temporizador
    ? Math.max(0, temporizador.segundos - Math.floor((ahora - temporizador.desde) / 1000))
    : 0;

  const completados = ejerciciosCompletados(estado);
  const total = rutina.ejercicios.length;
  const textosDescanso = describirDescansos(rutina);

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
          {textosDescanso.length > 0 && (
            <View style={styles.descanso}>
              <ThemedText type="small" themeColor="textSecondary">
                Descanso
              </ThemedText>
              {textosDescanso.map((texto) => (
                <ThemedText key={texto} type="smallBold" style={{ color: '#FFFFFF' }}>
                  {texto}
                </ThemedText>
              ))}
            </View>
          )}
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
        <Fragment key={`${indice}-${ejercicio.nombre}`}>
          <EjercicioSesion
            numero={indice + 1}
            ejercicio={ejercicio}
            estado={estado.ejercicios[indice]}
            totalSeries={estado.totales[indice]}
            descansoRestante={descansoRestante}
            descansoDuracion={estado.descansos[indice].series}
            tiempoRestante={tiempoRestante}
            bloqueado={estado.activo !== null || descansoEjercicio !== null}
            onComenzar={() => enviar({ tipo: 'comenzar', indice })}
            onIniciarTemporizador={() =>
              enviar({ tipo: 'iniciar_temporizador', ahora: Date.now() })
            }
            onTerminarSerie={() => enviar({ tipo: 'terminar_serie', ahora: Date.now() })}
            onTerminarDescanso={() => enviar({ tipo: 'terminar_descanso' })}
            onCancelar={() => enviar({ tipo: 'cancelar' })}
          />

          {/* Descanso antes del siguiente ejercicio, debajo del que se acaba de terminar */}
          {descansoEjercicio?.tras === indice && (
            <Tarjeta variante="destacada">
              <TemporizadorDescanso
                restante={descansoEjercicioRestante}
                duracion={duracionDescansoEjercicio}
                siguiente={nombreSiguiente ?? 'otro ejercicio'}
                tituloComenzar={nombreSiguiente ? `Comenzar ${nombreSiguiente}` : 'Continuar'}
                onTerminar={terminarDescansoEjercicio}
              />
            </Tarjeta>
          )}
        </Fragment>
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
