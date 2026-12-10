# Conectar RankUp con Supabase

Supabase es la base de datos en la nube de RankUp y también gestiona las cuentas (correo y contraseña). Sin conectarlo, la app funciona igual, pero sin cuentas: guarda todo solo en el dispositivo.

Estos pasos se hacen **una sola vez**.

## 1. Crear el proyecto

1. Entra en https://supabase.com y crea una cuenta (el plan gratuito sirve).
2. Pulsa **New project**. Ponle un nombre (por ejemplo `rankup`), elige una región cercana y crea una contraseña para la base de datos. Guárdala en tu gestor de contraseñas: no hace falta ponerla en la app.

## 2. Crear las tablas

1. En el panel del proyecto, abre **SQL Editor**.
2. Copia **todo** el archivo [supabase/esquema.sql](../supabase/esquema.sql), pégalo y pulsa **Run**.
3. En **Table Editor** deberían aparecer cuatro tablas: `rutinas_propias`, `movimientos_xp`, `rutinas_completadas` y `ajustes_usuario`, cada una con el candado de **RLS** activado.
   - El final del archivo da **permisos** (`grant`) a los usuarios con sesión. Los proyectos nuevos de Supabase no los dan solos: sin ellos, la app recibe "permission denied" aunque hayas iniciado sesión.
4. Si el archivo cambia más adelante (por ejemplo, con tablas nuevas), vuelve a pegarlo entero y pulsa **Run**: no borra datos.

## 3. Conectar la app

1. En el panel, pulsa **Connect** → **Framework** ("Use a client library") y elige **Expo React Native**. En la pestaña `.env.local` del paso 2 están la URL y la clave.
   - **Solo copia esos dos valores.** No hagas el `npm install` (ya está instalado) ni copies `utils/supabase.ts` ni `App.tsx`: RankUp ya tiene su conexión en `src/services/supabase.ts`, y un `App.tsx` rompería Expo Router.
   - **Ojo con el nombre:** Supabase llama a la clave `EXPO_PUBLIC_SUPABASE_KEY`, pero RankUp la busca como `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Cambia el nombre de la izquierda del `=`.
2. En la carpeta del proyecto, copia `.env.example` como **`.env.local`** y pon esos dos valores:

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx
   ```

   `.env.local` no se sube a git. La publishable key es pública por diseño: lo que protege los datos son las reglas RLS del paso 2.
3. Reinicia el servidor de Expo (`Ctrl + C` y `npx expo start`): las variables solo se leen al arrancar. Al arrancar debe aparecer `env: load .env.local`.

## 4. Confirmación de correo

Por defecto, Supabase pide **confirmar el correo** antes de poder entrar: al crear la cuenta llega un correo con un enlace. RankUp ya avisa de esto en pantalla.

- El enlace lleva a la **Site URL** del proyecto (*Authentication → URL Configuration*). Pon ahí la dirección de tu app en Vercel (por ejemplo `https://app-entrenamiento.vercel.app`).
- **Solo para probar**, puedes desactivarla en *Authentication → Sign In / Providers → Email → Confirm email*. Vuelve a activarla antes de que otras personas usen la app.
- El servicio de correo incluido en Supabase envía pocos correos por hora. Para uso real hay que configurar uno propio (SMTP).

## 5. Vercel

En Vercel: *Settings → Environment Variables*, añade las mismas dos variables (`EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) y vuelve a desplegar. Se incluyen en la app al compilar, así que sin redeploy no aparecen.

## Cómo se usan los datos

- **Sin sesión:** rutinas y XP en el dispositivo (`services/almacen-local.ts`).
- **Al iniciar sesión:** lo guardado en el dispositivo se pasa a la cuenta y se borra del dispositivo. Si falla (por ejemplo, sin internet), no se borra nada.
- **Con sesión:** todo se lee y se guarda en Supabase (`services/almacen-nube.ts`).
- **Al cerrar sesión:** la app vuelve al dispositivo, que estará vacío; los datos siguen en la cuenta.
