# Estructura del proyecto Peak Ranking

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
├── public/               Página base de la web, manifest.json y sus íconos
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
    │       ├── temporizador-descanso.tsx Cuenta atrás del descanso
    │       └── temporizador-ejercicio.tsx Cuenta atrás de un ejercicio por tiempo (botón Iniciar)
    ├── constants/
    │   ├── theme.ts          Colores, fuentes y espaciados
    │   ├── rangos.ts         Umbrales de XP de cada rango (provisionales)
    │   ├── grupos.ts         Secciones: Brazo, Espalda, Pecho, Pierna, Abdomen, Cardio y core
    │   ├── dias.ts           Orden y nombre visible de los días de la semana
    │   └── entrenamiento.ts  DESCANSO_SEG = 150 (descanso entre series: 2 min 30 s)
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
  `pendiente → (Comenzar) → serie 1 → (Descanso) → 2 min 30 s → serie 2 → … → (Terminar ejercicio) → completado`.
- Las reglas están en `utils/sesion.ts`, separadas de la pantalla. Por ejemplo: un solo ejercicio a la vez, y no se puede pulsar "Descanso" dos veces.
- El temporizador calcula el tiempo restante a partir de la hora de inicio del descanso, así que sigue siendo exacto aunque el teléfono se bloquee un momento.
- La sesión **no se guarda todavía**: si cierras la pantalla, se pierde, y no suma XP.

## Parte 4: menú lateral ✅

- `app/_layout.tsx` usa el **Drawer** de Expo Router. Se abre con el botón ☰ de Inicio o deslizando desde el borde izquierdo.
- Crear rutinas, Progreso, Perfil y Explorar ejercicios aparecen ahí como "Próximamente", para que Inicio no se llene de botones.

## Parte 5: rediseño visual y modo oscuro ✅

Estilo inspirado en un panel de fitness oscuro, con los colores de Peak Ranking (morado y blanco):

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
  data/catalogo-ejercicios.ts           ← GENERADO: ejercicios (99 desde la Parte 55) en español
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

## Parte 16: azul rey y solo modo oscuro ✅

- **Color de acento:** azul rey en lugar de morado (`constants/theme.ts`). Botones y relleno: `#4169E1` (texto blanco encima, 4,85:1). Textos, íconos y barras: `#7B9BFF`, más claro para leerse bien sobre el fondo oscuro (6,7:1). Los colores de cada rango no cambian.
- **Menú lateral:** "Mi cuenta" va lo primero. Ya no hay enlace "Inicio": el botón ✕ cierra el menú y vuelve siempre a Inicio (también si el menú se abrió deslizando desde otra pantalla).
- **Solo modo oscuro:** `context/preferencia-tema.tsx` devuelve siempre el esquema oscuro. Se quitaron la sección Apariencia del menú (`selector-tema.tsx`, borrado) y el botón ☾/☀ de Inicio. `app.json` usa `"userInterfaceStyle": "dark"`. El tema ya no se lee ni se guarda como ajuste; la columna `tema` de `ajustes_usuario` queda sin uso.

## Parte 17: bonificación por racha y castigo por saltarse un día ✅

> Los valores de la bonificación cambiaron en la Parte 50, que además añade la pérdida de XP.

Las reglas están en `utils/racha.ts` y los valores en `constants/xp.ts`:

- **Bonificación:** la primera rutina completada de cada día suma `XP_POR_RUTINA` (100) más **10 XP por cada día de racha**, hasta **+100** (`BONO_RACHA_POR_DIA`, `BONO_RACHA_MAXIMO`). Repetir rutinas el mismo día no da más bono. Se guarda como un solo movimiento con el total (máximo 200, dentro del límite de 500 de la base de datos).
- **Castigo:** si te saltaste tu **último día con rutina** (los días de descanso no cuentan), la rutina de hoy lleva las **repeticiones ×2** (`MULTIPLICADOR_CASTIGO`). Solo cuenta desde tu primera rutina completada. Las series, los ejercicios por tiempo y los de máximas repeticiones no cambian. Las rutinas propias no tienen castigo.
- **Dónde se ve:** Inicio muestra la recompensa esperada, el aviso de castigo y las repeticiones dobladas; la sesión aplica el castigo y, al terminar, el desglose (+100 por la rutina, +N por la racha). "Rutina completada" muestra la XP que realmente se ganó.
- Colores nuevos del tema: `peligro` y `peligroSuave`, para el aviso de castigo.

## Parte 18: letras de rango estilo videojuego ✅

- **`components/progreso/letra-rango.tsx`** (nuevo): la letra del rango gruesa e inclinada, con relieve 3D, contorno grueso del tono profundo del rango y relleno "cromado" (blanco arriba, tono claro del rango abajo; dorado en S). Se dibuja apilando copias de la letra, sin paquetes extra.
- `insignia-rango.tsx` la usa en todas las insignias alcanzadas. Las bloqueadas mantienen la letra gris sencilla, para no revelar su estilo.
- **Todas las letras de rango** usan `LetraRango`, también las bloqueadas (en grises: crema-gris arriba, gris abajo, contorno casi negro), para no revelar el color del rango.
- La letra se sube `10 % del tamaño + la mitad del relieve` para verse centrada en el rombo.
- **Rombo de gema tallada:** cuatro facetas (mitad izquierda más clara y mitad de abajo más oscura, con corte nítido como la letra), bisel interior fino, reflejo más pequeño en la punta y borde en el tono claro del rango (dorado en S), el mismo de la mitad de abajo de la letra.

## Parte 19: una forma de insignia por rango ✅

- **`utils/formas-rango.ts`** (nuevo): la forma de cada insignia como polígono: E rombo redondeado (la forma original), D hexágono, C escudo, B estrella de 6 puntas cortas, A estrella de 8 puntas, S sol de 12 puntas. Funciones puras, probadas (simetría, punta arriba, caben en el lienzo).
- **`insignia-rango.tsx`** reescrita con **react-native-svg** (paquete nuevo, incluido en Expo Go y compatible con web): lienzo de 100 × 100 escalado a `tamano`. Anillos y halo repiten la forma; gema tallada con degradado, facetas (corte nítido), reflejo, bisel y borde del tono de la letra; destellos en las esquinas en A y S. Bloqueadas: silueta gris con candado.
- **Letra centrada:** `letra-rango.tsx` sube la letra solo media profundidad del relieve, más un ajuste de fuente en web (`AJUSTE_FUENTE`).
- **Marcas de nivel:** las que faltan llevan borde gris claro para distinguirse del fondo.

## Parte 20: fuente Poppins ✅

- **Paquete nuevo:** `@expo-google-fonts/poppins`. El layout raíz carga 6 pesos (400, 500, 600, 700, 800 y 900) bajo un solo nombre, `FUENTE = 'Poppins'` (`constants/theme.ts`), con `useFonts` de expo-font. Se importa cada peso desde su carpeta para no empaquetar los 18 archivos. La pantalla de carga se mantiene hasta que la fuente está lista; si falla, la app se muestra con la letra del sistema.
- **Texto normal en Poppins Regular 400** (`ThemedText`, tipos `default` y `small`). Títulos y negritas mantienen su grosor, ahora en Poppins. También los campos de texto (`campo-texto.tsx`) y las barras de título y el menú (tema de navegación, `fonts`).
- **Excepción:** las letras de los rangos (`letra-rango.tsx`) siguen con la fuente del sistema; usan `Text` de React Native en vez de `ThemedText`.

## Parte 21: Leyenda (S) en rojo ✅

- `INSIGNIA_RANGO.S` pasa de violeta oscuro y dorado a **rojo**: gema `#DC2626` → `#B91C1C` → `#7F1D1D`; acento (anillos, destellos, borde) `#FCA5A5`; texto `#F87171` (oscuro) y `#B91C1C` (claro).
- La letra de S ya no es dorada: blanco arriba y rojo claro abajo, como el resto.
- Tarjeta Leyenda (`tarjeta-detalle-rango.tsx`): fondo `#2A0A0E` con borde, brillo y etiqueta rojos. Cabecera de Rangos: en S el texto va en blanco (el rojo claro sobre rojo no llegaba a 4,5:1).
- **Ajuste:** el rojo pasó a **carmesí**, sin tonos rosados. Gema `#DC143C` → `#A50E2D` → `#5C0817`; acento (anillos, destellos, borde, mitad de abajo de la letra) `#DC143C`; texto `#FF2E44` (el carmesí puro no llega a 4,5:1 como texto). Tarjeta Leyenda: fondo `#1E0509`, etiqueta carmesí con texto blanco.

## Parte 22: acento azul petróleo (prueba) ✅

- `constants/theme.ts`: el acento pasa del azul rey al **azul petróleo `#0B3C49`** en los rellenos (botones, insignia del día, chips; texto blanco encima 12:1). Para textos, íconos y barras se usa un tono claro del mismo color, **`#4FB3CC`** (7,2:1 sobre las tarjetas), porque `#0B3C49` sobre el fondo oscuro sería casi invisible (1,5:1). Fondo suave: `#0B2A33`.
- Para volver al azul rey: `accent '#7B9BFF'`, `accentFill '#4169E1'`, `accentSoft '#172038'`.
- **Ajuste:** el tono claro pasa de `#4FB3CC` a **`#3FA0B8`**, más oscuro; es el límite para que el texto siga a ≥4,5:1 sobre tarjetas, pastillas y etiquetas.
- **Título de la rutina** en la tarjeta "Rutina de hoy" ("Pecho, bíceps y tríceps"): en blanco. Las etiquetas de grupo siguen con su estilo original.

## Parte 23: descanso de 2 min 30 s con alarma ✅

- `constants/entrenamiento.ts`: `DESCANSO_SEG = 150` (antes 60).
- **Paquete nuevo:** `expo-notifications` (instalado con `npx expo install`). Las notificaciones *locales* funcionan en Expo Go; las *push* no, pero no se usan.
- **`services/alarma-descanso.ts`** (nuevo; en la Parte 26 pasa a llamarse `services/alarma.ts`): al empezar un descanso programa una **notificación local con sonido** para la hora exacta en que termina. La dispara el sistema, así que suena **aunque la pantalla esté apagada** o la app en segundo plano. Con la app abierta también se muestra y suena. La primera vez pide permiso para notificar; si se niega, el temporizador sigue funcionando pero sin alarma.
- **`sesion/[rutinaId].tsx`:** programa la alarma al empezar cada descanso y la cancela si el descanso acaba antes (Saltar descanso, ✕) o si se sale de la pantalla.
- El sonido es el de notificación del teléfono. Un sonido propio necesitaría una *development build* (no funciona en Expo Go).
- **Web:** no hay notificaciones programadas, así que no suena. En su lugar **vibra** al terminar el descanso (`navigator.vibrate`), solo con la página abierta y la pantalla encendida. Funciona en Chrome para Android; el iPhone no permite vibrar desde la web.
- **Android:** sin el permiso de "alarmas exactas" (que Expo Go no tiene), el sistema puede retrasar la notificación unos segundos en ahorro de batería.

## Parte 24: tus ejercicios en el catálogo ✅

- **`datos-externos/ejercicios-propios.json`** (nuevo): 24 ejercicios de la rutina del PDF con su **nombre exacto**, sección, nivel, categoría y equipo. Sus id empiezan por `propio-`. `nombreOriginal` lleva un nombre en inglés escrito a mano, para poder buscarlos también así.
- **Fotos:** el campo `fotoDe` indica de qué ejercicio de Free Exercise DB se toma la foto cuando hay uno equivalente (Sentadilla → Bodyweight_Squat...). Si no hay uno claramente igual, va sin foto (`null`).
- **No entran:** Calentamiento, Cardio y Estiramiento (genéricos); Flexiones, Flexiones inclinadas y Plancha (ya existían con ese nombre); Sumo (es Sentadilla sumo) y Elevaciones (es elegir entre otros). El motivo queda en `_noIncluidos` del JSON.
- **`scripts/generar-catalogo.mjs`:** une los propios con los traducidos, comprueba cada campo y **falla si dos ejercicios tienen el mismo id o nombre** (sin contar mayúsculas ni tildes).
- **Equipos nuevos** (`types/ejercicio.ts`, `constants/ejercicios.ts`): Mancuernas, Máquina, Polea y Banda elástica, para las variantes de gimnasio.
- El nivel y el equipo de tus ejercicios son estimaciones: se cambian en el JSON y se ejecuta `npm run ejercicios:generar`.

## Parte 25: el jueves repite la pierna del martes ✅

- `data/rutina-basica.ts`: el PDF solo decía "Estiramiento" el jueves. Ahora el jueves ("Pierna") tiene **exactamente la misma rutina que el martes**: calentamiento, Sentadilla 4×20–25, Tijera + isometría 3×15, Lunges 4×12–15, Sentadilla sumo 3×15–20, cardio y estiramiento.
- Los dos días usan la misma lista, `EJERCICIOS_PIERNA`: si se cambia, cambian ambos.
- Se quitó el aviso "Tu archivo solo indica Estiramiento para este día".

## Parte 26: temporizador en los ejercicios por tiempo ✅

- Los ejercicios con objetivo **por tiempo** (Calentamiento dinámico 5 min, Cardio 10 min, y cualquiera que se añada así) ahora tienen **cuenta atrás**. No arranca sola: al pulsar **Comenzar** aparece la duración completa con el botón **Iniciar**. Mientras corre se puede pulsar "Terminar antes"; al llegar a 0 suena la alarma y aparece **Terminar ejercicio**.
- El descanso entre series no cambia: arranca solo al pulsar "Descanso".
- **`utils/sesion.ts`:** acción nueva `iniciar_temporizador`, que guarda la hora de inicio en `desde` (campo opcional de la fase `serie`). Solo funciona una vez: pulsarla de nuevo no reinicia el tiempo.
- **`components/entrenamiento/temporizador-ejercicio.tsx`** (nuevo): tiene tres momentos (sin iniciar, corriendo y terminado). `ejercicio-sesion.tsx` lo muestra en lugar del bloque "Serie 1 de 1" cuando el ejercicio es por tiempo.
- **`services/alarma-descanso.ts` → `services/alarma.ts`:** `programarAlarma(fin, { titulo, cuerpo })` y `cancelarAlarma(id)` sirven para los dos temporizadores. El canal de Android mantiene su id (`descanso`) y pasa a llamarse "Fin de temporizadores".
- **`sesion/[rutinaId].tsx`:** calcula el tiempo restante del ejercicio igual que el del descanso (a partir de la hora de inicio) y programa la alarma del temporizador que esté corriendo. La cancela con "Saltar descanso", "Terminar antes", la ✕ o al salir de la pantalla.

## Parte 27: vibración con la pantalla encendida ✅

- **`services/alarma.ts`:** cada alarma tiene ahora dos partes: la **notificación** del sistema (sonido, también con la pantalla apagada) y un **temporizador interno que hace vibrar** el teléfono si la app está abierta y a la vista al llegar a 0. Usa `Vibration` de React Native (sin paquetes nuevos). Vibra aunque no se haya dado permiso de notificaciones.
- Si la app estuvo dormida y el temporizador interno llega tarde (más de 3 s), no vibra al volver: ya avisó la notificación.
- `programarAlarma()` ya no es asíncrona: devuelve el identificador al instante, y `cancelarAlarma()` se encarga de esperar a la notificación si aún se estaba programando.
- La vibración de la web (Parte 23) ahora sale de este mismo temporizador.
- `app.json`: permiso `android.permission.VIBRATE`, necesario en Android para una compilación propia (Expo Go ya lo trae).
- **iPhone:** la app solo puede dar una vibración corta (no sigue el patrón de tres pulsos).

## Parte 28: animación de subida de rango ✅

- **`components/progreso/tarjeta-rango.tsx`:** cuando la XP animada cruza el umbral de un rango mayor, la insignia **da un salto** (crece un 30 % y rebota), detrás se abre un **destello** del color del rango nuevo y aparece el aviso **"¡Subiste de rango! · Rango D · Aprendiz"** durante 4 s. Al abrir la app no se anima (solo los cambios). Con "reducir movimiento" solo aparece el aviso. Usa `react-native-reanimated`, que ya estaba instalado.
- **⚠ PRUEBA TEMPORAL** (`constants/xp.ts`): `XP_PRUEBA_RANGO = 500`. La primera rutina completada suma además 500 XP, como un movimiento aparte (`actividad_adicional`, referencia `prueba-animacion-rango`). Al ser una referencia fija, solo se da **una vez** en total. La pantalla de entrenamiento lo muestra como "+500 XP de prueba". Va aparte porque la base de datos admite como mucho 500 XP por movimiento.
- **Prueba terminada (Parte 29):** el código de la XP de prueba se quitó y los 500 XP ya dados se anularon.

## Parte 29: fin de la prueba de XP ✅

- Se quitó `XP_PRUEBA_RANGO`: al completar una rutina se vuelve a ganar lo normal (`XP_POR_RUTINA` + bono de racha).
- **`MOVIMIENTOS_ANULADOS`** (`constants/xp.ts`): ids de movimientos de XP que ya no cuentan. `context/progreso.tsx` los descarta al leer el progreso. La app no puede borrar XP de la base de datos (regla de seguridad), así que los 500 XP de prueba (`actividad_adicional:prueba-animacion-rango`) siguen guardados, pero no suman.
- Para borrarlo de verdad en Supabase (opcional), en el SQL Editor: `delete from public.movimientos_xp where id = 'actividad_adicional:prueba-animacion-rango';`

## Parte 30: celebración de rango a pantalla completa ✅

- **`components/progreso/celebracion-rango.tsx`** (nuevo): al subir de rango se abre una pantalla completa (Modal de React Native, por encima de toda la app) con el estilo de la cabecera de Rangos: degradado del color del rango, círculos decorativos, la insignia en grande (entra con rebote y con un brillo que late detrás) y los textos "¡FELICIDADES!", "Subiste al rango D", el nombre y el lema, que aparecen uno tras otro. Se cierra con **Continuar** o con "atrás" en Android. Con "reducir movimiento" se muestra sin animaciones.
- **`tarjeta-rango.tsx`:** sustituye el aviso pequeño, el salto y el destello de la Parte 28 por esta celebración. Solo detecta el cambio de rango y abre la pantalla.
- **⚠ PRUEBA TEMPORAL otra vez** (`constants/xp.ts`): `XP_PRUEBA_RANGO = 500` con la referencia nueva `prueba-animacion-rango-2` (la primera está anulada y la base de datos no deja repetir una referencia). Ya se quitó (Parte 31).

## Parte 31: fin de la segunda prueba de XP ✅

- Se quitó otra vez `XP_PRUEBA_RANGO`: cada rutina da solo lo normal (`XP_POR_RUTINA` + bono de racha), así que se sube de rango poco a poco.
- `MOVIMIENTOS_ANULADOS` incluye ahora también `actividad_adicional:prueba-animacion-rango-2`: esos 500 XP siguen guardados, pero no suman.
- Para borrarlos de verdad en Supabase (opcional): `delete from public.movimientos_xp where id like 'actividad_adicional:prueba-animacion-rango%';`
- La celebración a pantalla completa sirve para **todos los rangos** (D, C, B, A y S): toma el color, el nombre y el lema de cada uno de `INSIGNIA_RANGO`.

## Parte 32: elegir una rutina propia para Inicio (sustituida por la Parte 33)

- **Mi rutina** (`rutinas/index.tsx`): cada rutina tiene el botón **Usar en Inicio**. La elegida se ve resaltada, con la marca ★ "En Inicio" y el botón **Volver al plan del PDF**.
- **Inicio** muestra la rutina elegida como "Rutina de hoy" **todos los días con rutina del plan** (lunes a sábado), con el día de la semana, sus ejercicios, la XP y "Comenzar rutina", igual que antes. El **domingo sigue siendo de descanso**. Las rutinas propias no tienen castigo.
- **`utils/rutina.ts` → `planSemanal(plan, elegida)`:** el plan del PDF con la rutina elegida en cada día. Inicio, la racha, el bono y la "próxima rutina" usan ese plan sin cambiar sus reglas. `completarRutina()` recibe el plan para calcular la racha.
- **`context/rutinas-usuario.tsx`:** carga los ajustes junto a las rutinas y expone `rutinaInicio`, `elegirRutinaInicio(id | null)` y `plan`. Si se elimina la rutina elegida, Inicio vuelve al plan del PDF.
- **Se guarda** en los ajustes (`rutinaInicioId` en `types/ajustes.ts`): en el dispositivo y, con cuenta, en la columna nueva `rutina_inicio_id` de `ajustes_usuario`. **Hay que volver a ejecutar `supabase/esquema.sql`** en el SQL Editor para crear esa columna.
- Inicio no muestra la sección de la rutina hasta terminar de leer las rutinas guardadas, para no enseñar un momento la del PDF.

## Parte 33: plan semanal propio (una rutina por día) ✅

Sustituye a "Usar en Inicio" de la Parte 32.

- **Crear rutina** (`rutinas/nueva.tsx`): chips **Lun…Dom** para elegir en qué días toca (opcional; puede ir en varios). Si un día ya tenía otra rutina, avisa y pasa a tener esta.
- **Mi rutina** (`rutinas/index.tsx`): arriba, **"Mi semana"** (`components/rutinas/mi-semana.tsx`) con los 7 días y la rutina de cada uno; al tocar un día se elige otra rutina o "Descanso". Cada rutina muestra sus días ("Mar · Jue").
- **Inicio**: muestra la rutina del día según tu plan. **Los días sin rutina son de descanso** (no rompen la racha). Si no hay ningún día asignado, Inicio usa el plan del PDF como siempre. Las rutinas propias no tienen castigo.
- **`utils/rutina.ts` → `planSemanal(pdf, propias, asignaciones)`**: arma el plan con tus rutinas en sus días (o el del PDF si no hay ninguno). Inicio, la racha, el bono y la "próxima rutina" lo usan sin cambiar sus reglas.
- **`context/rutinas-usuario.tsx`**: `asignaciones`, `asignarDia(dia, id | null)`, `diasDe(id)`, `plan` y `planPropio`. `crearRutina()` acepta `dias`. Al eliminar una rutina, sus días quedan de descanso.
- **Se guarda** en los ajustes (`planSemanal` en `types/ajustes.ts`): en el dispositivo y, con cuenta, en la columna `plan_semanal` (jsonb) de `ajustes_usuario`; la columna `rutina_inicio_id` de la Parte 32 se borra. **Hay que volver a ejecutar `supabase/esquema.sql`.**

## Parte 34: Trote y ejercicios de cardio por minutos ✅

- **Catálogo:** nuevo ejercicio propio **Trote** (`propio-trote` en `datos-externos/ejercicios-propios.json`): Cardio y core, sin equipo, principiante, con la foto de "Trail Running/Walking". El catálogo pasa a 134 ejercicios.
- **Crear rutina** (`rutinas/nueva.tsx`): los ejercicios de **cardio** se configuran en **minutos** (contador "Minutos", 20 por defecto, de 1 a 120) en vez de series y repeticiones, y se guardan con objetivo `tiempo`. En la sesión tienen el temporizador con botón "Iniciar" (Parte 26).
- **Mi rutina:** los títulos de las rutinas van en blanco.

## Parte 35: tus rutinas solo se empiezan su día ✅

- Una rutina propia **con días asignados** ("Mi semana") solo se puede empezar esos días, igual que las del PDF con su día fijo. Las rutinas propias **sin días** se pueden hacer cualquier día.
- **`utils/rutina.ts`:** `diasPermitidos(rutina, diasAsignados)`, `puedeEmpezarseEl(dias, fecha)` y `diasHastaPermitido(dias, fecha)`.
- **Mi rutina:** si hoy no le toca, en lugar de "Comenzar rutina" sale un botón gris bloqueado: "Disponible mañana" o "Disponible el lunes".
- **Pantalla de entrenamiento:** si se entra a una rutina que hoy no toca (por ejemplo, escribiendo la dirección en la web), muestra "Todavía no" con sus días ("Esta rutina es del martes y el jueves").
- **Inicio** ya funcionaba así desde la Parte 7: al completar la rutina del día muestra "Rutina completada" y debajo la "Próxima rutina" en gris y bloqueada; al llegar el día siguiente, solo se ve la rutina nueva.

## Parte 36: el progreso ya no se borra ✅

- Se quitó `REINICIAR_PROGRESO_AL_ABRIR` de `src/services/almacen-local.ts`. Era una prueba temporal: cada vez que se abría o recargaba la app, borraba la XP y las rutinas completadas del dispositivo. Además, como se ejecutaba también al iniciar sesión, borraba el progreso del teléfono **antes** de pasarlo a la cuenta.
- Con sesión iniciada, todo se guarda en Supabase: XP (`movimientos_xp`), rutinas completadas, rutinas propias y plan semanal (`ajustes_usuario.plan_semanal`). El rango se calcula a partir de la XP, así que no se guarda aparte. Al recargar, la sesión se recupera del dispositivo y los datos se leen de la nube.
- El plan semanal necesita la columna `plan_semanal`: si falta, hay que volver a ejecutar `supabase/esquema.sql` (no borra datos).

## Parte 37: ver u ocultar la contraseña ✅

- `src/components/ui/campo-contrasena.tsx` (nuevo): campo de contraseña con un botón de ojo a la derecha para mostrarla u ocultarla. Empieza oculta.
- `CampoTexto` acepta ahora un `accesorio` a la derecha; `Icono` suma `ojo` y `ojoTachado`.
- En Mi cuenta lo usan los dos campos de contraseña al crear cuenta (y el de iniciar sesión).

## Parte 38: recordar el correo ✅

- `src/services/correo-recordado.ts` (nuevo): guarda en el dispositivo **solo el correo** si se marca "Recordar mi correo en este dispositivo" (se guarda al entrar o crear la cuenta; desmarcarla y entrar lo borra).
- Al abrir Mi cuenta con un correo recordado, se rellena y el formulario empieza en "Iniciar sesión".
- La contraseña **no** la guarda la app: los campos llevan `autoComplete`/`textContentType` (`username`, `password`, `newPassword`) para que el gestor de contraseñas del teléfono o del navegador ofrezca guardarla cifrada y rellenarla.

## Parte 39: nuevo diseño del inicio de sesión ✅

- `Mi cuenta` (sin sesión) es ahora una tarjeta inspirada en un login clásico, con la estética de Peak Ranking: título "Inicia sesión" / "Crea tu cuenta", campos con ícono (persona, correo, candado), ojo para la contraseña, casilla "Recordarme", botón principal y, bajo un separador, un botón secundario para cambiar entre entrar y crear cuenta (sustituye a los chips).
- `CampoTexto` pinta el borde con el color de acento mientras se escribe en él.
- `Icono` suma `correo` y `persona`.
- No se añadió "Olvidé mi contraseña": necesita el flujo de recuperación de Supabase (correo con enlace y pantalla para la contraseña nueva).

## Parte 40: castigo también en tu plan semanal ✅

- El castigo (repeticiones ×2 si te saltaste tu último día con rutina) se aplica ahora también a las rutinas de **tu plan semanal** ("Mi semana"), no solo al plan del PDF. Esto sustituye a la frase "Las rutinas propias no tienen castigo" de las Partes 18, 32 y 33.
- Inicio (`src/app/(principal)/index.tsx`) ya no excluye el plan propio, y la sesión (`sesion/[rutinaId].tsx`) castiga la rutina que toca hoy en el plan en uso (`rutinaDelDia(plan, hoy)`), calculando el día saltado con ese mismo plan.
- Los días de **Descanso** de tu plan no cuentan como saltados. Una rutina propia sin días asignados no lleva castigo (no es la "rutina de hoy").

## Parte 41: Inicio tras entrar, editar la cuenta y pantalla Progreso ✅

- **Al iniciar sesión o crear la cuenta** (sin confirmación de correo pendiente), `cuenta.tsx` lleva directamente a Inicio con `router.dismissTo('/')`.
- **Editar la cuenta** (`src/components/cuenta/editar-cuenta.tsx`, nuevo): en Mi cuenta, con sesión, tres tarjetas (nombre de usuario, correo, contraseña), cada una con "Cambiar" y un pequeño formulario. El correo y la contraseña piden la **contraseña actual**: el contexto la comprueba volviendo a iniciar sesión con ella antes de cambiar nada.
- `src/context/cuenta.tsx`: `cambiarNombre`, `cambiarCorreo` y `cambiarContrasena` (con `supabase.auth.updateUser`). Si Supabase pide confirmar el correo nuevo, se avisa de que llegó un enlace (`pendiente`).
- **Progreso** (`src/app/(principal)/progreso.tsx`, nueva ruta, ya no está en "Próximamente"): cabecera del rango actual con XP y barra, días entrenados (días distintos con alguna rutina completada), racha, XP total, el siguiente rango (insignia bloqueada, XP mínima y XP que falta) y un botón a Rangos.

## Parte 42: menú sin "Próximamente" ✅

- Se quitó "Perfil" del menú lateral. Era lo último de la sección "Próximamente", así que esa sección desaparece entera (`menu-lateral.tsx`).

## Parte 43: sin cuenta, el progreso es de prueba ✅

- **Sin cuenta**, al abrir o recargar la app se borran la XP y las rutinas completadas del dispositivo (`progresoReiniciado` en `almacen-local.ts`): sirve para probar. "Mi rutina", el plan semanal y los ajustes se conservan.
- **Con cuenta** no se borra nada: todo vive en Supabase.
- `pasarDatosANube` ya **no pasa la XP ni las rutinas completadas** a la cuenta al iniciar sesión (solo las rutinas creadas y los ajustes), para que las pruebas sin cuenta no ensucien el progreso real.
- Para empezar de 0 en una cuenta, el progreso se borra desde el SQL Editor de Supabase (la app no puede borrar XP, a propósito):
  `delete from public.movimientos_xp where usuario_id = (select id from auth.users where email = 'CORREO');`
  `delete from public.rutinas_completadas where usuario_id = (select id from auth.users where email = 'CORREO');`

## Parte 44: sin cuenta, todo es de prueba ✅

- Sustituye a la Parte 43. **Sin cuenta**, al abrir o recargar la app se borra **todo** lo guardado en el dispositivo: XP, rutinas completadas, rutinas creadas y plan semanal. Solo se conserva el modo de color (`reiniciarAlAbrir` y `vaciarAlmacenLocal` en `almacen-local.ts`).
- **Al iniciar sesión**, nada de lo hecho sin cuenta pasa a la cuenta: `pasarDatosANube` solo sube el modo de color si la cuenta no tiene uno, y después se borran siempre las pruebas del dispositivo (aunque falle la subida).
- **Con cuenta**, todo se guarda en Supabase: no se borra al recargar ni al cerrar sesión, y vuelve al iniciar sesión otra vez.

## Parte 45: avisos al guardar rutinas ✅

- `rutinas-usuario.tsx` expone `errorGuardado` y `descartarError`: si leer o guardar rutinas o el plan semanal falla (en la cuenta o en el dispositivo), además de la consola se avisa en pantalla.
- **Mi rutina** muestra ese aviso con un botón "Entendido" y, sin sesión iniciada, una tarjeta que recuerda que las rutinas creadas sin sesión son de prueba y se borran al recargar.
- Con sesión, las rutinas ya se guardaban en `rutinas_propias` y el plan en `ajustes_usuario.plan_semanal` (esta columna necesita volver a ejecutar `supabase/esquema.sql`).

## Parte 46: descanso de 3 min entre ejercicios ✅

- `constants/entrenamiento.ts`: `DESCANSO_EJERCICIO_SEG = 180` (3 min).
- **`utils/sesion.ts`:** al terminar la **última serie** de un ejercicio, si quedan ejercicios pendientes, empieza el descanso entre ejercicios (`descansoEjercicio: { tras, desde }`). Mientras dura, "Comenzar" está bloqueado en los demás ejercicios. Acción nueva `terminar_descanso_ejercicio`. `siguientePendiente()` dice qué ejercicio toca después. Tras el último ejercicio no hay descanso.
- **`temporizador-descanso.tsx`:** ahora recibe `siguiente` ("serie 2 de 4" o el nombre del ejercicio) y `tituloComenzar`, así sirve para los dos descansos.
- **`sesion/[rutinaId].tsx`:** muestra el temporizador **debajo del ejercicio terminado**, con la misma alarma que el descanso entre series. Antes de los 3 min: "Saltar descanso". Al terminar, "Comenzar <siguiente ejercicio>" lo empieza directamente.
- También se aplica tras los ejercicios por tiempo (por ejemplo, después del calentamiento).

## Parte 47: tercera prueba de XP para la subida de rango ⚠ TEMPORAL

- **⚠ PRUEBA TEMPORAL** (`constants/xp.ts`): `XP_PRUEBA_RANGO = 500` con la referencia nueva `REFERENCIA_PRUEBA_RANGO = 'prueba-animacion-rango-3'` (las dos anteriores están anuladas y la base de datos no deja repetirlas).
- `context/progreso.tsx`: la primera rutina completada suma además esos 500 XP como un movimiento aparte (`actividad_adicional`). `Premio` tiene un campo nuevo, `prueba` (0 si ya se dio). Con cuenta se da una sola vez en total; sin cuenta, una vez cada vez que se abre la app (todo se borra al recargar).
- La pantalla de entrenamiento lo muestra como "+500 XP de prueba" y lo suma al total.
- **Para terminar la prueba:** quitar `XP_PRUEBA_RANGO`, `REFERENCIA_PRUEBA_RANGO`, el campo `prueba` y su uso, y añadir `'actividad_adicional:prueba-animacion-rango-3'` a `MOVIMIENTOS_ANULADOS`.

## Parte 48: fin de la tercera prueba de XP ✅

- Se quitaron `XP_PRUEBA_RANGO`, `REFERENCIA_PRUEBA_RANGO` y el campo `prueba` de `Premio`: cada rutina vuelve a dar solo lo normal (`XP_POR_RUTINA` = 100 + bono de racha).
- `MOVIMIENTOS_ANULADOS` incluye ahora `actividad_adicional:prueba-animacion-rango-3`: esos 500 XP siguen guardados en la cuenta, pero no suman.
- Para borrarlos de verdad en Supabase (opcional): `delete from public.movimientos_xp where id like 'actividad_adicional:prueba-animacion-rango%';`

## Parte 49: cambiar el nombre de una rutina propia ✅

- **Mi rutina** (`rutinas/index.tsx`): cada rutina tiene un **lápiz** junto al nombre. Al pulsarlo, el nombre se cambia por un formulario (**`components/rutinas/editar-nombre-rutina.tsx`**, nuevo) con el nombre actual, "Cancelar" y "Guardar". "Guardar" solo se activa si el nombre no está vacío y es distinto. Máximo 40 caracteres, como al crearla. Se edita una rutina a la vez.
- `context/rutinas-usuario.tsx`: `renombrarRutina(id, titulo)`. Si falla al guardar, se avisa en pantalla como los demás errores.
- `services/almacen.ts`: método nuevo `renombrarRutina`, en el dispositivo (`almacen-local.ts`) y en la cuenta (`almacen-nube.ts`, con `update`). Antes no se podía usar `guardarRutina`, porque ignora una rutina que ya existe.
- `components/ui/icono.tsx`: icono nuevo `lapiz`.
- **`supabase/esquema.sql`:** regla nueva "rutinas: cambiar las mias" y `grant update (titulo)`: cada usuario solo puede cambiar el **nombre** de **sus** rutinas, no los ejercicios ni el dueño. ⚠ **Hay que volver a ejecutar el archivo** en el SQL Editor de Supabase; si no, renombrar con sesión iniciada da "No se pudo cambiar el nombre de la rutina".
- El nuevo nombre aparece en todas partes (Mi semana, Inicio, la sesión), porque se buscan por su id.

## Parte 50: bono fijo por racha y −10 XP por día fallado ✅

- **Bono por racha fijo** (`constants/xp.ts`): **+5 XP** (`BONO_RACHA`), sin importar cuántos días lleves. Desde el rango B, Disciplinado, en adelante (también A y S) es de **+2 XP** (`BONO_RACHA_REDUCIDO`). Cuenta el rango que tienes antes de completar la rutina. Sigue siendo solo para la primera rutina del día.
- **Día fallado:** cada día con rutina sin completar resta **10 XP** (`PENALIZACION_DIA_FALLADO`). Se suma al castigo de repeticiones ×2, que no cambia. Los días de descanso no cuentan, ni los anteriores a tu primera rutina o al 15/12/2026 (`PENALIZACION_DESDE`).
- **`utils/racha.ts` → `diasFallados()`** decide qué días son falta; solo mira después de tu último día entrenado o ya descontado.
- **`hooks/use-penalizar-faltas.ts`** (nuevo): registra las faltas al abrir la app, al iniciar sesión o al volver a ella otro día. Cada una es un movimiento `dia_fallado` con la fecha como referencia, así que no se descuenta dos veces. Se usa en `app/_layout.tsx` (`RevisorFaltas`). Si no se pudo leer tu plan (`lecturaFallida` en `rutinas-usuario.tsx`), no descuenta nada.
- **`utils/rangos.ts` → `sumarXP()`**: la XP total nunca baja de 0. Sí se puede bajar de rango.
- **Dónde se ve:** la tarjeta de rango muestra "−10 XP" en rojo mientras baja la XP, y el aviso de castigo de Inicio indica la XP perdida.
- **Sin cuenta** no hay pérdida al reabrir la app, porque todo se borra (Parte 44).
- ⚠ **Hay que volver a ejecutar `supabase/esquema.sql`** en el SQL Editor: la base de datos solo aceptaba XP positiva. Hasta entonces, las faltas no se guardan en la cuenta.

## Parte 51: más XP para Élite y Leyenda ✅

- `constants/rangos.ts`: **A (Élite)** empieza en **9.000 XP** (antes 4.500) y **S (Leyenda)** en **12.000 XP** (antes 7.000). Los demás rangos no cambian; Disciplinado (B) ahora va de 2.500 a 8.999.
- Todas las pantallas leen estos valores de ahí, así que no hubo que cambiar nada más.

## Parte 52: rangos altos más difíciles ✅

- `constants/rangos.ts` (sustituye los valores de la Parte 51): **B (Disciplinado)** empieza en **9.000 XP** (antes 2.500), **A (Élite)** en **16.000** y **S (Leyenda)** en **25.000**. C (Constante) ahora va de 1.200 a 8.999.
- El bono de racha reducido (+2) empieza en Disciplinado, así que ahora se aplica desde 9.000 XP.

## Parte 53: tarjeta "Arma tu rutina" en Inicio ✅

- **`components/rutinas/tarjeta-arma-tu-rutina.tsx`** (nuevo): invita a crear la primera rutina; su botón abre `/rutinas/nueva`.
- **Inicio** la muestra entre el rango y la rutina de hoy solo si no hay ninguna rutina propia. No sale mientras se cargan las rutinas ni si falló su lectura, y desaparece al crear la primera.

## Parte 54: se quita la rutina de ejemplo del PDF ✅

- Era solo una muestra mientras se construía la app. Se borró `data/rutina-basica.ts` (sigue en el historial de git); las partes anteriores que hablan del "plan del PDF" ya no aplican.
- **`planSemanal(propias, asignaciones)`** (`utils/rutina.ts`) usa solo tus rutinas. Sin días asignados, el plan está vacío: no hay castigo ni se resta XP. `planPropio` pasa a llamarse `hayPlan`.
- **Inicio**, en lugar de la rutina de hoy, muestra: "Arma tu rutina" si no hay ninguna creada; "Organiza tu semana" (abre Mi rutina) si hay rutinas sin días; o un aviso si no se pudieron leer.
- Los ejercicios del PDF siguen en el catálogo, para armar rutinas con ellos.

## Parte 55: 35 ejercicios retirados del catálogo ✅

- Se quitaron 33 de `datos-externos/traducciones-es.json` (sus id quedan anotados en `_excluidos`) y 2 de `datos-externos/ejercicios-propios.json` (Pull ups abiertas y Ranitas para glúteos).
- `src/data/catalogo-ejercicios.ts` se regeneró con `npm run ejercicios:generar`: pasa de 134 a 99 ejercicios.
- Para recuperar uno, se vuelve a escribir en `ejercicios` (y se quita de `_excluidos`), se añade su descripción (Parte 56) y se regenera.

## Parte 56: ficha de cada ejercicio ✅

- **`components/ejercicios/detalle-ejercicio.tsx`** (nuevo): ventana con la foto en grande, el nivel, el equipo y una descripción muy corta. Se cierra con la X, tocando fuera o con el botón atrás. Si no hay foto, o no se puede cargar, lo dice.
- **Explorar ejercicios:** tocar cualquier parte de la fila abre la ficha.
- **Crear rutina:** tocar la **foto** abre la ficha; tocar el resto de la fila sigue eligiendo el ejercicio. `fila-ejercicio.tsx` recibe ahora `onVer` y `onElegir`.
- **`datos-externos/descripciones-es.json`** (nuevo): las 99 descripciones, por id. `npm run ejercicios:generar` las copia al catálogo (campo `descripcion`) y falla si falta o sobra alguna.

## Parte 57: descansos elegidos al crear la rutina ✅

- **Crear rutina** (`rutinas/nueva.tsx`): cada ejercicio lleva sus descansos junto a Series y Repeticiones: **entre series** (si tiene más de una) y **al terminar** (menos el último). Se eligen con desplegables de minutos y segundos (**`components/rutinas/campo-descanso.tsx`**, nuevo). Empiezan en "--" y son obligatorios; 00:00 = sin descanso.
- "Descansos del ejercicio 1 en todos", debajo de la lista, los copia a los demás.
- Se guardan en cada ejercicio (`descansoSeriesSeg` y `descansoDespuesSeg` en `types/rutina.ts`), dentro de la columna `ejercicios`: **no hay que cambiar Supabase**. El último guarda el "al terminar" del anterior, por si en la sesión se hace antes que otros.
- **Sesión:** usa esos tiempos en los temporizadores y la alarma. Con 0 pasa directamente a lo siguiente (`utils/sesion.ts`).
- **Mi rutina** muestra los descansos de cada rutina. El resumen de arriba de la sesión no: el texto se salía de la tarjeta en el teléfono.
- Las rutinas creadas antes no los tienen: siguen con 2:30 y 3 min (`constants/entrenamiento.ts`, leídos con `descansosDe()`).
- Los descansos van separados de Series y Repeticiones por una línea: a la derecha en pantallas anchas (desde 768) y debajo en el teléfono.
- **Nombres en pantalla:** la pausa tras cada serie (`descansoSeriesSeg`) se muestra como "Descanso entre repeticiones", y la de al terminar el ejercicio (`descansoDespuesSeg`), como "Descanso entre series". En el código no cambian.

## Parte 58: avance semanal de repeticiones y editar rutinas

⚠ **Hay que volver a ejecutar `supabase/esquema.sql`** en el SQL Editor. Añade la columna `rutinas_completadas.ejercicios`, la rellena en los entrenamientos anteriores y da permiso para cambiar `grupos` y `ejercicios`. Hasta entonces la app funciona, pero con sesión iniciada editar da error y no hay avance de repeticiones.

- **Editar rutina** (`rutinas/editar/[rutinaId].tsx`, nuevo): botón en cada rutina de Mi rutina. Permite cambiar series, repeticiones, descansos, días, nombre y ejercicios.
- **`components/rutinas/formulario-rutina.tsx`** (nuevo): el formulario que antes estaba en `rutinas/nueva.tsx`; lo usan Crear y Editar.
- `actualizarRutina` en `context/rutinas-usuario.tsx` y en los dos almacenes. Si no se puede guardar, la rutina vuelve a como estaba y se avisa.
- **Cada entrenamiento guarda qué ejercicios se hicieron** (`RutinaCompletada.ejercicios`), sin el ×2 del castigo.
- **`utils/avances.ts`** (nuevo): por semana (lunes a domingo) y ejercicio, el mejor entrenamiento (series × repeticiones) frente a la última semana en que se hizo. El cardio no cuenta.
- **`components/progreso/avance-semanal.tsx`** (nuevo), en Progreso: tabla de esta semana y "Registro de avances" con las subidas de todas las semanas.

## Parte 59: lo de hoy y el registro al terminar la semana ✅

- **Progreso → "Hoy":** cada rutina completada hoy, con las series, las repeticiones y el total de cada ejercicio.
- **"Registro semanal"** (sustituye las dos tablas de la Parte 58): una tarjeta por cada semana **terminada** (de lunes a domingo). Si alguna repetición subió queda como **Progreso**; si no, como **Monitoreo**. La semana en curso no aparece hasta que acaba.
- No hace falta que la app esté abierta al acabar la semana: el registro se calcula con los entrenamientos guardados.

## Parte 60: confirmar el correo con un código

⚠ **Hay que configurarlo en Supabase** (pasos en `docs/supabase.md`, sección 4). Hasta entonces las cuentas se crean sin pedir código.

- **`components/cuenta/verificar-correo.tsx`** (nuevo): pide las 6 cifras, con "Reenviar código" (uno por minuto) y "Volver". Sale al crear la cuenta y al entrar con una cuenta sin confirmar.
- **`context/cuenta.tsx`**: `verificarCodigo` (abre la sesión si es correcto) y `reenviarCodigo`. `crearCuenta` avisa si el correo ya tiene cuenta.
- **`supabase/correo-confirmacion.html`** (nuevo): el correo en español, para pegarlo en el panel de Supabase.

## Parte 61: logo de la app

El logo se ve por fuera de la app (pestaña, pantalla de inicio y pantalla de carga), no en sus pantallas.

- **`assets/images/`**: íconos de la app instalada (Android y iPhone) y pantalla de carga. `logo-original.jpg` es la imagen de partida.
- **`public/`** (nuevo): `index.html` (página base de la web), los íconos de la pestaña y `manifest.json`, con el nombre y el logo al añadir la web a la pantalla de inicio.
- En la app instalada, un cambio de ícono solo se ve al generar e instalar otra versión.

## Parte 62: la app se llama Peak Ranking

- Antes se llamaba RankUp. El nombre nuevo está en Inicio, `app.json`, `public/` (web), el correo de confirmación y la documentación.
- El título de Inicio pasa de 30 a 17 de tamaño: es más largo y se cortaba en el teléfono.
- **Conservan el nombre antiguo a propósito:** las claves `rankup:...` de los datos guardados en el dispositivo (cambiarlas haría que la app no encontrara los datos), el `slug` y el `scheme` de `app.json`, `package.json` y la carpeta del proyecto.
- El correo se cambia también en el panel de Supabase (`docs/supabase.md`, sección 4).

## Parte 63: historial del mes

- **Pantalla Historial** (`app/(principal)/historial.tsx`, nueva ruta `/historial`): solo los días del mes.
- **Pantalla Comparación semanal** (`app/(principal)/comparacion.tsx`, nueva ruta `/comparacion`): las tablas de Progreso / Monitoreo, aparte del historial.
- Las dos se abren desde su tarjeta en Progreso (`components/progreso/tarjeta-enlace.tsx`, nuevo), para no alargarlo.
- **Días del mes** (`components/progreso/historial-mes.tsx`, nuevo): todos los días entrenados del mes en curso. Al tocar un día se ven sus series y repeticiones. El día 1 empieza vacío.
- **Tablas por semana** (antes "Registro semanal"; `avance-semanal.tsx` pasa a ser `registro-semanal.tsx`): solo las semanas terminadas del mes. La columna "Cambio" separa series y repeticiones. Una semana entre dos meses pertenece al mes de su domingo.
- **No se borra nada de la base de datos:** al cambiar de mes los entrenamientos anteriores dejan de mostrarse, pero siguen guardados. De ellos salen la racha, los días entrenados, los días fallados y la comparación de la primera semana del mes.
- **`utils/historial.ts`** (nuevo): elige los días y las semanas del mes. **`hoy.tsx`** y **`tabla-ejercicios.tsx`** (nuevos) salen del antiguo `avance-semanal.tsx`.
- **`data/demo-progreso.ts`** ⚠ TEMPORAL: sin cuenta y solo al desarrollar, 15 días entrenados con progreso.
