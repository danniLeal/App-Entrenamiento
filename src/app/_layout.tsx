/**
 * Layout raíz: envuelve TODA la app.
 * - ProveedorCuenta: sesión del usuario y dónde se guardan los datos
 *   (dispositivo sin cuenta, nube con cuenta).
 * - ProveedorTema: modo de color elegido, guardado como ajuste de la cuenta.
 * - ProveedorProgreso guarda la XP ganada y las rutinas completadas.
 * - ProveedorRutinasUsuario guarda las rutinas creadas.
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
import { ProveedorCuenta } from '@/context/cuenta';
import { ProveedorTema, usePreferenciaTema } from '@/context/preferencia-tema';
import { ProveedorProgreso } from '@/context/progreso';
import { ProveedorRutinasUsuario } from '@/context/rutinas-usuario';

export default function RootLayout() {
  return (
    // Necesario para que el menú lateral responda a los gestos de deslizar.
    <GestureHandlerRootView style={styles.raiz}>
      {/* La cuenta va primero: el tema, el progreso y las rutinas guardan en su almacén. */}
      <ProveedorCuenta>
        <ProveedorTema>
          <ProveedorProgreso>
            <ProveedorRutinasUsuario>
              <NavegacionConTema />
            </ProveedorRutinasUsuario>
          </ProveedorProgreso>
        </ProveedorTema>
      </ProveedorCuenta>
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
