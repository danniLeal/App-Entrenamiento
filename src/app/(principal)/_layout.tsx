/**
 * Pila (Stack) de las pantallas principales. Al abrir una sección o la
 * rutina, la nueva pantalla se apila encima y la flecha "atrás" vuelve.
 */
import { Stack } from 'expo-router';

import { useTheme } from '@/hooks/use-theme';

export default function PrincipalLayout() {
  const theme = useTheme();

  return (
    <Stack
      screenOptions={{
        // Barra de título plana, del mismo color que el fondo, como en el diseño.
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.background },
      }}>
      {/* Inicio dibuja su propio título y el botón del menú. */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* Sección por grupo muscular. El título final lo pone la propia pantalla. */}
      <Stack.Screen name="grupo/[id]" options={{ title: 'Rutina' }} />
      {/* Modo entrenamiento. El título final lo pone la propia pantalla. */}
      <Stack.Screen name="sesion/[rutinaId]" options={{ title: 'Entrenando' }} />
    </Stack>
  );
}
