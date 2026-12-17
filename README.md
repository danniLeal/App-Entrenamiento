# Peak Ranking

App móvil de entrenamiento con progresión de RPG: ejercicios, rutinas, sesiones guiadas, XP y rangos (de E a S).

**Estado actual:** parte 1, el menú de inicio. Las secciones del menú aparecen como «próximamente» y todavía no se guarda ningún dato.

## Requisitos

- Node.js 20 o superior.
- En el teléfono, la app **Expo Go** (Android o iOS), o un navegador para la versión web.

## Arrancar

```powershell
npm install        # solo la primera vez
npm start          # abre el servidor; escanea el QR con Expo Go
npm run web        # o abrir la versión web en el navegador
```

## Comprobar el código

```powershell
npx tsc --noEmit   # revisa los tipos de TypeScript
npm run lint       # revisa errores y estilo
```

## Documentación

- [docs/estructura.md](docs/estructura.md): qué va en cada carpeta y archivo.
