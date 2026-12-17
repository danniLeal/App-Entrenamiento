# Conectar Peak Ranking con Supabase

Supabase es la base de datos en la nube de Peak Ranking y también gestiona las cuentas (correo y contraseña). Sin conectarlo, la app funciona igual, pero sin cuentas: guarda todo solo en el dispositivo.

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
   - **Solo copia esos dos valores.** No hagas el `npm install` (ya está instalado) ni copies `utils/supabase.ts` ni `App.tsx`: Peak Ranking ya tiene su conexión en `src/services/supabase.ts`, y un `App.tsx` rompería Expo Router.
   - **Ojo con el nombre:** Supabase llama a la clave `EXPO_PUBLIC_SUPABASE_KEY`, pero Peak Ranking la busca como `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Cambia el nombre de la izquierda del `=`.
2. En la carpeta del proyecto, copia `.env.example` como **`.env.local`** y pon esos dos valores:

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx
   ```

   `.env.local` no se sube a git. La publishable key es pública por diseño: lo que protege los datos son las reglas RLS del paso 2.
3. Reinicia el servidor de Expo (`Ctrl + C` y `npx expo start`): las variables solo se leen al arrancar. Al arrancar debe aparecer `env: load .env.local`.

## 4. Confirmación del correo con un código de 6 cifras

Al crear una cuenta, Supabase envía un código al correo y la app lo pide antes de abrir la sesión. Todo se configura en el panel. Hazlo **en este orden** y deja el paso 4 para cuando la versión nueva de la app ya esté publicada:

1. **Servidor de correo propio (SMTP)**, en *Authentication → Emails → SMTP Settings*. Es obligatorio: el servicio incluido en Supabase solo envía a los miembros del equipo del proyecto, y 2 correos por hora. La opción más sencilla sin dominio propio es una cuenta de Gmail creada para la app:
   - En esa cuenta de Google, activa la verificación en dos pasos y crea una **contraseña de aplicación** (https://myaccount.google.com/apppasswords).
   - Host `smtp.gmail.com`, puerto `465`, usuario y remitente: el Gmail completo; contraseña: la de aplicación; nombre del remitente: `Peak Ranking`.
   - La contraseña se escribe **solo en Supabase**, nunca en el código ni en `.env.local`.
   - Para muchos usuarios conviene un servicio de envío con dominio propio.
2. **Plantilla**, en *Authentication → Emails → Templates → Confirm sign up*. Asunto: `Tu código de Peak Ranking`. Como contenido, pega [supabase/correo-confirmacion.html](../supabase/correo-confirmacion.html). `{{ .Token }}` es lo que Supabase cambia por el código: sin él, llega un enlace y no un código.
3. **Código de 6 cifras**, en *Authentication → Sign In / Providers → Email*: "Email OTP length" en **6** (la app no acepta otro largo) y "Email OTP expiration" en **3600** (1 hora, lo que dice el correo).
4. En esa misma pantalla, activa **Confirm email** y guarda. Mientras esté apagado, las cuentas se crean sin pedir código.

Las cuentas creadas con la confirmación apagada ya cuentan como confirmadas: siguen entrando igual, sin código.

Con SMTP propio, Supabase empieza con un límite de 30 correos por hora (*Authentication → Rate Limits*).

El **cambio de correo** en Mi cuenta sigue usando un enlace, que lleva a la **Site URL** (*Authentication → URL Configuration*): pon ahí la dirección de la app en Vercel.

## 5. Vercel

En Vercel: *Settings → Environment Variables*, añade las mismas dos variables (`EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) y vuelve a desplegar. Se incluyen en la app al compilar, así que sin redeploy no aparecen.

## Cómo se usan los datos

- **Sin sesión:** rutinas y XP en el dispositivo (`services/almacen-local.ts`).
- **Al iniciar sesión:** lo guardado en el dispositivo se pasa a la cuenta y se borra del dispositivo. Si falla (por ejemplo, sin internet), no se borra nada.
- **Con sesión:** todo se lee y se guarda en Supabase (`services/almacen-nube.ts`).
- **Al cerrar sesión:** la app vuelve al dispositivo, que estará vacío; los datos siguen en la cuenta.
