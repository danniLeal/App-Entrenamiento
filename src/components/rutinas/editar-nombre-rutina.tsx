/**
 * Formulario para cambiar el nombre de una rutina propia (en "Mi rutina").
 * Empieza con el nombre actual; "Guardar" solo se activa si el nombre nuevo
 * no está vacío y es distinto. Mismo límite que al crearla: 40 caracteres
 * (la base de datos tampoco admite más).
 *
 * No guarda nada por sí mismo: avisa con onGuardar(nombre) u onCancelar.
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Boton } from '@/components/ui/boton';
import { CampoTexto } from '@/components/ui/campo-texto';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';

type EditarNombreRutinaProps = {
  nombreActual: string;
  onGuardar: (nombre: string) => void;
  onCancelar: () => void;
};

export function EditarNombreRutina({ nombreActual, onGuardar, onCancelar }: EditarNombreRutinaProps) {
  const [nombre, setNombre] = useState(nombreActual);
  const limpio = nombre.trim();
  const puedeGuardar = limpio !== '' && limpio !== nombreActual;

  const guardar = () => {
    if (puedeGuardar) onGuardar(limpio);
  };

  return (
    <View style={styles.contenedor}>
      <ThemedText type="smallBold">Nombre de la rutina</ThemedText>
      <CampoTexto
        value={nombre}
        onChangeText={setNombre}
        maxLength={40}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={guardar}
        accessibilityLabel="Nombre de la rutina"
      />
      {limpio === '' && (
        <ThemedText type="small" themeColor="textSecondary">
          Escribe un nombre.
        </ThemedText>
      )}
      <View style={styles.botones}>
        <View style={styles.boton}>
          <Boton titulo="Cancelar" variante="secundario" onPress={onCancelar} />
        </View>
        <View style={styles.boton}>
          <Boton titulo="Guardar" icono="check" deshabilitado={!puedeGuardar} onPress={guardar} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    gap: Spacing.two,
  },
  botones: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  boton: {
    flex: 1,
  },
});
