/**
 * Layout raíz: envuelve TODA la app.
 * - ProveedorTema guarda el modo de color elegido (claro u oscuro).
 * - ProveedorProgreso guarda la XP ganada (en memoria por ahora).
 * - Define el MENÚ LATERAL (Drawer). Se abre con el botón ☰ de Inicio o,
 *   en el teléfono, deslizando desde el borde izquierdo.
 *
 * Dentro del menú está el grupo (principal), con su propia pila de
 * pantallas: Inicio, secciones por grupo muscular y modo entrenamiento.
 */
import { DarkTheme, DefaultTheme, ThemeProvider, type Theme } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { MenuLateral } from '@/components/navegacion/menu-lateral';
import { Colors } from '@/constants/theme';
import { ProveedorTema, usePreferenciaTema } from '@/context/preferencia-tema';
import { ProveedorProgreso } from '@/context/progreso';

export default function RootLayout() {
  return (
    // Necesario para que el menú lateral responda a los gestos de deslizar.
    <GestureHandlerRootView style={styles.raiz}>
      <ProveedorTema>
        <ProveedorProgreso>
          <NavegacionConTema />
        </ProveedorProgreso>
      </ProveedorTema>
    </GestureHandlerRootView>
  );
}

/**
 * Va separado del layout porque necesita leer el tema, y eso solo se puede
 * hacer DENTRO de <ProveedorTema>.
 */
function NavegacionConTema() {
  const { esquema } = usePreferenciaTema();
  const colores = Colors[esquema];

  // Colores de la navegación (barras de título, menú) a juego con los nuestros.
  const base = esquema === 'dark' ? DarkTheme : DefaultTheme;
  const temaNavegacion: Theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colores.accent,
      background: colores.background,
      card: colores.background,
      text: colores.text,
      border: colores.border,
    },
  };

  return (
    <ThemeProvider value={temaNavegacion}>
      <Drawer
        drawerContent={(props) => <MenuLateral {...props} />}
        screenOptions={{
          headerShown: false,
          drawerStyle: { backgroundColor: colores.background },
        }}>
        <Drawer.Screen name="(principal)" options={{ drawerLabel: 'Inicio' }} />
      </Drawer>
      <StatusBar style={esquema === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  raiz: {
    flex: 1,
  },
});
