/**
 * Resta XP por los días con rutina que no se completaron (−10 por día).
 *
 * Revisa al abrir la app, al iniciar sesión y al volver a la app otro día.
 * Cada falta se guarda como un movimiento de XP negativo cuya referencia es
 * la fecha fallada ("dia_fallado:2026-12-16"): así un mismo día nunca se
 * descuenta dos veces, aunque se revise muchas.
 *
 * Qué días cuentan como falta se decide en utils/racha.ts (diasFallados).
 */
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { PENALIZACION_DIA_FALLADO } from '@/constants/xp';
import { useProgreso } from '@/context/progreso';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import { diasFallados } from '@/utils/racha';
import { fechaLocal } from '@/utils/rutina';

export function usePenalizarFaltas() {
  const { cargando, movimientos, rutinasCompletadas, registrarXP } = useProgreso();
  const { cargando: cargandoRutinas, lecturaFallida, plan } = useRutinasUsuario();

  // Día actual; se actualiza al volver a la app (puede seguir abierta de un día para otro).
  const [hoy, setHoy] = useState(() => fechaLocal(new Date()));
  useEffect(() => {
    const suscripcion = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') setHoy(fechaLocal(new Date()));
    });
    return () => suscripcion.remove();
  }, []);

  useEffect(() => {
    // Sin el plan real (aún cargando, o falló la lectura) no se castiga a nadie.
    if (cargando || cargandoRutinas || lecturaFallida) return;
    const faltas = diasFallados(
      rutinasCompletadas.map((r) => r.fecha),
      movimientos.filter((m) => m.motivo === 'dia_fallado').map((m) => m.referenciaId),
      plan,
      new Date(`${hoy}T12:00:00`),
    );
    for (const fecha of faltas) {
      registrarXP({
        cantidad: -PENALIZACION_DIA_FALLADO,
        motivo: 'dia_fallado',
        referenciaId: fecha,
      });
    }
  }, [cargando, cargandoRutinas, lecturaFallida, movimientos, rutinasCompletadas, plan, hoy, registrarXP]);
}
