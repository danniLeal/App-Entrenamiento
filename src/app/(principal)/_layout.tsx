/**
 * Pila (Stack) de las pantallas principales. Al abrir una pantalla o la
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
      {/* Modo entrenamiento. El título final lo pone la propia pantalla. */}
      <Stack.Screen name="sesion/[rutinaId]" options={{ title: 'Entrenando' }} />
      {/* Rutinas propias y catálogo de ejercicios. */}
      <Stack.Screen name="rutinas/index" options={{ title: 'Mi rutina' }} />
      <Stack.Screen name="rutinas/nueva" options={{ title: 'Crear rutina' }} />
      <Stack.Screen name="rutinas/editar/[rutinaId]" options={{ title: 'Editar rutina' }} />
      <Stack.Screen name="ejercicios/index" options={{ title: 'Explorar ejercicios' }} />
      <Stack.Screen name="cuenta" options={{ title: 'Mi cuenta' }} />
      <Stack.Screen name="rangos" options={{ title: 'Rangos' }} />
      <Stack.Screen name="progreso" options={{ title: 'Progreso' }} />
      <Stack.Screen name="historial" options={{ title: 'Historial' }} />
      <Stack.Screen name="comparacion" options={{ title: 'Comparación semanal' }} />
    </Stack>
  );
}
