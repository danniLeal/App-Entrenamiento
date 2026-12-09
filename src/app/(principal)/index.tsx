/**
 * INICIO (ruta "/"): primera pantalla de la app.
 *
 * De arriba abajo:
 * 1. Encabezado: botón ☰ (menú lateral), título y botón de modo claro/oscuro.
 * 2. Tarjeta del rango: insignia, nombre, XP y progreso al siguiente rango.
 * 3. Rutina de hoy (vista previa) con el botón "Comenzar rutina".
 * 4. Secciones por grupo muscular, como chips.
 *
 * La XP es 0 fija porque todavía no guardamos entrenamientos.
 */
import { router, useNavigation } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { TarjetaRango } from '@/components/progreso/tarjeta-rango';
import { InsigniaDia } from '@/components/rutinas/insignia-dia';
import { VistaPreviaRutina } from '@/components/rutinas/vista-previa-rutina';
import { Boton } from '@/components/ui/boton';
import { BotonIcono } from '@/components/ui/boton-icono';
import { Chip } from '@/components/ui/chip';
import { Pantalla } from '@/components/ui/pantalla';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { NOMBRE_DIA } from '@/constants/dias';
import { GRUPOS } from '@/constants/grupos';
import { Spacing } from '@/constants/theme';
import { usePreferenciaTema } from '@/context/preferencia-tema';
import { useProgreso } from '@/context/progreso';
import { RUTINAS } from '@/data/rutina-basica';
import { diaDeLaSemana, rutinaDelDia, rutinasDelGrupo } from '@/utils/rutina';

export default function InicioScreen() {
  const navigation = useNavigation();
  const { esquema, cambiarPreferencia } = usePreferenciaTema();
  const { xp } = useProgreso();

  const fecha = new Date();
  const hoy = diaDeLaSemana(fecha);
  const rutinaHoy = rutinaDelDia(RUTINAS, hoy);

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
        <ThemedText style={styles.tituloApp}>RankUp</ThemedText>
        <BotonIcono
          icono={esquema === 'dark' ? 'sol' : 'luna'}
          etiqueta={esquema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          onPress={() => cambiarPreferencia(esquema === 'dark' ? 'claro' : 'oscuro')}
        />
      </View>

      {/* 2. Rango: insignia, XP y progreso */}
      <TarjetaRango xp={xp} />

      {/* 3. Rutina de hoy */}
      {rutinaHoy ? (
        <VistaPreviaRutina rutina={rutinaHoy} fecha={fecha}>
          <Boton
            titulo="Comenzar rutina"
            icono="play"
            deshabilitado={rutinaHoy.ejercicios.length === 0}
            onPress={() =>
              router.push({ pathname: '/sesion/[rutinaId]', params: { rutinaId: rutinaHoy.id } })
            }
          />
        </VistaPreviaRutina>
      ) : (
        <Tarjeta style={styles.descanso}>
          <InsigniaDia etiqueta={NOMBRE_DIA[hoy]} valor={String(fecha.getDate())} variante="relleno" />
          <View style={styles.textoDescanso}>
            <ThemedText style={styles.tituloSeccion}>Día de descanso</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              La recuperación también es parte del entrenamiento.
            </ThemedText>
          </View>
        </Tarjeta>
      )}

      {/* 4. Secciones por grupo muscular */}
      <Tarjeta>
        <ThemedText style={styles.tituloSeccion}>Rutinas por grupo muscular</ThemedText>
        <View style={styles.chips}>
          {GRUPOS.map((grupo) => (
            <Chip
              key={grupo.id}
              texto={`${grupo.nombre} · ${rutinasDelGrupo(RUTINAS, grupo.id).length}`}
              onPress={() => router.push({ pathname: '/grupo/[id]', params: { id: grupo.id } })}
            />
          ))}
        </View>
      </Tarjeta>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  tituloApp: {
    flex: 1,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: 800,
  },
  descanso: {
    flexDirection: 'row',
    alignItems: 'center',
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
});
