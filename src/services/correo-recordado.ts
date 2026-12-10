/**
 * "Recordar mi correo": guarda en el dispositivo SOLO el correo de la cuenta,
 * para rellenarlo al volver a iniciar sesión. La contraseña nunca se guarda
 * aquí: de eso se encarga el gestor de contraseñas del teléfono o del
 * navegador, que la guarda cifrada.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const CLAVE = 'rankup:correo-recordado:v1';

export async function leerCorreoRecordado(): Promise<string | null> {
  try {
    const correo = await AsyncStorage.getItem(CLAVE);
    return correo && correo.length <= 254 ? correo : null;
  } catch {
    return null;
  }
}

/** Guarda el correo si `recordar` es true; si no, borra el que hubiera. */
export async function actualizarCorreoRecordado(correo: string, recordar: boolean): Promise<void> {
  try {
    if (recordar) await AsyncStorage.setItem(CLAVE, correo.trim());
    else await AsyncStorage.removeItem(CLAVE);
  } catch (error) {
    console.warn('No se pudo guardar el correo recordado', error);
  }
}
