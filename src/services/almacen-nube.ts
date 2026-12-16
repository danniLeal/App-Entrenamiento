/**
 * Almacén en la NUBE: guarda los datos en las tablas de Supabase
 * (definidas en supabase/esquema.sql). Se usa con la sesión iniciada.
 *
 * Las tablas usan nombres en snake_case (usuario_id, referencia_id...), como
 * es costumbre en SQL; aquí se convierten a los nombres de la app y viceversa.
 * La base de datos rellena usuario_id sola con el usuario de la sesión, y sus
 * reglas impiden leer o escribir datos de otro usuario.
 */
import type { SupabaseClient } from '@supabase/supabase-js';

import type { MovimientoXP, RutinaCompletada } from '@/types/progreso';

import {
  esCompletadaValida,
  esMovimientoValido,
  esRutinaValida,
  leerEjercicios,
  limpiarAjustes,
  type Almacen,
} from './almacen';

/** Convierte la respuesta de Supabase en error de JavaScript si falló. */
function comprobar<T>({ data, error }: { data: T; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data;
}

/**
 * ¿Falta la columna "ejercicios" de rutinas_completadas? Pasa si aún no se ha
 * vuelto a ejecutar supabase/esquema.sql (Parte 58). En ese caso se guarda sin
 * ella: solo falta el avance de repeticiones, no la XP ni la racha.
 */
function faltaColumna(error: { code?: string } | null): boolean {
  return error?.code === '42703' || error?.code === 'PGRST204';
}

export function crearAlmacenNube(supabase: SupabaseClient, usuarioId: string): Almacen {
  return {
    id: `nube:${usuarioId}`,
    usuarioId,

    async cargarRutinas() {
      const filas = comprobar(
        await supabase
          .from('rutinas_propias')
          .select('id, titulo, grupos, ejercicios')
          .order('creada_en'),
      );
      return (filas ?? []).map((f) => ({ ...f, dia: null })).filter(esRutinaValida);
    },

    async guardarRutina({ id, titulo, grupos, ejercicios }) {
      comprobar(
        await supabase
          .from('rutinas_propias')
          .upsert({ id, titulo, grupos, ejercicios }, { onConflict: 'usuario_id,id', ignoreDuplicates: true }),
      );
    },

    async actualizarRutina({ id, titulo, grupos, ejercicios }) {
      // select(): si no devuelve la fila, no se cambió ninguna.
      const filas = comprobar(
        await supabase
          .from('rutinas_propias')
          .update({ titulo, grupos, ejercicios })
          .eq('id', id)
          .select('id'),
      );
      if (!filas?.length) throw new Error('La rutina ya no existe en la cuenta.');
    },

    async eliminarRutina(id) {
      comprobar(await supabase.from('rutinas_propias').delete().eq('id', id));
    },

    async renombrarRutina(id, titulo) {
      // Las reglas de la base de datos solo dejan cambiar el nombre de TUS rutinas.
      comprobar(await supabase.from('rutinas_propias').update({ titulo }).eq('id', id));
    },

    async cargarProgreso() {
      const movimientos = comprobar(
        await supabase
          .from('movimientos_xp')
          .select('id, cantidad, motivo, referencia_id, otorgado_en')
          .order('otorgado_en'),
      );
      const completadas = comprobar(
        // "*" y no la lista de columnas: así funciona tenga o no la de ejercicios.
        await supabase.from('rutinas_completadas').select('*').order('completada_en'),
      );
      return {
        movimientos: (movimientos ?? [])
          .map(
            (f): MovimientoXP => ({
              id: f.id,
              usuarioId,
              cantidad: f.cantidad,
              motivo: f.motivo,
              referenciaId: f.referencia_id,
              otorgadoEn: f.otorgado_en,
            }),
          )
          .filter(esMovimientoValido),
        completadas: (completadas ?? [])
          .map(
            (f): RutinaCompletada => ({
              rutinaId: f.rutina_id,
              sesionId: f.sesion_id,
              fecha: f.fecha,
              completadaEn: f.completada_en,
              ejercicios: leerEjercicios(f.ejercicios),
            }),
          )
          .filter(esCompletadaValida),
      };
    },

    // ignoreDuplicates: si ese premio ya está guardado, no se repite (ni da error).
    async guardarMovimiento({ id, cantidad, motivo, referenciaId, otorgadoEn }) {
      comprobar(
        await supabase.from('movimientos_xp').upsert(
          { id, cantidad, motivo, referencia_id: referenciaId, otorgado_en: otorgadoEn },
          { onConflict: 'usuario_id,id', ignoreDuplicates: true },
        ),
      );
    },

    async guardarCompletada({ rutinaId, sesionId, fecha, completadaEn, ejercicios }) {
      const fila = { rutina_id: rutinaId, sesion_id: sesionId, fecha, completada_en: completadaEn };
      const guardar = (datos: object) =>
        supabase
          .from('rutinas_completadas')
          .upsert(datos, { onConflict: 'usuario_id,sesion_id', ignoreDuplicates: true });
      const respuesta = await guardar({ ...fila, ejercicios });
      comprobar(faltaColumna(respuesta.error) ? await guardar(fila) : respuesta);
    },

    // Una sola fila por usuario; maybeSingle() devuelve null si aún no tiene ajustes.
    async cargarAjustes() {
      const fila = comprobar(
        await supabase.from('ajustes_usuario').select('tema, plan_semanal').maybeSingle(),
      );
      return limpiarAjustes({ tema: fila?.tema, planSemanal: fila?.plan_semanal });
    },

    // upsert: crea la fila la primera vez y la actualiza las siguientes.
    async guardarAjustes(ajustes) {
      const { tema = null, planSemanal = null } = limpiarAjustes(ajustes);
      comprobar(
        await supabase.from('ajustes_usuario').upsert(
          { tema, plan_semanal: planSemanal, actualizado_en: new Date().toISOString() },
          { onConflict: 'usuario_id' },
        ),
      );
    },
  };
}

/**
 * Al iniciar sesión, solo pasa a la cuenta el MODO DE COLOR del dispositivo
 * (si la cuenta aún no tiene uno). Lo demás hecho sin cuenta (XP, rutinas
 * completadas, rutinas creadas, plan semanal) es de prueba: no se pasa, y
 * después se borra del dispositivo (vaciarAlmacenLocal).
 */
export async function pasarDatosANube(origen: Almacen, destino: Almacen): Promise<void> {
  // Ajustes: los de la cuenta mandan. Solo se suben los del dispositivo si
  // la cuenta todavía no tiene (por ejemplo, recién creada).
  const [locales, deLaCuenta] = await Promise.all([origen.cargarAjustes(), destino.cargarAjustes()]);
  if (deLaCuenta.tema === undefined && locales.tema !== undefined) {
    await destino.guardarAjustes({ ...deLaCuenta, tema: locales.tema });
  }
}
