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

## Próximas partes (aún no existen)

Cuando se construyan, se añadirán aquí:

- Catálogo de ejercicios.
- Rutinas.
- Guardar las sesiones y la XP para que no se pierdan al recargar.
- Progreso y perfil.
- Guardado de datos.

## Convenciones

- Archivos en `kebab-case` (`tarjeta-rango.tsx`) y componentes en `PascalCase` (`TarjetaRango`).
- Nombres del dominio en español: `Rango`, `obtenerRango`.
- Importar con el alias `@/`: `import { Boton } from '@/components/ui/boton'`.
- Colores siempre desde `useTheme()`, nunca escritos a mano en cada componente.
- Instalar paquetes con `npx expo install <paquete>`, no con `npm install`: elige la versión compatible con el SDK.
