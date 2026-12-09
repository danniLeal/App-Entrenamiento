/**
 * INICIO (ruta "/"): primera pantalla de la app.
 *
 * De arriba abajo:
 * 1. Encabezado: botón ☰ (menú lateral), logo, racha de días entrenados (⚡)
 *    y botón de modo claro/oscuro.
 * 2. Tarjeta del rango: insignia, nombre, XP y progreso al siguiente rango.
 * 3. Rutina de hoy (vista previa) con el botón "Comenzar rutina".
 *    Cuando ya se completó, sigue visible con el mensaje "Rutina completada"
 *    y debajo aparece una tarjeta pequeña con la PRÓXIMA rutina, bloqueada
 *    hasta que llegue su día.
 * Las rutinas por grupo muscular están en el menú lateral (☰).

 */
import { router, useIsFocused, useNavigation } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { TarjetaRango } from '@/components/progreso/tarjeta-rango';
import { InsigniaDia } from '@/components/rutinas/insignia-dia';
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
import { XP_POR_RUTINA } from '@/constants/xp';
import { usePreferenciaTema } from '@/context/preferencia-tema';
import { useProgreso } from '@/context/progreso';
import { RUTINAS } from '@/data/rutina-basica';
import { useTheme } from '@/hooks/use-theme';
import { calcularRacha } from '@/utils/racha';
import { diaDeLaSemana, proximaRutina, rutinaDelDia } from '@/utils/rutina';

export default function InicioScreen() {
  const navigation = useNavigation();
  const { esquema, cambiarPreferencia } = usePreferenciaTema();
  const theme = useTheme();
  const { xp, cargando, rutinaCompletadaEl, rutinasCompletadas } = useProgreso();
  // Inicio sigue cargado detrás de otras pantallas; solo animamos la XP cuando se ve.
  const enPantalla = useIsFocused();

  const fecha = new Date();
  const hoy = diaDeLaSemana(fecha);
  const rutinaHoy = rutinaDelDia(RUTINAS, hoy);
  const hoyCompletada = rutinaHoy !== undefined && rutinaCompletadaEl(rutinaHoy.id, fecha);
  // Solo hace falta buscar la próxima cuando la de hoy ya está hecha.
  const proxima = hoyCompletada ? proximaRutina(RUTINAS, fecha) : undefined;
  const racha = calcularRacha(
    rutinasCompletadas.map((r) => r.fecha),
    RUTINAS,
    fecha,
  );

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
            RankUp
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
        <BotonIcono
          icono={esquema === 'dark' ? 'sol' : 'luna'}
          etiqueta={esquema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          onPress={() => cambiarPreferencia(esquema === 'dark' ? 'claro' : 'oscuro')}
        />
      </View>

      {/* 2. Rango: insignia, XP y progreso */}
      {/* La "key" vuelve a crear la tarjeta al terminar de leer la XP guardada:
          así aparece directamente con su valor, sin animar desde 0 ni mostrar "+XP". */}
      <TarjetaRango key={cargando ? 'cargando' : 'lista'} xp={xp} pausado={!enPantalla} />

      {/* 3. Rutina de hoy. Si ya se completó, en lugar del botón sale el mensaje. */}
      {rutinaHoy ? (
        <VistaPreviaRutina rutina={rutinaHoy} fecha={fecha}>
          {hoyCompletada ? (
            <View style={[styles.completada, { backgroundColor: theme.accentSoft }]}>
              <Icono nombre="check" color={theme.accent} tamano={20} />
              <ThemedText type="smallBold" style={{ color: theme.accent }}>
                Rutina completada · +{XP_POR_RUTINA} XP
              </ThemedText>
            </View>
          ) : (
            <Boton
              titulo="Comenzar rutina"
              icono="play"
              inclinado
              deshabilitado={rutinaHoy.ejercicios.length === 0}
              onPress={() =>
                router.push({ pathname: '/sesion/[rutinaId]', params: { rutinaId: rutinaHoy.id } })
              }
            />
          )}
        </VistaPreviaRutina>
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
    fontSize: 30,
    lineHeight: 36,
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
  descanso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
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
