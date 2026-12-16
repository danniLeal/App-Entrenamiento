/**
 * Validaciones del formulario de cuenta y traducción al español de los
 * errores de Supabase. Funciones puras: fáciles de probar.
 */

/** Largo mínimo de la contraseña que pide la app (Supabase pide al menos 6). */
export const CONTRASENA_MINIMA = 8;

export function correoValido(correo: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());
}

/** Cifras del código que llega al correo (en Supabase: "Email OTP length"). */
export const CODIGO_LARGO = 6;

/** Segundos que hay que esperar para pedir otro código (límite de Supabase). */
export const ESPERA_REENVIO_SEG = 60;

/** Deja solo las cifras: así se puede pegar "123 456" sin problema. */
export function limpiarCodigo(texto: string): string {
  return texto.replace(/\D/g, '').slice(0, CODIGO_LARGO);
}

interface DatosFormulario {
  modo: 'crear' | 'entrar';
  nombre: string;
  correo: string;
  contrasena: string;
  confirmacion: string;
}

/** Primer problema del formulario, o null si se puede enviar. */
export function problemaFormulario({ modo, nombre, correo, contrasena, confirmacion }: DatosFormulario): string | null {
  if (modo === 'crear' && nombre.trim() === '') return 'Escribe tu nombre.';
  if (!correoValido(correo)) return 'Escribe un correo válido.';
  if (modo === 'entrar') return contrasena === '' ? 'Escribe tu contraseña.' : null;
  if (contrasena.length < CONTRASENA_MINIMA)
    return `La contraseña debe tener al menos ${CONTRASENA_MINIMA} caracteres.`;
  if (contrasena !== confirmacion) return 'Las contraseñas no coinciden.';
  return null;
}

/** Mensajes para los códigos de error de Supabase Auth más comunes. */
const MENSAJES: Record<string, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  user_already_exists: 'Ya existe una cuenta con ese correo. Inicia sesión.',
  email_exists: 'Ya existe una cuenta con ese correo. Inicia sesión.',
  weak_password: 'La contraseña es muy débil. Prueba con una más larga.',
  email_not_confirmed: 'Primero confirma tu correo con el código que te enviamos.',
  // Supabase usa el mismo error para un código equivocado y uno caducado.
  otp_expired: 'El código no es correcto o ya caducó. Revísalo o pide uno nuevo.',
  email_address_not_authorized: 'Todavía no podemos enviar correos a esa dirección.',
  email_address_invalid: 'Ese correo no es válido.',
  over_email_send_rate_limit: 'Se enviaron demasiados correos. Espera unos minutos.',
  over_request_rate_limit: 'Demasiados intentos. Espera unos minutos.',
  signup_disabled: 'La creación de cuentas está desactivada.',
  same_password: 'La contraseña nueva debe ser distinta de la actual.',
};

/** Nombre de usuario: no vacío y como mucho 40 caracteres. */
export const NOMBRE_MAXIMO = 40;

export function mensajeErrorCuenta(error: { code?: string; message: string }): string {
  if (error.code && MENSAJES[error.code]) return MENSAJES[error.code];
  // El servidor de correo falló: no es un problema de conexión del usuario.
  if (/error sending .*(email|mail)/i.test(error.message))
    return 'No pudimos enviar el correo con el código. Inténtalo más tarde.';
  // Sin código conocido (por ejemplo, sin internet): mensaje general.
  return 'No se pudo completar. Revisa tu conexión e inténtalo de nuevo.';
}
