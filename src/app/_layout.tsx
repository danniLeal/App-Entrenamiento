/**
 * Layout raíz: envuelve TODA la app.
 * - Carga la fuente Poppins (todos sus pesos bajo el nombre FUENTE) y mantiene
 *   la pantalla de carga hasta que esté lista, para no mostrar un instante la
 *   app con otra letra.
 * - ProveedorCuenta: sesión del usuario y dónde se guardan los datos
 *   (dispositivo sin cuenta, nube con cuenta).
 * - ProveedorTema: modo de color (por ahora siempre oscuro).
 * - ProveedorProgreso guarda la XP ganada y las rutinas completadas.
 * - ProveedorRutinasUsuario guarda las rutinas creadas.
 * - Define el MENÚ LATERAL (Drawer). Se abre con el botón ☰ de Inicio o,
 *   en el teléfono, deslizando desde el borde izquierdo.
 *
 * Dentro del menú está el grupo (principal), con su propia pila de
 * pantallas: Inicio, secciones por grupo muscular y modo entrenamiento.
 */
// Cada peso desde su carpeta: así solo se empaquetan estos 6 archivos, no los 18 del paquete.
import { Poppins_400Regular } from '@expo-google-fonts/poppins/400Regular';
import { Poppins_500Medium } from '@expo-google-fonts/poppins/500Medium';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { Poppins_700Bold } from '@expo-google-fonts/poppins/700Bold';
import { Poppins_800ExtraBold } from '@expo-google-fonts/poppins/800ExtraBold';
import { Poppins_900Black } from '@expo-google-fonts/poppins/900Black';
import { DarkTheme, DefaultTheme, ThemeProvider, type Theme } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { MenuLateral } from '@/components/navegacion/menu-lateral';
import { Colors, FUENTE } from '@/constants/theme';
import { ProveedorCuenta } from '@/context/cuenta';
import { ProveedorTema, usePreferenciaTema } from '@/context/preferencia-tema';
import { ProveedorProgreso } from '@/context/progreso';
import { ProveedorRutinasUsuario } from '@/context/rutinas-usuario';
import { usePenalizarFaltas } from '@/hooks/use-penalizar-faltas';

// La pantalla de carga se queda hasta que Poppins esté lista.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Todos los pesos bajo un mismo nombre: cada texto elige el suyo con fontWeight.
  const [fuenteLista, errorFuente] = useFonts([
    {
      fontFamily: FUENTE,
      fontDefinitions: [
        { path: Poppins_400Regular, weight: 400 },
        { path: Poppins_500Medium, weight: 500 },
        { path: Poppins_600SemiBold, weight: 600 },
        { path: Poppins_700Bold, weight: 700 },
        { path: Poppins_800ExtraBold, weight: 800 },
        { path: Poppins_900Black, weight: 900 },
      ],
    },
  ]);
  // Si la fuente falla, la app se muestra igual (con la letra del sistema).
  const listo = fuenteLista || errorFuente !== null;

  useEffect(() => {
    if (errorFuente) console.warn('No se pudo cargar la fuente Poppins', errorFuente);
    if (listo) SplashScreen.hide();
  }, [listo, errorFuente]);

  if (!listo) return null;

  return (
    // Necesario para que el menú lateral responda a los gestos de deslizar.
    <GestureHandlerRootView style={styles.raiz}>
      {/* La cuenta va primero: el tema, el progreso y las rutinas guardan en su almacén. */}
      <ProveedorCuenta>
        <ProveedorTema>
          <ProveedorProgreso>
            <ProveedorRutinasUsuario>
              <RevisorFaltas />
              <NavegacionConTema />
            </ProveedorRutinasUsuario>
          </ProveedorProgreso>
        </ProveedorTema>
      </ProveedorCuenta>
    </GestureHandlerRootView>
  );
}

/**
 * No dibuja nada: solo descuenta la XP de los días fallados. Va aquí para que
 * funcione en cualquier pantalla, dentro de los proveedores que necesita.
 */
function RevisorFaltas() {
  usePenalizarFaltas();
  return null;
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
    // Barras de título y menú, también en Poppins.
    fonts: {
      regular: { fontFamily: FUENTE, fontWeight: '400' },
      medium: { fontFamily: FUENTE, fontWeight: '500' },
      bold: { fontFamily: FUENTE, fontWeight: '600' },
      heavy: { fontFamily: FUENTE, fontWeight: '700' },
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
