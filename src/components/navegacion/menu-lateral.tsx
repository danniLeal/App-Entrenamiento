/**
 * Contenido del menú lateral:
 * - Encabezado con el nombre de la app y el botón ✕ para cerrar.
 * - Enlace a Inicio.
 * - Apariencia: modo Claro / Oscuro.
 * - Secciones que aún no existen, marcadas como "Próximamente".
 */
import { router } from 'expo-router';
import { DrawerContentScrollView, type DrawerContentComponentProps } from 'expo-router/drawer';
import { Pressable, StyleSheet, View } from 'react-native';

import { BotonIcono } from '@/components/ui/boton-icono';
import { Icono } from '@/components/ui/icono';
import { SelectorTema } from '@/components/ui/selector-tema';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Secciones todavía no construidas. */
const PROXIMAMENTE = ['Crear rutinas', 'Progreso', 'Perfil', 'Explorar ejercicios'];

export function MenuLateral({ navigation }: DrawerContentComponentProps) {
  const theme = useTheme();

  return (
    <DrawerContentScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.contenido}>
      <View style={styles.encabezado}>
        <ThemedText type="subtitle" style={{ color: theme.accent }}>
          RankUp
        </ThemedText>
        <BotonIcono icono="cerrar" etiqueta="Cerrar menú" onPress={() => navigation.closeDrawer()} />
      </View>

      {/* Enlace a Inicio, resaltado porque es la única sección disponible. */}
      <Pressable
        accessibilityRole="link"
        onPress={() => {
          navigation.closeDrawer();
          router.dismissTo('/');
        }}
        style={({ pressed }) => [
          styles.enlace,
          { backgroundColor: theme.accentSoft },
          pressed && styles.presionado,
        ]}>
        <ThemedText type="smallBold" style={[styles.textoEnlace, { color: theme.accent }]}>
          Inicio
        </ThemedText>
        <Icono nombre="flecha" color={theme.accent} tamano={18} />
      </Pressable>

      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.subtitulo}>
        Apariencia
      </ThemedText>
      <SelectorTema />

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
    justifyContent: 'space-between',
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
