/**
 * Campo de contraseña con un botón de ojo a la derecha para mostrarla u
 * ocultarla. Empieza oculta; cada campo recuerda su propio estado.
 */
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { CampoTexto } from './campo-texto';
import { Icono } from './icono';

type CampoContrasenaProps = Omit<React.ComponentProps<typeof CampoTexto>, 'secureTextEntry' | 'accesorio'>;

export function CampoContrasena(props: CampoContrasenaProps) {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);

  return (
    <CampoTexto
      {...props}
      secureTextEntry={!visible}
      accesorio={
        <Pressable
          onPress={() => setVisible((v) => !v)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          style={({ pressed }) => [styles.boton, pressed && styles.pulsado]}>
          <Icono nombre={visible ? 'ojoTachado' : 'ojo'} color={theme.textSecondary} tamano={20} />
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  boton: {
    padding: 4,
  },
  pulsado: {
    opacity: 0.6,
  },
});
