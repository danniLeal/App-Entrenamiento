/**
 * Cuenta del usuario (Supabase Auth), compartida por toda la app.
 *
 * - Sin sesión: los datos se guardan en el dispositivo (almacenLocal).
 * - Con sesión: se guardan en la nube, en la cuenta del usuario.
 * - Sin cuenta, todo es de prueba: al iniciar sesión no pasa nada a la cuenta
 *   (solo el modo de color, si la cuenta no tiene) y se borra del dispositivo.
 *
 * Los contextos de progreso y rutinas leen `almacen` y recargan sus datos
 * cada vez que cambia (al iniciar o cerrar sesión).
 *
 * Si Supabase no está configurado (ver .env.example), `configurado` es false
 * y la app funciona igual, solo con el dispositivo.
 */
import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Almacen } from '@/services/almacen';
import { almacenLocal, vaciarAlmacenLocal } from '@/services/almacen-local';
import { crearAlmacenNube, pasarDatosANube } from '@/services/almacen-nube';
import { supabase } from '@/services/supabase';
import { mensajeErrorCuenta } from '@/utils/cuenta';

export interface Usuario {
  id: string;
  correo: string;
  nombre: string;
}

/**
 * ok: true si salió bien. confirmarCorreo: la cuenta existe, pero falta
 * escribir el código de 6 cifras enviado al correo (todavía no hay sesión).
 */
export type ResultadoCuenta =
  | { ok: true; confirmarCorreo: boolean }
  | { ok: false; mensaje: string };

interface ValorCuenta {
  /** false si faltan las variables de Supabase: no se pueden crear cuentas. */
  configurado: boolean;
  usuario: Usuario | null;
  /** true mientras se lee la sesión guardada o se pasan datos a la cuenta. */
  preparando: boolean;
  /** Dónde se guardan ahora los datos (dispositivo o nube). */
  almacen: Almacen;
  crearCuenta: (datos: { nombre: string; correo: string; contrasena: string }) => Promise<ResultadoCuenta>;
  iniciarSesion: (datos: { correo: string; contrasena: string }) => Promise<ResultadoCuenta>;
  /**
   * Confirma el correo con el código recibido y abre la sesión.
   * contrasenaNueva: la elegida al crear la cuenta (ver más abajo).
   */
  verificarCodigo: (datos: {
    correo: string;
    codigo: string;
    contrasenaNueva?: string;
  }) => Promise<ResultadoCuenta>;
  /** Envía otro código al correo (Supabase permite uno por minuto). */
  reenviarCodigo: (correo: string) => Promise<ResultadoCuenta>;
  cerrarSesion: () => Promise<void>;
  /** Cambia el nombre de usuario (se guarda con la cuenta). */
  cambiarNombre: (nombre: string) => Promise<ResultadoCambio>;
  /** Cambia el correo. Pide la contraseña actual para confirmar que eres tú. */
  cambiarCorreo: (datos: { correo: string; contrasenaActual: string }) => Promise<ResultadoCambio>;
  /** Cambia la contraseña. Pide la actual para confirmar que eres tú. */
  cambiarContrasena: (datos: { actual: string; nueva: string }) => Promise<ResultadoCambio>;
}

/**
 * Resultado de cambiar un dato de la cuenta. pendiente: Supabase pide
 * confirmar el cambio desde el correo antes de aplicarlo.
 */
export type ResultadoCambio = { ok: true; pendiente: boolean } | { ok: false; mensaje: string };

const ContextoCuenta = createContext<ValorCuenta | null>(null);

const SIN_CONFIGURAR: ResultadoCuenta = {
  ok: false,
  mensaje: 'Las cuentas todavía no están configuradas en esta app.',
};

export function ProveedorCuenta({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [leyendoSesion, setLeyendoSesion] = useState(supabase !== null);
  // Almacén de la nube, listo para usar: solo después de pasar los datos locales.
  const [almacenNube, setAlmacenNube] = useState<Almacen | null>(null);

  // 1. Leer la sesión guardada y escuchar cuando se inicia o se cierra.
  useEffect(() => {
    if (!supabase) return;
    supabase.auth
      .getSession()
      .then(({ data }) => setSesion(data.session))
      .finally(() => setLeyendoSesion(false));
    // Supabase recomienda no llamar a otras funciones suyas dentro de este
    // aviso; solo guardamos la sesión y el paso 2 hace el resto.
    const { data } = supabase.auth.onAuthStateChange((_evento, nueva) => setSesion(nueva));
    return () => data.subscription.unsubscribe();
  }, []);

  // 2. Al iniciar sesión: pasar el modo de color, borrar las pruebas del
  //    dispositivo y después dejar lista la nube de ese usuario.
  const usuarioId = sesion?.user.id ?? null;
  useEffect(() => {
    if (!supabase || usuarioId === null) return;
    const nube = crearAlmacenNube(supabase, usuarioId);
    let activo = true;
    pasarDatosANube(almacenLocal, nube)
      .catch((error: unknown) => console.warn('No se pudo pasar el modo de color a la cuenta', error))
      // Las pruebas sin cuenta se borran siempre, aunque falle lo anterior.
      .then(() => vaciarAlmacenLocal())
      .catch((error: unknown) => console.warn('No se pudieron borrar los datos de prueba', error))
      .finally(() => {
        if (activo) setAlmacenNube(nube);
      });
    return () => {
      activo = false;
    };
  }, [usuarioId]);

  const usuario = useMemo<Usuario | null>(() => {
    if (!sesion) return null;
    const { id, email, user_metadata } = sesion.user;
    const correo = email ?? '';
    const nombre = typeof user_metadata?.nombre === 'string' ? user_metadata.nombre : correo;
    return { id, correo, nombre };
  }, [sesion]);

  const crearCuenta: ValorCuenta['crearCuenta'] = async ({ nombre, correo, contrasena }) => {
    if (!supabase) return SIN_CONFIGURAR;
    const { data, error } = await supabase.auth.signUp({
      email: correo.trim(),
      password: contrasena,
      // El nombre se guarda con la cuenta (user_metadata) para saludar al usuario.
      options: { data: { nombre: nombre.trim() } },
    });
    if (error) return { ok: false, mensaje: mensajeErrorCuenta(error) };
    // Si el correo ya tiene una cuenta confirmada, Supabase no da error ni envía
    // nada: responde con un usuario sin identidades.
    if (data.session === null && data.user?.identities?.length === 0) {
      return { ok: false, mensaje: 'Ya existe una cuenta con ese correo. Inicia sesión.' };
    }
    // Sin sesión = Supabase pide confirmar el correo antes de entrar.
    return { ok: true, confirmarCorreo: data.session === null };
  };

  const iniciarSesion: ValorCuenta['iniciarSesion'] = async ({ correo, contrasena }) => {
    if (!supabase) return SIN_CONFIGURAR;
    const { error } = await supabase.auth.signInWithPassword({
      email: correo.trim(),
      password: contrasena,
    });
    // Cuenta creada pero sin confirmar: la pantalla pedirá el código.
    if (error?.code === 'email_not_confirmed') return { ok: true, confirmarCorreo: true };
    if (error) return { ok: false, mensaje: mensajeErrorCuenta(error) };
    return { ok: true, confirmarCorreo: false };
  };

  const verificarCodigo: ValorCuenta['verificarCodigo'] = async ({
    correo,
    codigo,
    contrasenaNueva,
  }) => {
    if (!supabase) return SIN_CONFIGURAR;
    // Si el código es correcto, Supabase abre la sesión (onAuthStateChange).
    const { error } = await supabase.auth.verifyOtp({
      email: correo.trim(),
      token: codigo,
      type: 'email',
    });
    if (error) return { ok: false, mensaje: mensajeErrorCuenta(error) };
    // Si alguien había registrado antes este correo sin confirmarlo, la cuenta
    // podría conservar la contraseña de entonces. Quien confirma es el dueño
    // del correo: dejamos puesta la suya. "same_password" = ya era esa.
    if (contrasenaNueva) {
      const cambio = await supabase.auth.updateUser({ password: contrasenaNueva });
      if (cambio.error && cambio.error.code !== 'same_password') {
        console.warn('No se pudo fijar la contraseña elegida', cambio.error);
      }
    }
    return { ok: true, confirmarCorreo: false };
  };

  const reenviarCodigo: ValorCuenta['reenviarCodigo'] = async (correo) => {
    if (!supabase) return SIN_CONFIGURAR;
    const { error } = await supabase.auth.resend({ type: 'signup', email: correo.trim() });
    if (error) return { ok: false, mensaje: mensajeErrorCuenta(error) };
    return { ok: true, confirmarCorreo: true };
  };

  const cerrarSesion = async () => {
    await supabase?.auth.signOut();
  };

  const SIN_SESION: ResultadoCambio = { ok: false, mensaje: 'Inicia sesión para cambiar tus datos.' };

  /**
   * Comprueba la contraseña actual volviendo a iniciar sesión con ella: así,
   * si alguien encuentra la app abierta, no puede cambiar el correo ni la
   * contraseña sin saberla.
   */
  const comprobarContrasena = async (contrasena: string): Promise<string | null> => {
    if (!supabase || !sesion?.user.email) return SIN_SESION.mensaje;
    const { error } = await supabase.auth.signInWithPassword({
      email: sesion.user.email,
      password: contrasena,
    });
    if (!error) return null;
    return error.code === 'invalid_credentials'
      ? 'La contraseña actual no es correcta.'
      : mensajeErrorCuenta(error);
  };

  const cambiarNombre: ValorCuenta['cambiarNombre'] = async (nombre) => {
    if (!supabase || !sesion) return SIN_SESION;
    const { error } = await supabase.auth.updateUser({ data: { nombre: nombre.trim() } });
    if (error) return { ok: false, mensaje: mensajeErrorCuenta(error) };
    return { ok: true, pendiente: false };
  };

  const cambiarCorreo: ValorCuenta['cambiarCorreo'] = async ({ correo, contrasenaActual }) => {
    if (!supabase || !sesion) return SIN_SESION;
    const problema = await comprobarContrasena(contrasenaActual);
    if (problema) return { ok: false, mensaje: problema };
    const nuevo = correo.trim().toLowerCase();
    const { data, error } = await supabase.auth.updateUser({ email: nuevo });
    if (error) {
      const mensaje =
        error.code === 'email_exists' || error.code === 'user_already_exists'
          ? 'Ya existe una cuenta con ese correo.'
          : mensajeErrorCuenta(error);
      return { ok: false, mensaje };
    }
    // Si Supabase pide confirmación, el correo nuevo queda en "new_email"
    // hasta que se abra el enlace; si no, ya es el correo de la cuenta.
    return { ok: true, pendiente: data.user.email?.toLowerCase() !== nuevo };
  };

  const cambiarContrasena: ValorCuenta['cambiarContrasena'] = async ({ actual, nueva }) => {
    if (!supabase || !sesion) return SIN_SESION;
    const problema = await comprobarContrasena(actual);
    if (problema) return { ok: false, mensaje: problema };
    const { error } = await supabase.auth.updateUser({ password: nueva });
    if (error) return { ok: false, mensaje: mensajeErrorCuenta(error) };
    return { ok: true, pendiente: false };
  };

  // 3. El almacén en uso: el de la nube si es de quien tiene la sesión;
  //    si no, el del dispositivo. Con sesión, hasta que la nube esté lista
  //    se sigue "preparando" (los demás contextos esperan).
  const nubeLista = usuarioId !== null && almacenNube?.usuarioId === usuarioId;
  const almacen = nubeLista && almacenNube ? almacenNube : almacenLocal;
  const preparando = leyendoSesion || (usuarioId !== null && !nubeLista);

  return (
    <ContextoCuenta.Provider
      value={{
        configurado: supabase !== null,
        usuario,
        preparando,
        almacen,
        crearCuenta,
        iniciarSesion,
        verificarCodigo,
        reenviarCodigo,
        cerrarSesion,
        cambiarNombre,
        cambiarCorreo,
        cambiarContrasena,
      }}>
      {children}
    </ContextoCuenta.Provider>
  );
}

export function useCuenta(): ValorCuenta {
  const valor = useContext(ContextoCuenta);
  if (!valor) throw new Error('useCuenta debe usarse dentro de <ProveedorCuenta>');
  return valor;
}
