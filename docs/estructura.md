# Estructura del proyecto RankUp

App móvil hecha con **React Native + Expo (SDK 58) + TypeScript**, con navegación de **Expo Router**.

El proyecto se construye **por partes**. Este documento describe solo lo que ya existe y se actualiza en cada parte.

## Parte 1: menú de inicio ✅

```
RankUp/
├── app.json              Configuración de Expo: nombre, ícono, splash, esquema de enlaces
├── package.json          Dependencias y comandos (npm start, npm run lint...)
├── tsconfig.json         Configuración de TypeScript y el alias "@/" → src/
├── eslint.config.js      Reglas del linter (revisa errores y estilo del código)
├── assets/images/        Ícono, splash y favicon de la app
├── docs/estructura.md    Este archivo
└── src/
    ├── app/
    │   ├── _layout.tsx           Layout raíz: tema y MENÚ LATERAL (Drawer)
    │   └── (principal)/          Grupo de pantallas (el paréntesis no aparece en la URL)
    │       ├── _layout.tsx       Pila de pantallas: Inicio → sección → entrenamiento
    │       ├── index.tsx         INICIO (ruta "/")
    │       ├── grupo/[id].tsx    Sección por grupo muscular ("/grupo/brazo"...)
    │       └── sesion/[rutinaId].tsx  MODO ENTRENAMIENTO ("/sesion/miercoles"...)
    ├── components/
    │   ├── ui/
    │   │   ├── pantalla.tsx      Contenedor base de cada pantalla
    │   │   ├── boton.tsx         Botón grande (primario / secundario / deshabilitado)
    │   │   ├── themed-text.tsx   Texto con el color del tema
    │   │   └── themed-view.tsx   Caja con el fondo del tema
    │   ├── progreso/
    │   │   ├── insignia-rango.tsx  Emblema de rombo con la letra del rango + marcas de nivel
    │   │   └── tarjeta-rango.tsx   Insignia, nombre del rango, XP y progreso al siguiente
    │   ├── navegacion/
    │   │   └── menu-lateral.tsx    Contenido del menú lateral
    │   ├── rutinas/
    │   │   ├── tarjeta-rutina.tsx      Una rutina completa (en las secciones)
    │   │   └── vista-previa-rutina.tsx Resumen corto (en "Rutina de hoy")
    │   └── entrenamiento/
    │       ├── ejercicio-sesion.tsx      Un ejercicio: Comenzar → Serie → Descanso → Completado
    │       └── temporizador-descanso.tsx Cuenta atrás del descanso
    ├── constants/
    │   ├── theme.ts          Colores, fuentes y espaciados
    │   ├── rangos.ts         Umbrales de XP de cada rango (provisionales)
    │   ├── grupos.ts         Secciones: Brazo, Espalda, Pecho, Pierna, Abdomen, Cardio y core
    │   ├── dias.ts           Orden y nombre visible de los días de la semana
    │   └── entrenamiento.ts  DESCANSO_SEG = 60 (descanso entre series)
    ├── data/
    │   └── rutina-basica.ts  Tu rutina del PDF: días de la semana + variantes
    ├── types/
    │   ├── progreso.ts       Tipos de la XP y los rangos
    │   └── rutina.ts         Tipos de rutina, ejercicio y objetivo (series × reps, tiempo...)
    ├── utils/
    │   ├── rangos.ts         Cálculo del rango y del progreso a partir de la XP
    │   ├── rutina.ts         Rutina de hoy, rutinas de un grupo y textos ("4 × 10–12 reps")
    │   └── sesion.ts         Reglas del modo entrenamiento (reductor de estados)
    ├── hooks/
    │   ├── use-ahora.ts      Hora actual, actualizada mientras corre el temporizador
    │   └── use-theme.ts…     Modo claro/oscuro y colores
    └── global.css            Fuentes para la versión web
```

### Cómo encajan las piezas

```
app/index.tsx  (pantalla)
  ├── Pantalla      → contenedor con fondo y márgenes
  ├── BarraXP       → usa utils/rangos.ts → que usa constants/rangos.ts
  └── Boton         → botones del menú
```

- **`src/app/`** solo contiene pantallas. Expo Router convierte cada archivo en una ruta (`index.tsx` → `/`). Los archivos `_layout.tsx` no son pantallas: definen cómo se navega.
- **`components/`** contiene piezas visuales reutilizables. No saben de dónde salen los datos: los reciben por *props*. Por ejemplo, `<BarraXP xp={0} />`.
- **`utils/rangos.ts`** contiene funciones *puras*: entra un número y sale un resultado. No dependen de la pantalla, así que son fáciles de probar.
- **`constants/`** reúne los valores que podríamos querer ajustar, como los umbrales de rango, en un solo lugar.

## Parte 2: rutina básica por grupo muscular ✅

- `data/rutina-basica.ts` transcribe tu PDF. Cada rutina indica su día (o `null` si es una variante) y los grupos en los que aparece. Por ejemplo, el lunes "Espalda y bíceps" está en Espalda y en Brazo.
- Inicio muestra la **rutina de hoy** según el día del teléfono, más un botón por **grupo muscular**.
- `grupo/[id].tsx` es una sola pantalla que sirve para todas las secciones, porque lee el grupo de la dirección.
- Para cambiar la rutina basta con editar `data/rutina-basica.ts`: las pantallas se actualizan solas.

```
data/rutina-basica.ts → utils/rutina.ts → app/index.tsx y app/grupo/[id].tsx
                                        → components/rutinas/tarjeta-rutina.tsx
```

## Parte 3: modo entrenamiento ✅

- En Inicio, "Rutina de hoy" muestra solo una **vista previa** con el botón **Comenzar rutina**.
- `sesion/[rutinaId].tsx` lista los ejercicios. Cada uno pasa por estas fases:
  `pendiente → (Comenzar) → serie 1 → (Descanso) → 1 min → serie 2 → … → (Terminar ejercicio) → completado`.
- Las reglas están en `utils/sesion.ts`, separadas de la pantalla. Por ejemplo: un solo ejercicio a la vez, y no se puede pulsar "Descanso" dos veces.
- El temporizador calcula el tiempo restante a partir de la hora de inicio del descanso, así que sigue siendo exacto aunque el teléfono se bloquee un momento.
- La sesión **no se guarda todavía**: si cierras la pantalla, se pierde, y no suma XP.

## Parte 4: menú lateral ✅

- `app/_layout.tsx` usa el **Drawer** de Expo Router. Se abre con el botón ☰ de Inicio o deslizando desde el borde izquierdo.
- Crear rutinas, Progreso, Perfil y Explorar ejercicios aparecen ahí como "Próximamente", para que Inicio no se llene de botones.

## Parte 5: rediseño visual y modo oscuro ✅

Estilo inspirado en un panel de fitness oscuro, con los colores de RankUp (morado y blanco):

- **Colores** en `constants/theme.ts`, en modo claro y oscuro: `accent` (morado para textos y barras), `accentFill` (relleno de botones), `onAccent` (texto sobre morado), `accentSoft`, `border`. También `Radius` para los bordes redondeados.
- **Modo oscuro:** `context/preferencia-tema.tsx` guarda el modo elegido (Claro u Oscuro; al abrir la app empieza en el modo del teléfono). Se cambia desde el menú lateral, en *Apariencia*, o con el botón ☾/☀ de Inicio. Por ahora no se guarda al cerrar la app.
- **Piezas nuevas en `components/ui/`:** `tarjeta`, `chip`, `icono` (SF Symbols / Material), `boton-icono`, `barra-progreso` y `selector-tema`.
- **`components/rutinas/insignia-dia.tsx`:** el círculo con el día que se ve en las tarjetas de rutina.
- **Inicio:** encabezado con ☰ y ☾, tarjeta del rango, rutina de hoy y chips por grupo muscular.
- **Insignia de rango** (`components/progreso/insignia-rango.tsx`): la letra dentro de un rombo con anillo exterior.
  - Cada rango tiene nombre y color en `INSIGNIA_RANGO` (`constants/rangos.ts`): E Novato, D Aprendiz, C Constante, B Disciplinado, A Élite y S Leyenda (con dorado).
  - `MarcasNivel` muestra el escalón actual de los 6.
  - `tarjeta-rango.tsx` reúne insignia, XP y barra de progreso, con insignias pequeñas del rango actual y del siguiente a cada lado de la barra.
- **Secciones:** chips arriba para cambiar de grupo sin volver a Inicio.
- **Entrenamiento:** tarjeta de avance, ejercicios con número en círculo, serie actual en grande y temporizador grande.

## Parte 6: XP al completar rutinas, con animación ✅

- **`context/progreso.tsx`:** guarda la XP ganada como una lista de movimientos (`MovimientoXP`) y la comparte con la app mediante `useProgreso()`. Un mismo logro solo se premia una vez. Vive en memoria: al recargar, la XP vuelve a 0.
- **`constants/xp.ts`:** `XP_POR_RUTINA = 100` (valor provisional).
- **`hooks/use-numero-animado.ts`:** hace que un número cuente hasta su nuevo valor en ~1,2 s, frenando al final, y devuelve la ganancia para mostrar "+100 XP". Se puede pausar y retrasar. Respeta la opción "reducir movimiento" del teléfono.
- **Inicio** pausa la animación mientras está oculto detrás de otra pantalla (`useIsFocused`), así que la animación empieza al volver a Inicio.
- **`tarjeta-rango.tsx`:** calcula la barra, el rango y la XP que falta a partir del número animado, así que la barra crece al ritmo del contador y la insignia cambia justo al cruzar un umbral.
- **Pantalla de entrenamiento:** al completar el último ejercicio suma la XP y muestra "+100 XP".

## Parte 7: próxima rutina y bloqueo por día ✅

- **`context/progreso.tsx`** ahora también guarda las rutinas completadas con su fecha (`RutinaCompletada` en `types/progreso.ts`). `completarRutina()` marca la rutina y suma su XP; `rutinaCompletadaEl()` dice si ya se hizo ese día.
- **`utils/rutina.ts`:** `fechaLocal()` (fecha sin hora), `proximaRutina()` (siguiente día con ejercicios: salta el domingo de descanso y el viernes sin ejercicios) y `puedeIniciarse()` (una rutina con día fijo solo se empieza ese día).
- **Inicio:** al completar la rutina de hoy, esta sigue visible y su botón se cambia por el mensaje **"Rutina completada"**. Debajo aparece una tarjeta más pequeña, **`components/rutinas/tarjeta-proxima-rutina.tsx`**, con el día y la próxima rutina en gris y el botón bloqueado ("Disponible mañana").
- **Pantalla de entrenamiento:** si se intenta abrir una rutina de otro día (por ejemplo escribiendo `/sesion/jueves` en la web un miércoles), muestra "Todavía no" en lugar de los ejercicios.
- `insignia-dia.tsx` (variante `apagado`, en gris) y `boton.tsx` (`onPress` opcional, para botones bloqueados).

## Parte 8: grupos musculares en el menú lateral ✅

- **`menu-lateral.tsx`:** nueva sección "Rutinas por grupo muscular", entre Inicio y Apariencia. Cada fila muestra el grupo y cuántas rutinas tiene; al tocarla se cierra el menú y se abre la sección.
- **Inicio** ya no muestra los chips de grupos musculares, para dejarla más limpia.

## Parte 9: catálogo de ejercicios y crear rutina ✅

```
datos-externos/traducciones-es.json     ← qué ejercicios entran, su nombre en español y su equipo
scripts/generar-catalogo.mjs            ← npm run ejercicios:generar
src/
  types/ejercicio.ts                    ← forma de un ejercicio del catálogo (nivel, equipo, grupo...)
  constants/ejercicios.ts               ← textos de niveles, equipos y categorías
  data/catalogo-ejercicios.ts           ← GENERADO: 109 ejercicios de peso corporal en español
  utils/ejercicios.ts                   ← buscar y filtrar (sin tildes, también en inglés)
  context/rutinas-usuario.tsx           ← rutinas propias ("Mi rutina"), en memoria; buscarRutina() une PDF + propias
  components/ui/campo-texto.tsx         ← campo de texto con los colores del tema
  components/ui/contador.tsx            ← − número + (series, repeticiones)
  components/ejercicios/fila-ejercicio.tsx      ← foto, nombre, nivel y equipo; con casilla al elegir
  components/ejercicios/catalogo-ejercicios.tsx ← buscador + filtros + lista (se reutiliza)
  app/(principal)/ejercicios/index.tsx  ← /ejercicios: Explorar ejercicios
  app/(principal)/rutinas/index.tsx     ← /rutinas: Mi rutina, las guardadas (comenzar, eliminar)
  app/(principal)/rutinas/nueva.tsx     ← /rutinas/nueva: Crear rutina
```

- El catálogo se **genera** con un script para no copiar a mano 109 ejercicios. El archivo generado sí va a git (la app y Vercel lo necesitan); el `exercises.json` descargado no.
- Las rutinas propias no tienen día fijo: se pueden empezar cualquier día y no cambian la "Rutina de hoy".
- La pantalla de entrenamiento ahora busca la rutina con `buscarRutina()`, así sirve para las del PDF y las propias.
- Pendiente: las instrucciones de cada ejercicio (en inglés en la fuente) aún no se muestran.

## Parte 10: menú lateral reorganizado ✅

- **`menu-lateral.tsx`:** Inicio, **Crear rutina**, **Mi rutina** (las guardadas) y **Explorar ejercicios**. Se quitaron las filas de grupos musculares: el catálogo ya filtra por grupo.
- **`rutinas/nueva.tsx`:** al guardar lleva a "Mi rutina" con `router.dismissTo('/rutinas')`.
- Se borraron la pantalla `grupo/[id].tsx`, `components/rutinas/tarjeta-rutina.tsx` y la función `rutinasDelGrupo`, que solo servían para esa sección.

## Parte 11: las rutinas propias se guardan ✅

- **Paquete nuevo:** `@react-native-async-storage/async-storage` (instalado con `npx expo install`). Viene incluido en Expo Go; en la web guarda en el `localStorage` del navegador.
- **`services/almacenamiento-rutinas.ts`:** lee y guarda la lista de rutinas con la clave `rankup:rutinas-propias:v1`. Si los datos guardados están dañados, los ignora en vez de romper la app.
- **`context/rutinas-usuario.tsx`:** al abrir la app lee las guardadas (`cargando` es true mientras tanto) y guarda la lista cada vez que cambia.
- **Mi rutina** y **la pantalla de entrenamiento** esperan a que termine la carga, para no mostrar "no encontrada" ni empezar una sesión vacía.
- La XP y las rutinas completadas **todavía no se guardan**.

## Parte 12: cuentas, base de datos y XP guardada ✅

Cómo conectar Supabase: [docs/supabase.md](supabase.md).

```
supabase/esquema.sql                 ← tablas y reglas de seguridad (RLS); se pega en el SQL Editor
.env.example                         ← variables de Supabase; copiar como .env.local
src/
  services/supabase.ts               ← conexión; null si faltan las variables (la app sigue sin cuentas)
  services/almacen.ts                ← forma común de un almacén + comprobación de datos leídos
  services/almacen-local.ts          ← dispositivo (AsyncStorage), con cola de escrituras
  services/almacen-nube.ts           ← Supabase; pasarDatosANube() al iniciar sesión
  context/cuenta.tsx                 ← sesión, crear cuenta, iniciar/cerrar sesión, almacén en uso
  utils/cuenta.ts                    ← validación del formulario y errores en español
  app/(principal)/cuenta.tsx         ← /cuenta: Mi cuenta
```

- **Paquete nuevo:** `@supabase/supabase-js`, con la configuración del ejemplo oficial de Supabase para Expo.
- **`context/progreso.tsx`** y **`context/rutinas-usuario.tsx`** ya no guardan nada por su cuenta: usan el almacén que les da `useCuenta()` y recargan al iniciar o cerrar sesión.
- **La XP y las rutinas completadas ahora se guardan** (antes se perdían al recargar). Inicio vuelve a crear la tarjeta de rango al terminar de leerlas, para no animar desde 0.
- `services/almacenamiento-rutinas.ts` se reemplazó por `almacen-local.ts` (misma clave: las rutinas ya guardadas se conservan).
- Pendiente: la XP se calcula en el teléfono; una app modificada podría sumarse XP. Para evitarlo, el premio debería darlo la base de datos (una función en Supabase).

## Parte 13: ajustes en la cuenta y pantalla Rangos ✅

**Ajustes guardados**
- **`types/ajustes.ts`:** los ajustes del usuario. Por ahora solo `tema` (claro u oscuro).
- **Almacén:** `cargarAjustes()` y `guardarAjustes()` en el local y en la nube. En Supabase, tabla `ajustes_usuario` (una fila por usuario; añadida al final de `supabase/esquema.sql`: hay que volver a ejecutarlo).
- **`context/preferencia-tema.tsx`:** lee el modo guardado y lo guarda al cambiarlo. Con cuenta se guarda en la nube y se copia en el dispositivo, para que la app abra ya con tu modo. Ahora `ProveedorTema` va dentro de `ProveedorCuenta`.
- Al iniciar sesión, los ajustes de la cuenta mandan; los del dispositivo solo se suben si la cuenta aún no tiene.

**Pantalla Rangos**
```
src/
  app/(principal)/rangos.tsx                   ← /rangos: los 6 rangos con su estado
  components/progreso/tarjeta-detalle-rango.tsx ← tarjeta de un rango (alcanzado, actual o bloqueado)
```
- Se abre al tocar la insignia de la tarjeta de rango en Inicio ("Ver rangos").
- `insignia-rango.tsx` tiene la variante `bloqueado` (gris y con candado).
- `constants/rangos.ts`: cada rango tiene un `lema`, y `RANGOS_ESPECIALES` marca A y S.
- `utils/rangos.ts`: `estadoRango()` y `xpMaximaDe()`.
- **Élite (A):** fondo morado suave, borde grueso y brillo violeta. **Leyenda (S):** tarjeta oscura con borde y brillo dorados, igual en modo claro y oscuro.
- **Colores por rango** (`INSIGNIA_RANGO` en `constants/rangos.ts`): E pizarra, D turquesa, C azul, B violeta (el morado de la app), A fucsia, S dorado. Cada uno tiene un color de texto para modo claro y otro para oscuro; `colorRango(rango, esquema)` devuelve el que toca. Se usan en la insignia, las marcas de nivel, la barra y los textos de XP de Inicio y en las tarjetas de Rangos. Con ese cambio, la tarjeta Élite pasó a fucsia. `BarraProgreso` acepta un `color` opcional.
- **El color de un rango solo se ve al alcanzarlo.** Bloqueados, todos son grises con candado (también la insignia del siguiente rango junto a la barra de Inicio). Élite y Leyenda bloqueados se distinguen solo por un borde punteado y su etiqueta en gris.

## Parte 14: diseño más vistoso de los rangos ✅

- **Paquete nuevo:** `expo-linear-gradient` (degradados; incluido en Expo Go y compatible con web).
- **`constants/rangos.ts`:** cada rango tiene tres tonos (`brillo`, `relleno`, `profundo`) para los degradados.
- **`insignia-rango.tsx`:** la insignia se dibuja por capas: brillo alrededor, anillo, rombo con degradado y reflejo de luz. Más adornos cuanto más alto el rango: anillo extra desde C y destellos en A y S. Bloqueada sigue plana y gris. Con `sobreOscuro` usa los tonos claros (para fondos oscuros fijos).
- **`cabecera-rangos.tsx`** (nuevo): cabecera de la pantalla Rangos con tu rango en grande sobre un degradado de su color, tu XP y la barra hacia el siguiente.
- **`rangos.tsx`:** debajo de la cabecera, "El camino": los rangos unidos por una línea con un punto por rango (✓ alcanzado, ◉ actual, 🔒 bloqueado). La barra de avance ya no se repite dentro de la tarjeta del rango actual.
- **`tarjeta-rango.tsx` (Inicio):** fondo con un degradado suave y borde del color de tu rango.

## Próximas partes (aún no existen)

Cuando se construyan, se añadirán aquí:

- Guardar las sesiones y la XP para que no se pierdan al recargar.
- Progreso y perfil.
- Guardado de datos.

## Convenciones

- Archivos en `kebab-case` (`tarjeta-rango.tsx`) y componentes en `PascalCase` (`TarjetaRango`).
- Nombres del dominio en español: `Rango`, `obtenerRango`.
- Importar con el alias `@/`: `import { Boton } from '@/components/ui/boton'`.
- Colores siempre desde `useTheme()`, nunca escritos a mano en cada componente.
- Instalar paquetes con `npx expo install <paquete>`, no con `npm install`: elige la versión compatible con el SDK.

## Parte 15: nueva estética de Inicio ✅

Inicio sigue una referencia visual nueva. La fuente y la barra de XP no cambiaron.

- **Encabezado:** logo con dos barras inclinadas y la **racha** (⚡ "N días"), calculada en `utils/racha.ts`. Cuenta días seguidos con alguna rutina completada; hoy sin completar y los días sin rutina (domingo, días vacíos del plan) no la cortan.
- **Tarjeta de rango:** franja de color arriba a la izquierda y la insignia entre dos pesas, como una mancuerna.
- **Rutina de hoy** (`vista-previa-rutina.tsx`): "Rutina de hoy · N ejercicios", título, etiquetas de los grupos musculares, insignia del día a la derecha y lista de ejercicios unidos por una línea de puntos, con el objetivo corto en una pastilla ("3×12–15", `describirObjetivoCorto`).
- **Insignia del día** (`insignia-dia.tsx`): ahora es un cuadro redondeado con el día abreviado dentro ("Mié 9", `NOMBRE_DIA_CORTO`).
- **Botón** (`ui/boton.tsx`): opción `inclinado` (fondo en paralelogramo), usada en "Comenzar rutina".
