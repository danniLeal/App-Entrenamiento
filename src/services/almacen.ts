/**
 * "Almacén": dónde se guardan las rutinas propias, el progreso (XP y
 * rutinas completadas) y los ajustes. Hay dos versiones con la MISMA forma:
 * - almacen-local.ts: en el dispositivo (sin cuenta).
 * - almacen-nube.ts: en Supabase (con la sesión iniciada).
 * Los contextos (progreso, rutinas) no saben cuál están usando.
 *
 * Aquí también están las comprobaciones de los datos leídos: si algo
 * guardado está dañado o es de otro formato, se descarta en vez de romper la app.
 */
import type { Ajustes } from '@/types/ajustes';
import type { MovimientoXP, RutinaCompletada } from '@/types/progreso';
import type { DiaSemana, EjercicioRutina, Rutina } from '@/types/rutina';
import { ORDEN_DIAS } from '@/constants/dias';

export interface DatosProgreso {
  movimientos: MovimientoXP[];
  completadas: RutinaCompletada[];
}

export interface Almacen {
  /** 'local', o 'nube:<id del usuario>'. Cambia al iniciar o cerrar sesión. */
  id: string;
  /** Dueño de los datos: 'local' sin cuenta, o el id de Supabase. */
  usuarioId: string;
  cargarRutinas(): Promise<Rutina[]>;
  guardarRutina(rutina: Rutina): Promise<void>;
  /** Cambia el nombre, los grupos y los ejercicios de una rutina que ya existe. */
  actualizarRutina(rutina: Rutina): Promise<void>;
  eliminarRutina(id: string): Promise<void>;
  /** Cambia el nombre de una rutina propia. */
  renombrarRutina(id: string, titulo: string): Promise<void>;
  cargarProgreso(): Promise<DatosProgreso>;
  guardarMovimiento(movimiento: MovimientoXP): Promise<void>;
  guardarCompletada(completada: RutinaCompletada): Promise<void>;
  cargarAjustes(): Promise<Ajustes>;
  guardarAjustes(ajustes: Ajustes): Promise<void>;
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null;
}

function esEjercicioValido(e: unknown): e is EjercicioRutina {
  return (
    esObjeto(e) &&
    typeof e.nombre === 'string' &&
    esObjeto(e.objetivo) &&
    typeof e.objetivo.tipo === 'string'
  );
}

/** Ejercicios guardados con un entrenamiento; undefined si no hay o están dañados. */
export function leerEjercicios(valor: unknown): EjercicioRutina[] | undefined {
  return Array.isArray(valor) && valor.every(esEjercicioValido) ? valor : undefined;
}

/** ¿Tiene este valor la forma mínima de una rutina propia? */
export function esRutinaValida(valor: unknown): valor is Rutina {
  if (!esObjeto(valor)) return false;
  return (
    typeof valor.id === 'string' &&
    typeof valor.titulo === 'string' &&
    valor.dia === null &&
    Array.isArray(valor.grupos) &&
    Array.isArray(valor.ejercicios) &&
    valor.ejercicios.every(esEjercicioValido)
  );
}

export function esMovimientoValido(valor: unknown): valor is MovimientoXP {
  return (
    esObjeto(valor) &&
    typeof valor.id === 'string' &&
    typeof valor.cantidad === 'number' &&
    Number.isFinite(valor.cantidad) &&
    typeof valor.motivo === 'string' &&
    typeof valor.referenciaId === 'string' &&
    typeof valor.otorgadoEn === 'string'
  );
}

export function esCompletadaValida(valor: unknown): valor is RutinaCompletada {
  return (
    esObjeto(valor) &&
    typeof valor.rutinaId === 'string' &&
    typeof valor.sesionId === 'string' &&
    typeof valor.fecha === 'string' &&
    typeof valor.completadaEn === 'string'
  );
}

/** Se queda solo con los ajustes conocidos y con valores válidos. */
export function limpiarAjustes(valor: unknown): Ajustes {
  if (!esObjeto(valor)) return {};
  const ajustes: Ajustes = {};
  if (valor.tema === 'claro' || valor.tema === 'oscuro') ajustes.tema = valor.tema;
  if (esObjeto(valor.planSemanal)) {
    // Solo días conocidos con un id de texto razonable; lo demás se descarta.
    const plan: Partial<Record<DiaSemana, string>> = {};
    for (const dia of ORDEN_DIAS) {
      const id = valor.planSemanal[dia];
      if (typeof id === 'string' && id.length > 0 && id.length <= 100) plan[dia] = id;
    }
    if (Object.keys(plan).length > 0) ajustes.planSemanal = plan;
  }
  return ajustes;
}

/** Convierte un texto JSON guardado en una lista, quedándose solo con lo válido. */
export function leerLista<T>(texto: string | null, esValido: (v: unknown) => v is T): T[] {
  if (!texto) return [];
  try {
    const datos: unknown = JSON.parse(texto);
    return Array.isArray(datos) ? datos.filter(esValido) : [];
  } catch {
    return [];
  }
}
