-- =====================================================================
-- Peak Ranking: tablas de la base de datos en Supabase.
--
-- Cómo usarlo: en el panel de Supabase, abre "SQL Editor", pega TODO este
-- archivo y pulsa "Run". Se puede ejecutar más de una vez sin problema.
--
-- Seguridad: cada tabla tiene RLS (Row Level Security) activado. Sus
-- reglas ("policies") solo dejan a cada usuario leer, crear y borrar SUS
-- filas (y cambiar sus rutinas). usuario_id se rellena solo con el usuario de la sesión.
-- =====================================================================

-- Rutinas creadas por el usuario ("Mi rutina").
create table if not exists public.rutinas_propias (
  usuario_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  titulo text not null check (char_length(titulo) between 1 and 40),
  grupos text[] not null default '{}',
  ejercicios jsonb not null,
  creada_en timestamptz not null default now(),
  primary key (usuario_id, id)
);

-- Cada premio (o penalización) de XP es un movimiento; la XP total es la suma.
-- La pareja (motivo, referencia_id) es única: el mismo logro no se premia dos veces.
create table if not exists public.movimientos_xp (
  usuario_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  cantidad integer not null,
  motivo text not null,
  referencia_id text not null,
  otorgado_en timestamptz not null default now(),
  primary key (usuario_id, id),
  unique (usuario_id, motivo, referencia_id)
);

-- Qué motivos y cantidades se aceptan. Van fuera de "create table" para que,
-- al ejecutar el archivo otra vez, también se actualicen en una tabla que ya existe.
-- 'dia_fallado' es el único motivo que resta XP; los demás solo suman.
alter table public.movimientos_xp drop constraint if exists movimientos_xp_motivo_check;
alter table public.movimientos_xp add constraint movimientos_xp_motivo_check
  check (motivo in (
    'rutina_completada', 'desafio_completado', 'record_personal',
    'objetivo_semanal', 'actividad_adicional', 'dia_fallado'));
alter table public.movimientos_xp drop constraint if exists movimientos_xp_cantidad_check;
alter table public.movimientos_xp add constraint movimientos_xp_cantidad_check
  check (case when motivo = 'dia_fallado'
    then cantidad between -500 and -1
    else cantidad between 1 and 500 end);

-- Rutinas terminadas y en qué día (para la "Rutina de hoy" y la próxima).
create table if not exists public.rutinas_completadas (
  usuario_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  sesion_id text not null,
  rutina_id text not null,
  fecha date not null,
  completada_en timestamptz not null default now(),
  primary key (usuario_id, sesion_id)
);

-- Qué ejercicios se hicieron en cada entrenamiento (copia de la rutina en ese
-- momento): de aquí sale el avance de repeticiones de la pantalla Progreso.
alter table public.rutinas_completadas add column if not exists ejercicios jsonb;
-- A los entrenamientos anteriores se les pone lo que tiene hoy su rutina: hasta
-- ahora no se podían editar, así que es lo que se hizo. Solo rellena los vacíos.
update public.rutinas_completadas c
  set ejercicios = r.ejercicios
  from public.rutinas_propias r
  where r.usuario_id = c.usuario_id and r.id = c.rutina_id and c.ejercicios is null;

alter table public.rutinas_propias enable row level security;
alter table public.movimientos_xp enable row level security;
alter table public.rutinas_completadas enable row level security;

-- Reglas: "(select auth.uid())" es el usuario de la sesión.
-- Se borran antes de crearlas para poder ejecutar el archivo otra vez.
drop policy if exists "rutinas: ver las mias" on public.rutinas_propias;
drop policy if exists "rutinas: crear las mias" on public.rutinas_propias;
drop policy if exists "rutinas: borrar las mias" on public.rutinas_propias;
drop policy if exists "rutinas: cambiar las mias" on public.rutinas_propias;
create policy "rutinas: ver las mias" on public.rutinas_propias
  for select to authenticated using ((select auth.uid()) = usuario_id);
create policy "rutinas: crear las mias" on public.rutinas_propias
  for insert to authenticated with check ((select auth.uid()) = usuario_id);
create policy "rutinas: borrar las mias" on public.rutinas_propias
  for delete to authenticated using ((select auth.uid()) = usuario_id);
-- Para editar: solo sus filas. Qué columnas se pueden cambiar lo limita
-- el "grant update (...)" de abajo.
create policy "rutinas: cambiar las mias" on public.rutinas_propias
  for update to authenticated
  using ((select auth.uid()) = usuario_id)
  with check ((select auth.uid()) = usuario_id);

-- La XP y las rutinas completadas no se pueden editar ni borrar desde la app.
drop policy if exists "xp: ver la mia" on public.movimientos_xp;
drop policy if exists "xp: crear la mia" on public.movimientos_xp;
create policy "xp: ver la mia" on public.movimientos_xp
  for select to authenticated using ((select auth.uid()) = usuario_id);
create policy "xp: crear la mia" on public.movimientos_xp
  for insert to authenticated with check ((select auth.uid()) = usuario_id);

drop policy if exists "completadas: ver las mias" on public.rutinas_completadas;
drop policy if exists "completadas: crear las mias" on public.rutinas_completadas;
create policy "completadas: ver las mias" on public.rutinas_completadas
  for select to authenticated using ((select auth.uid()) = usuario_id);
create policy "completadas: crear las mias" on public.rutinas_completadas
  for insert to authenticated with check ((select auth.uid()) = usuario_id);

-- Ajustes del usuario (modo claro/oscuro...). Una fila por usuario.
create table if not exists public.ajustes_usuario (
  usuario_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  tema text check (tema in ('claro', 'oscuro')),
  actualizado_en timestamptz not null default now()
);

-- Plan semanal propio: qué rutina propia toca cada día, por ejemplo
-- {"lunes": "propia-123", "martes": "propia-456"}. null = plan del PDF.
-- "if exists / if not exists" permite volver a ejecutar el archivo sin errores.
-- rutina_inicio_id (una sola rutina para todos los días) se sustituyó por esto.
alter table public.ajustes_usuario drop column if exists rutina_inicio_id;
alter table public.ajustes_usuario add column if not exists plan_semanal jsonb;

alter table public.ajustes_usuario enable row level security;

drop policy if exists "ajustes: ver los mios" on public.ajustes_usuario;
drop policy if exists "ajustes: crear los mios" on public.ajustes_usuario;
drop policy if exists "ajustes: cambiar los mios" on public.ajustes_usuario;
create policy "ajustes: ver los mios" on public.ajustes_usuario
  for select to authenticated using ((select auth.uid()) = usuario_id);
create policy "ajustes: crear los mios" on public.ajustes_usuario
  for insert to authenticated with check ((select auth.uid()) = usuario_id);
create policy "ajustes: cambiar los mios" on public.ajustes_usuario
  for update to authenticated
  using ((select auth.uid()) = usuario_id)
  with check ((select auth.uid()) = usuario_id);

-- ─────────────────────────────────────────────────────────────────────────
-- PERMISOS DE LA API
-- Los proyectos nuevos de Supabase no dan acceso automático a las tablas
-- nuevas: sin estas líneas, la app recibe "permission denied" aunque el
-- usuario haya iniciado sesión. Las reglas RLS de arriba siguen decidiendo
-- QUÉ filas ve cada uno; esto solo permite QUÉ operaciones puede intentar.
-- Solo para usuarios con sesión ("authenticated"); sin sesión ("anon"), nada.
-- Son las operaciones justas que usa la app (services/almacen-nube.ts):
-- la XP y las rutinas completadas solo se leen y se crean, nunca se cambian.
-- ─────────────────────────────────────────────────────────────────────────
grant select, insert, delete on public.rutinas_propias to authenticated;
-- De las rutinas se puede cambiar el nombre y los ejercicios, pero no el dueño.
grant update (titulo, grupos, ejercicios) on public.rutinas_propias to authenticated;
grant select, insert on public.movimientos_xp to authenticated;
grant select, insert on public.rutinas_completadas to authenticated;
grant select, insert, update on public.ajustes_usuario to authenticated;
