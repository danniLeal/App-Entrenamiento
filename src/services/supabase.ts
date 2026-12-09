/**
 * Conexión con Supabase (base de datos y cuentas de usuario), siguiendo el
 * ejemplo oficial de Supabase para Expo.
 *
 * La dirección del proyecto y su "publishable key" se leen de variables de
 * entorno (archivo .env.local, ver .env.example). Esa clave es pública por
 * diseño: lo que protege los datos son las reglas de la base de datos
 * (supabase/esquema.sql), que solo dejan a cada usuario ver lo suyo.
 *
 * Si las variables no están puestas, `supabase` es null: la app sigue
 * funcionando sin cuentas y guardando todo en el dispositivo.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const clave = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase: SupabaseClient | null =
  url && clave
    ? createClient(url, clave, {
        auth: {
          // La sesión se guarda en el dispositivo: no hay que iniciarla cada vez.
          storage: AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;
