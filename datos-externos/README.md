# datos-externos

Datos descargados de fuentes externas. **La app todavía no los usa**: nada en `src/` los importa.

## free-exercise-db/

- **Origen:** [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db). Licencia Unlicense (dominio público).
- **Cómo obtenerlo:** `npm run ejercicios:descargar`
- **Cómo pasa a la app:** `npm run ejercicios:generar` toma los ejercicios listados en `traducciones-es.json` (nombre en español y equipo) y escribe `src/data/catalogo-ejercicios.ts`.
- **Archivos:**
  - `exercises.json`: los ejercicios, en inglés. No se sube a git porque se puede volver a descargar.
  - `info.json`: fecha de descarga, origen y huella SHA-256, que sirve para saber si los datos cambiaron.

## ejercicios-propios.json

Los ejercicios de tu rutina del PDF, escritos a mano con su nombre exacto. `npm run ejercicios:generar` los añade al catálogo junto a los traducidos. `fotoDe` es el `id` de un ejercicio de Free Exercise DB del que se toma la foto, o `null`.

## descripciones-es.json

Descripción muy corta de cada ejercicio del catálogo (traducido o propio), por `id`. Al añadir o retirar un ejercicio hay que añadir o quitar también la suya: si falta o sobra alguna, `npm run ejercicios:generar` falla y dice cuál.

## Campos de Free Exercise DB

Campos de cada ejercicio: `id`, `name`, `level` (beginner, intermediate o expert), `equipment` (por ejemplo "body only" = solo peso corporal), `category`, `force`, `mechanic`, `primaryMuscles`, `secondaryMuscles`, `instructions` e `images`.
