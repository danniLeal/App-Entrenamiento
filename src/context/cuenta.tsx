/**
 * Cuenta del usuario (Supabase Auth), compartida por toda la app.
 *
 * - Sin sesión: los datos se guardan en el dispositivo (almacenLocal).
 * - Con sesión: se guardan en la nube, en la cuenta del usuario.
 * - Al iniciar sesión, lo que se hizo sin cuenta (rutinas, XP) se pasa a la
 *   cuenta y se borra del dispositivo. Si el paso falla, no se borra nada.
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

/** ok: true si salió bien. confirmarCorreo: la cuenta existe pero falta confirmar el correo. */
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
  cerrarSesion: () => Promise<void>;
}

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

  // 2. Al iniciar sesión: pasar los datos del dispositivo a la cuenta y
  //    después dejar lista la nube de ese usuario.
  const usuarioId = sesion?.user.id ?? null;
  useEffect(() => {
    if (!supabase || usuarioId === null) return;
    const nube = crearAlmacenNube(supabase, usuarioId);
    let activo = true;
    pasarDatosANube(almacenLocal, nube)
      .then(() => vaciarAlmacenLocal())
      .catch((error: unknown) =>
        console.warn('No se pudieron pasar los datos del dispositivo a la cuenta', error),
      )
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
    // Sin sesión = Supabase pide confirmar el correo antes de entrar.
    return { ok: true, confirmarCorreo: data.session === null };
  };

  const iniciarSesion: ValorCuenta['iniciarSesion'] = async ({ correo, contrasena }) => {
    if (!supabase) return SIN_CONFIGURAR;
    const { error } = await supabase.auth.signInWithPassword({
      email: correo.trim(),
      password: contrasena,
    });
    if (error) return { ok: false, mensaje: mensajeErrorCuenta(error) };
    return { ok: true, confirmarCorreo: false };
  };

  const cerrarSesion = async () => {
    await supabase?.auth.signOut();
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
        cerrarSesion,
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
