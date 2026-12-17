/**
 * INICIO (ruta "/"): primera pantalla de la app.
 *
 * De arriba abajo:
 * 1. Encabezado: botón ☰ (menú lateral), logo y racha de días entrenados (⚡).
 * 2. Tarjeta del rango: insignia, nombre, XP y progreso al siguiente rango.
 * 3. Rutina de hoy (vista previa) con el botón "Comenzar rutina" y la XP que
 *    dará (con la bonificación por racha). Si te saltaste tu último día de
 *    entrenamiento, se ve con el castigo aplicado (repeticiones ×2) y un aviso.
 *    Cuando ya se completó, sigue visible con el mensaje "Rutina completada"
 *    y debajo aparece una tarjeta pequeña con la PRÓXIMA rutina, bloqueada
 *    hasta que llegue su día.
 *    Sale la rutina que asignaste a ese día en "Mi rutina", o descanso.
 *    - Sin ninguna rutina creada: solo la tarjeta "Arma tu rutina".
 *    - Con rutinas pero sin días asignados: "Organiza tu semana".
 *    Mientras se leen las rutinas guardadas, esta sección no se muestra.
 * Las rutinas por grupo muscular están en el menú lateral (☰).

 */
import { router, useIsFocused, useNavigation } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { TarjetaRango } from '@/components/progreso/tarjeta-rango';
import { InsigniaDia } from '@/components/rutinas/insignia-dia';
import { TarjetaArmaTuRutina } from '@/components/rutinas/tarjeta-arma-tu-rutina';
import { TarjetaProximaRutina } from '@/components/rutinas/tarjeta-proxima-rutina';
import { VistaPreviaRutina } from '@/components/rutinas/vista-previa-rutina';
import { Boton } from '@/components/ui/boton';
import { BotonIcono } from '@/components/ui/boton-icono';
import { Icono } from '@/components/ui/icono';
import { Pantalla } from '@/components/ui/pantalla';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { NOMBRE_DIA_CORTO } from '@/constants/dias';
import { Radius, Spacing } from '@/constants/theme';
import { MULTIPLICADOR_CASTIGO, XP_POR_RUTINA } from '@/constants/xp';
import { useProgreso } from '@/context/progreso';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import { useTheme } from '@/hooks/use-theme';
import { aplicarCastigo, bonoRacha, calcularRacha, hayCastigo } from '@/utils/racha';
import { diaDeLaSemana, fechaLocal, proximaRutina, rutinaDelDia } from '@/utils/rutina';

export default function InicioScreen() {
  const navigation = useNavigation();
  const theme = useTheme();
  const { xp, cargando, rutinaCompletadaEl, rutinasCompletadas, xpGanadaEl, movimientos } =
    useProgreso();
  // Inicio sigue cargado detrás de otras pantallas; solo animamos la XP cuando se ve.
  const enPantalla = useIsFocused();
  // Tu plan semanal (ver "Mi rutina"); vacío si no asignaste días.
  const { plan, hayPlan, rutinas, lecturaFallida, cargando: cargandoRutinas } = useRutinasUsuario();
  // Si falló la lectura no sabemos si tiene rutinas: mejor no invitar a crear la primera.
  const sinRutinas = !lecturaFallida && rutinas.length === 0;

  const fecha = new Date();
  const hoy = diaDeLaSemana(fecha);
  const rutinaPlan = rutinaDelDia(plan, hoy);
  const hoyCompletada = rutinaPlan !== undefined && rutinaCompletadaEl(rutinaPlan.id, fecha);
  // Solo hace falta buscar la próxima cuando la de hoy ya está hecha.
  const proxima = hoyCompletada ? proximaRutina(plan, fecha) : undefined;
  const fechasCompletadas = rutinasCompletadas.map((r) => r.fecha);
  const racha = calcularRacha(fechasCompletadas, plan, fecha);

  // Castigo: mientras la rutina de hoy está
  // pendiente (y ya se leyó el progreso).
  const castigo =
    !cargando &&
    rutinaPlan !== undefined &&
    !hoyCompletada &&
    hayCastigo(fechasCompletadas, plan, fecha);
  const rutinaHoy = rutinaPlan && castigo ? aplicarCastigo(rutinaPlan) : rutinaPlan;

  // XP descontada por los días fallados desde tu último entrenamiento.
  const ultimoEntreno = [...fechasCompletadas].sort().at(-1) ?? '';
  const xpPerdida = movimientos
    .filter((m) => m.motivo === 'dia_fallado' && m.referenciaId > ultimoEntreno)
    .reduce((total, m) => total - m.cantidad, 0);

  // XP que dará completarla: la base más el bono de la racha que tendrías al terminar
  // (sin bono si hoy ya completaste otra rutina).
  const yaEntrenoHoy = fechasCompletadas.includes(fechaLocal(fecha));
  const bonoHoy = yaEntrenoHoy
    ? 0
    : bonoRacha(calcularRacha([...fechasCompletadas, fechaLocal(fecha)], plan, fecha), xp);
  const xpGanadaHoy = rutinaPlan ? xpGanadaEl(rutinaPlan.id, fecha) : null;

  return (
    <Pantalla sinEncabezado>
      {/* 1. Encabezado */}
      <View style={styles.cabecera}>
        <BotonIcono
          icono="menu"
          etiqueta="Abrir menú"
          // Pide al menú lateral (Drawer) que se abra.
          onPress={() => navigation.dispatch({ type: 'OPEN_DRAWER' })}
        />
        {/* Logo: dos barras inclinadas y el nombre */}
        <View style={styles.logo} accessibilityRole="header">
          <View style={styles.marca}>
            <View style={[styles.barraMarca, { backgroundColor: theme.accent }]} />
            <View style={[styles.barraMarca, { backgroundColor: theme.accent }]} />
          </View>
          <ThemedText style={styles.tituloApp} numberOfLines={1}>
            Peak Ranking
          </ThemedText>
        </View>
        {/* Racha: días seguidos entrenando (ver utils/racha.ts) */}
        <View
          accessible
          accessibilityLabel={`Racha de ${racha} ${racha === 1 ? 'día' : 'días'} seguidos`}
          style={[styles.racha, { borderColor: theme.accent, backgroundColor: theme.accentSoft }]}>
          <Icono nombre="rayo" color={theme.accent} tamano={16} />
          <ThemedText type="smallBold" style={{ color: theme.text }}>
            {racha} {racha === 1 ? 'día' : 'días'}
          </ThemedText>
        </View>
      </View>

      {/* 2. Rango: insignia, XP y progreso */}
      {/* La "key" vuelve a crear la tarjeta al terminar de leer la XP guardada:
          así aparece directamente con su valor, sin animar desde 0 ni mostrar "+XP". */}
      <TarjetaRango
        key={cargando ? 'cargando' : 'lista'}
        xp={xp}
        pausado={!enPantalla}
      />

      {/* 3. Rutina de hoy. Si ya se completó, en lugar del botón sale el mensaje. */}
      {cargandoRutinas ? null : rutinaHoy ? (
        <VistaPreviaRutina rutina={rutinaHoy} fecha={fecha}>
          {hoyCompletada ? (
            <View style={[styles.completada, { backgroundColor: theme.accentSoft }]}>
              <Icono nombre="check" color={theme.textSecondary} tamano={20} />
              <ThemedText type="smallBold" themeColor="textSecondary">
                Rutina completada · +{xpGanadaHoy ?? XP_POR_RUTINA} XP
              </ThemedText>
            </View>
          ) : (
            <>
              {castigo && (
                <View
                  style={[
                    styles.aviso,
                    { borderColor: theme.peligro, backgroundColor: theme.peligroSuave },
                  ]}>
                  <ThemedText type="smallBold" style={{ color: theme.peligro }}>
                    Castigo: repeticiones ×{MULTIPLICADOR_CASTIGO}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Te saltaste tu último día de entrenamiento.
                    {xpPerdida > 0 ? ` Penalización por días fallados: −${xpPerdida} XP.` : ''}
                  </ThemedText>
                </View>
              )}
              <ThemedText type="small" themeColor="textSecondary" style={styles.recompensa}>
                Recompensa: +{XP_POR_RUTINA} XP
                {bonoHoy > 0 ? ` + ${bonoHoy} XP por tu racha` : ''}
              </ThemedText>
              <Boton
                titulo="Comenzar rutina"
                icono="play"
                inclinado
                deshabilitado={rutinaHoy.ejercicios.length === 0}
                onPress={() =>
                  router.push({ pathname: '/sesion/[rutinaId]', params: { rutinaId: rutinaHoy.id } })
                }
              />
            </>
          )}
        </VistaPreviaRutina>
      ) : sinRutinas ? (
        <TarjetaArmaTuRutina />
      ) : lecturaFallida ? (
        <Tarjeta>
          <ThemedText style={styles.tituloSeccion}>No se pudieron leer tus rutinas</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Revisa tu conexión y vuelve a abrir la app.
          </ThemedText>
        </Tarjeta>
      ) : !hayPlan ? (
        <Tarjeta variante="destacada">
          <View style={styles.textos}>
            <ThemedText style={styles.tituloSeccion}>Organiza tu semana</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Ya tienes rutinas. Elige qué días toca cada una para verlas aquí.
            </ThemedText>
          </View>
          <Boton titulo="Asignar días" icono="reloj" onPress={() => router.push('/rutinas')} />
        </Tarjeta>
      ) : (
        <Tarjeta style={styles.descanso}>
          <View style={styles.textoDescanso}>
            <ThemedText style={styles.tituloSeccion}>Día de descanso</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              La recuperación también es parte del entrenamiento.
            </ThemedText>
          </View>
          <InsigniaDia
            etiqueta={NOMBRE_DIA_CORTO[hoy]}
            valor={String(fecha.getDate())}
            variante="relleno"
          />
        </Tarjeta>
      )}

      {/* 4. Próxima rutina (solo cuando la de hoy ya está hecha) */}
      {proxima && <TarjetaProximaRutina proxima={proxima} />}

    </Pantalla>
  );
}

const styles = StyleSheet.create({
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  logo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    // Más aire entre el botón ☰ y el logo (en total 16 px).
    marginLeft: Spacing.two,
  },
  marca: {
    flexDirection: 'row',
    gap: 4,
  },
  barraMarca: {
    width: 6,
    height: 24,
    borderRadius: 2,
    transform: [{ skewX: '-20deg' }],
  },
  racha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    borderWidth: 1.5,
    borderRadius: Radius.chip,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
  },
  tituloApp: {
    flexShrink: 1,
    // Con 17, "Peak Ranking" cabe entero junto a la racha en móviles de 360 px.
    fontSize: 17,
    lineHeight: 24,
    fontWeight: 800,
  },
  completada: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    justifyContent: 'center',
    minHeight: 54,
    borderRadius: Radius.boton,
    paddingHorizontal: Spacing.three,
  },
  aviso: {
    borderWidth: 1.5,
    borderRadius: Radius.boton,
    padding: Spacing.three,
    gap: 2,
  },
  recompensa: {
    textAlign: 'center',
  },
  descanso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  textos: {
    gap: Spacing.one,
  },
  textoDescanso: {
    flex: 1,
    gap: Spacing.one,
  },
  tituloSeccion: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: 700,
  },
});
