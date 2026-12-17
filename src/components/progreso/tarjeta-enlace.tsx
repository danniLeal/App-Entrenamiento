/**
 * Tarjeta de la pantalla Progreso que abre otra pantalla al tocarla
 * (Historial, Comparación semanal): título, una línea de detalle y una flecha.
 */
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icono } from '@/components/ui/icono';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { useTheme } from '@/hooks/use-theme';

type TarjetaEnlaceProps = {
  titulo: string;
  detalle: string;
  ruta: Href;
};

export function TarjetaEnlace({ titulo, detalle, ruta }: TarjetaEnlaceProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(ruta)}
      style={({ pressed }) => pressed && styles.pulsada}>
      <Tarjeta style={styles.tarjeta}>
        <View style={styles.textos}>
          <ThemedText type="smallBold">{titulo}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {detalle}
          </ThemedText>
        </View>
        <Icono nombre="flecha" color={theme.accent} />
      </Tarjeta>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pulsada: {
    opacity: 0.6,
  },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textos: {
    flex: 1,
    gap: 2,
  },
});
