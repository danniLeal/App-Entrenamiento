/**
 * Contenido del menú lateral:
 * - Encabezado con el botón ✕ a la derecha, que cierra el menú y
 *   vuelve a Inicio (por eso no hay un enlace "Inicio").
 * - Mi cuenta, lo primero (muestra el nombre si hay sesión iniciada; si no,
 *   "Crear cuenta").
 * - Enlaces a Crear rutina, Mi rutina (las guardadas) y Explorar ejercicios.
 * - Secciones que aún no existen, marcadas como "Próximamente".
 */
import { router } from 'expo-router';
import { DrawerContentScrollView, type DrawerContentComponentProps } from 'expo-router/drawer';
import { Pressable, StyleSheet, View } from 'react-native';

import { BotonIcono } from '@/components/ui/boton-icono';
import { Icono } from '@/components/ui/icono';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useCuenta } from '@/context/cuenta';
import { useTheme } from '@/hooks/use-theme';

/** Secciones todavía no construidas. */
const PROXIMAMENTE = ['Progreso', 'Perfil'];

type Seccion = {
  titulo: string;
  detalle: string;
  ruta: '/cuenta' | '/rutinas/nueva' | '/rutinas' | '/ejercicios';
};

/** Va la primera del menú. */
const CUENTA: Seccion = { titulo: 'Mi cuenta', detalle: 'Crear cuenta', ruta: '/cuenta' };

/** Secciones con pantalla propia, debajo de Mi cuenta. */
const SECCIONES: Seccion[] = [
  { titulo: 'Crear rutina', detalle: 'Nueva', ruta: '/rutinas/nueva' },
  { titulo: 'Mi rutina', detalle: 'Guardadas', ruta: '/rutinas' },
  { titulo: 'Explorar ejercicios', detalle: 'Catálogo', ruta: '/ejercicios' },
];

export function MenuLateral({ navigation }: DrawerContentComponentProps) {
  const theme = useTheme();
  const { usuario } = useCuenta();

  /** Fila del menú que abre una sección. */
  const enlaceSeccion = (seccion: Seccion) => (
    <Pressable
      key={seccion.ruta}
      accessibilityRole="link"
      onPress={() => {
        navigation.closeDrawer();
        router.push(seccion.ruta);
      }}
      style={({ pressed }) => [
        styles.enlace,
        styles.enlaceGrupo,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        pressed && styles.presionado,
      ]}>
      <ThemedText type="smallBold" style={styles.textoEnlace}>
        {seccion.titulo}
      </ThemedText>
      <View style={styles.derecha}>
        <ThemedText type="small" themeColor="textSecondary">
          {seccion.ruta === '/cuenta' && usuario ? usuario.nombre : seccion.detalle}
        </ThemedText>
        <Icono nombre="flecha" color={theme.textSecondary} tamano={18} />
      </View>
    </Pressable>
  );

  return (
    <DrawerContentScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.contenido}>
      <View style={styles.encabezado}>
        <BotonIcono
          icono="cerrar"
          etiqueta="Cerrar menú y volver al inicio"
          onPress={() => {
            navigation.closeDrawer();
            // El menú también se abre deslizando desde otras pantallas: volver siempre a Inicio.
            router.dismissTo('/');
          }}
        />
      </View>

      {/* Mi cuenta, lo primero: con sesión muestra tu nombre. */}
      {enlaceSeccion(CUENTA)}

      {SECCIONES.map(enlaceSeccion)}

      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.subtitulo}>
        Próximamente
      </ThemedText>
      {PROXIMAMENTE.map((seccion) => (
        <View
          key={seccion}
          style={styles.fila}
          accessibilityState={{ disabled: true }}
          accessibilityLabel={`${seccion}, próximamente`}>
          <ThemedText themeColor="textSecondary">{seccion}</ThemedText>
        </View>
      ))}
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.two,
  },
  encabezado: {
    flexDirection: 'row',
    // Solo queda la ✕: a la derecha.
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: Spacing.three,
  },
  enlace: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.boton,
  },
  enlaceGrupo: {
    paddingVertical: Spacing.two + Spacing.one,
    borderWidth: 1,
  },
  derecha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  textoEnlace: {
    fontSize: 16,
  },
  subtitulo: {
    paddingTop: Spacing.four,
  },
  fila: {
    paddingVertical: Spacing.two,
    opacity: 0.7,
  },
  presionado: {
    opacity: 0.7,
  },
});
