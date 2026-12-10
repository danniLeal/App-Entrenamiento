/**
 * Alarma de fin de temporizador: la usan el descanso entre series y los
 * ejercicios por tiempo (calentamiento, cardio).
 *
 * ¿Por qué una NOTIFICACIÓN y no un simple sonido? Con la pantalla apagada
 * el teléfono pausa el código de la app, así que un `setTimeout` no llegaría
 * a sonar. Una notificación local programada la dispara el propio sistema a
 * su hora, con sonido, aunque la app esté dormida o en segundo plano.
 *
 * Si la app está abierta cuando termina el temporizador, el manejador de abajo
 * hace que la notificación también se muestre y suene.
 * La pantalla programa la alarma al empezar un temporizador y la cancela si
 * termina antes (o al salir de la pantalla).
 *
 * WEB: un navegador no puede programar notificaciones, así que ahí solo se
 * VIBRA el teléfono al terminar el temporizador, con un temporizador normal.
 * Solo funciona con la página abierta y la pantalla encendida, y solo en
 * navegadores que permiten vibrar (Chrome en Android sí; iPhone no).
 */
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Canal de Android para la alarma (en Android 8+ el sonido lo decide el canal).
 * El id se queda en 'descanso' porque así se creó la primera vez en los
 * teléfonos; solo cambia el nombre visible.
 */
const CANAL = 'descanso';

const esWeb = Platform.OS === 'web';

/** Patrón de vibración en la web: tres pulsos (milisegundos vibrando, pausa, vibrando…). */
const VIBRACION_WEB = [400, 200, 400, 200, 400];

/** Los identificadores de la web llevan este prefijo para distinguirlos de las notificaciones. */
const PREFIJO_WEB = 'web:';

/** Hace vibrar el teléfono desde el navegador, si este lo permite. */
function vibrarEnWeb(): void {
  const nav = (globalThis as { navigator?: { vibrate?: (patron: number[]) => boolean } }).navigator;
  nav?.vibrate?.(VIBRACION_WEB);
}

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
      vibrationPattern: [0, 400, 200, 400],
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

/** Qué dice la notificación. */
export interface TextoAlarma {
  titulo: string;
  cuerpo: string;
}

/**
 * Programa la alarma para la hora `fin` (milisegundos).
 * Devuelve su identificador para poder cancelarla, o null si no se pudo
 * (sin permiso o la hora ya pasó).
 */
export async function programarAlarma(fin: number, { titulo, cuerpo }: TextoAlarma): Promise<string | null> {
  if (fin <= Date.now()) return null;
  if (esWeb) {
    const temporizador = setTimeout(vibrarEnWeb, fin - Date.now());
    return `${PREFIJO_WEB}${temporizador}`;
  }
  try {
    await preparar();
    if (!(await tienePermiso())) return null;
    return await Notifications.scheduleNotificationAsync({
      content: {
        title: titulo,
        body: cuerpo,
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fin,
        channelId: CANAL,
      },
    });
  } catch (error) {
    // Si falla, el temporizador en pantalla sigue funcionando; solo no habrá alarma.
    console.warn('No se pudo programar la alarma', error);
    return null;
  }
}

/** Cancela la alarma (si aún no sonó) y la quita de la barra de notificaciones (si ya sonó).
 * En la web cancela la vibración pendiente. */
export async function cancelarAlarma(id: string): Promise<void> {
  if (id.startsWith(PREFIJO_WEB)) {
    clearTimeout(Number(id.slice(PREFIJO_WEB.length)));
    return;
  }
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
    await Notifications.dismissNotificationAsync(id);
  } catch (error) {
    console.warn('No se pudo cancelar la alarma', error);
  }
}
