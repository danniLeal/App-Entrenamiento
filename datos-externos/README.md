# datos-externos

Datos descargados de fuentes externas. **La app todavía no los usa**: nada en `src/` los importa.

## free-exercise-db/

- **Origen:** [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db). Licencia Unlicense (dominio público).
- **Cómo obtenerlo:** `npm run ejercicios:descargar`
- **Archivos:**
  - `exercises.json`: los ejercicios, en inglés. No se sube a git porque se puede volver a descargar.
  - `info.json`: fecha de descarga, origen y huella SHA-256, que sirve para saber si los datos cambiaron.

Campos de cada ejercicio: `id`, `name`, `level` (beginner, intermediate o expert), `equipment` (por ejemplo "body only" = solo peso corporal), `category`, `force`, `mechanic`, `primaryMuscles`, `secondaryMuscles`, `instructions` e `images`.
