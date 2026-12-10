/**
 * Alarma de fin de temporizador: la usan el descanso entre series y los
 * ejercicios por tiempo (calentamiento, cardio).
 *
 * Cada alarma tiene DOS partes:
 *
 * 1. Una NOTIFICACIÓN local programada (solo en el teléfono). Con la pantalla
 *    apagada el teléfono pausa el código de la app, así que un `setTimeout`
 *    no llegaría a sonar; la notificación la dispara el propio sistema a su
 *    hora, con sonido, aunque la app esté dormida o en segundo plano.
 *
 * 2. Un temporizador normal que hace VIBRAR el teléfono si, al llegar a 0,
 *    la app está abierta y a la vista. Así vibra siempre con la pantalla
 *    encendida (la notificación sola no lo garantiza en todos los teléfonos),
 *    incluso si no se dio permiso de notificaciones. En la web es lo único
 *    que hay: un navegador no puede programar notificaciones.
 *
 * La pantalla programa la alarma al empezar un temporizador y la cancela si
 * termina antes (o al salir de la pantalla).
 *
 * Vibrar: en Android con el patrón de abajo; en iPhone la app solo puede dar
 * una vibración corta, y desde la web el iPhone no vibra.
 */
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { AppState, Platform, Vibration } from 'react-native';

/**
 * Canal de Android para la alarma (en Android 8+ el sonido lo decide el canal).
 * El id se queda en 'descanso' porque así se creó la primera vez en los
 * teléfonos; solo cambia el nombre visible.
 */
const CANAL = 'descanso';

const esWeb = Platform.OS === 'web';

/** Patrón de vibración: milisegundos vibrando, pausa, vibrando… (tres pulsos). */
const VIBRACION = [400, 200, 400, 200, 400];

/**
 * Si el temporizador interno se dispara con más retraso que esto, es que la
 * app estuvo dormida (pantalla apagada) y ya sonó la notificación: no se
 * vibra de nuevo al volver a abrirla.
 */
const RETRASO_MAXIMO_MS = 3000;

/** Partes de cada alarma programada, por su identificador. */
const alarmas = new Map<
  string,
  { temporizador: ReturnType<typeof setTimeout>; notificacion: Promise<string | null> }
>();
let contador = 0;

let preparada = false;

/** Configura una sola vez: cómo se muestran las notificaciones y el canal de Android. */
async function preparar(): Promise<void> {
  if (preparada) return;
  preparada = true;

  // Con la app abierta, mostrar la notificación y que suene.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Fin de temporizadores',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, ...VIBRACION],
    });
  }
}

/** Pide permiso para notificar (solo la primera vez muestra el aviso del sistema). */
async function tienePermiso(): Promise<boolean> {
  const actual = await Notifications.getPermissionsAsync();
  if (actual.granted) return true;
  if (!actual.canAskAgain) return false;
  const respuesta = await Notifications.requestPermissionsAsync();
  return respuesta.granted;
}

/** Hace vibrar el teléfono (en la web, solo si el navegador lo permite). */
function vibrar(): void {
  if (esWeb) {
    const nav = (globalThis as { navigator?: { vibrate?: (patron: number[]) => boolean } }).navigator;
    nav?.vibrate?.(VIBRACION);
  } else {
    // En Android el primer número es la espera antes de empezar.
    Vibration.vibrate([0, ...VIBRACION]);
  }
}

/** Qué dice la notificación. */
export interface TextoAlarma {
  titulo: string;
  cuerpo: string;
}

/** Programa la notificación del sistema. Devuelve su id, o null si no se pudo. */
async function programarNotificacion(fin: number, { titulo, cuerpo }: TextoAlarma): Promise<string | null> {
  if (esWeb) return null;
  try {
    await preparar();
    if (!(await tienePermiso())) return null;
    return await Notifications.scheduleNotificationAsync({
      content: { title: titulo, body: cuerpo, sound: 'default' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fin,
        channelId: CANAL,
      },
    });
  } catch (error) {
    // Si falla, el temporizador en pantalla y la vibración siguen funcionando.
    console.warn('No se pudo programar la notificación de la alarma', error);
    return null;
  }
}

/**
 * Programa la alarma para la hora `fin` (milisegundos).
 * Devuelve su identificador para poder cancelarla, o null si la hora ya pasó.
 */
export function programarAlarma(fin: number, texto: TextoAlarma): string | null {
  const espera = fin - Date.now();
  if (espera <= 0) return null;

  const id = `alarma-${++contador}`;
  // La alarma sigue en la lista después de vibrar: al cancelarla se quita
  // también su notificación de la barra.
  const temporizador = setTimeout(() => {
    const aTiempo = Date.now() - fin < RETRASO_MAXIMO_MS;
    // Solo con la app a la vista: con la pantalla apagada ya avisa la notificación.
    if (aTiempo && (esWeb || AppState.currentState === 'active')) vibrar();
  }, espera);

  alarmas.set(id, { temporizador, notificacion: programarNotificacion(fin, texto) });
  return id;
}

/** Cancela la alarma (si aún no sonó) y quita su notificación de la barra (si ya sonó). */
export async function cancelarAlarma(id: string): Promise<void> {
  const alarma = alarmas.get(id);
  if (!alarma) return;
  alarmas.delete(id);
  clearTimeout(alarma.temporizador);

  // Si la notificación aún se está programando, se espera para poder cancelarla.
  const notificacionId = await alarma.notificacion;
  if (!notificacionId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificacionId);
    await Notifications.dismissNotificationAsync(notificacionId);
  } catch (error) {
    console.warn('No se pudo cancelar la alarma', error);
  }
}
