/**
 * Invitación de Inicio para quien todavía no creó ninguna rutina (por
 * ejemplo, con una cuenta nueva). El botón abre "Crear rutina".
 *
 * Inicio decide cuándo mostrarla; desaparece sola al crear la primera rutina.
 */
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Boton } from '@/components/ui/boton';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';

export function TarjetaArmaTuRutina() {
  return (
    <Tarjeta variante="destacada">
      <View style={styles.textos}>
        <ThemedText style={styles.titulo}>Arma tu rutina</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Elige tus ejercicios y los días en que quieres entrenar.
        </ThemedText>
      </View>
      <Boton titulo="Crear rutina" icono="mas" onPress={() => router.push('/rutinas/nueva')} />
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  textos: {
    gap: Spacing.one,
  },
  titulo: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: 700,
  },
});
