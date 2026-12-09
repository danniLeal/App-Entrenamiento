/**
 * MI CUENTA (ruta "/cuenta").
 * - Sin sesión: formulario para CREAR CUENTA o INICIAR SESIÓN (se cambia con
 *   los chips de arriba).
 * - Con sesión: nombre, correo y el botón para cerrar sesión.
 * - Si Supabase no está configurado, explica que las cuentas no están disponibles.
 *
 * La app nunca guarda la contraseña: se envía directamente a Supabase.
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Boton } from '@/components/ui/boton';
import { CampoTexto } from '@/components/ui/campo-texto';
import { Chip } from '@/components/ui/chip';
import { Pantalla } from '@/components/ui/pantalla';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useCuenta } from '@/context/cuenta';
import { useTheme } from '@/hooks/use-theme';
import { CONTRASENA_MINIMA, problemaFormulario } from '@/utils/cuenta';

type Modo = 'crear' | 'entrar';

export default function CuentaScreen() {
  const theme = useTheme();
  const { configurado, usuario, preparando, cerrarSesion } = useCuenta();

  if (!configurado) {
    return (
      <Pantalla>
        <Tarjeta>
          <ThemedText type="smallBold">Las cuentas todavía no están disponibles</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Falta conectar la base de datos (Supabase). Mientras tanto, tus rutinas y tu XP se
            guardan en este dispositivo.
          </ThemedText>
        </Tarjeta>
      </Pantalla>
    );
  }

  if (usuario) {
    return (
      <Pantalla>
        <Tarjeta variante="destacada">
          <ThemedText type="small" themeColor="textSecondary">
            Sesión iniciada
          </ThemedText>
          <ThemedText style={[styles.nombre, { color: theme.accent }]}>{usuario.nombre}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {usuario.correo}
          </ThemedText>
          <ThemedText type="small">
            {preparando
              ? 'Pasando tus datos a la cuenta…'
              : 'Tus rutinas y tu XP se guardan en tu cuenta.'}
          </ThemedText>
        </Tarjeta>
        <Boton titulo="Cerrar sesión" variante="secundario" onPress={() => void cerrarSesion()} />
      </Pantalla>
    );
  }

  return <FormularioCuenta />;
}

function FormularioCuenta() {
  const theme = useTheme();
  const { crearCuenta, iniciarSesion } = useCuenta();
  const [modo, setModo] = useState<Modo>('crear');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [enviando, setEnviando] = useState(false);
  // Mensaje de respuesta: error en gris, éxito resaltado en morado.
  const [aviso, setAviso] = useState<{ texto: string; exito: boolean } | null>(null);
  // Los errores del formulario solo se muestran después del primer intento.
  const [intentado, setIntentado] = useState(false);

  const problema = problemaFormulario({ modo, nombre, correo, contrasena, confirmacion });
  const creando = modo === 'crear';

  const cambiarModo = (nuevo: Modo) => {
    setModo(nuevo);
    setAviso(null);
    setIntentado(false);
  };

  const enviar = async () => {
    setIntentado(true);
    if (problema) return;
    setEnviando(true);
    setAviso(null);
    const resultado = creando
      ? await crearCuenta({ nombre, correo, contrasena })
      : await iniciarSesion({ correo, contrasena });
    setEnviando(false);
    if (!resultado.ok) {
      setAviso({ texto: resultado.mensaje, exito: false });
    } else if (resultado.confirmarCorreo) {
      // La cuenta existe, pero Supabase pide confirmar el correo antes de entrar.
      setAviso({
        texto: `Cuenta creada. Te enviamos un correo a ${correo.trim()}: abre el enlace para confirmarla y luego inicia sesión.`,
        exito: true,
      });
      setModo('entrar');
      setContrasena('');
      setConfirmacion('');
      setIntentado(false);
    }
    // Si entró, la pantalla cambia sola a "Sesión iniciada".
  };

  return (
    <Pantalla>
      <View style={styles.chips}>
        <Chip texto="Crear cuenta" seleccionado={creando} onPress={() => cambiarModo('crear')} />
        <Chip texto="Iniciar sesión" seleccionado={!creando} onPress={() => cambiarModo('entrar')} />
      </View>

      <ThemedText type="small" themeColor="textSecondary">
        {creando
          ? 'Con una cuenta, tus rutinas y tu XP se guardan en la nube y no se pierden si cambias de teléfono o de navegador.'
          : 'Entra con el correo y la contraseña de tu cuenta.'}
      </ThemedText>

      {creando && (
        <Campo etiqueta="Nombre">
          <CampoTexto
            value={nombre}
            onChangeText={setNombre}
            placeholder="Cómo quieres que te llamemos"
            autoComplete="name"
            maxLength={40}
            accessibilityLabel="Nombre"
          />
        </Campo>
      )}
      <Campo etiqueta="Correo">
        <CampoTexto
          value={correo}
          onChangeText={setCorreo}
          placeholder="tucorreo@ejemplo.com"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          accessibilityLabel="Correo"
        />
      </Campo>
      <Campo etiqueta="Contraseña">
        <CampoTexto
          value={contrasena}
          onChangeText={setContrasena}
          placeholder={creando ? `Mínimo ${CONTRASENA_MINIMA} caracteres` : 'Tu contraseña'}
          secureTextEntry
          autoCapitalize="none"
          autoComplete={creando ? 'new-password' : 'current-password'}
          accessibilityLabel="Contraseña"
        />
      </Campo>
      {creando && (
        <Campo etiqueta="Repite la contraseña">
          <CampoTexto
            value={confirmacion}
            onChangeText={setConfirmacion}
            placeholder="La misma contraseña"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            accessibilityLabel="Repite la contraseña"
          />
        </Campo>
      )}

      {intentado && problema && (
        <ThemedText type="small" themeColor="textSecondary">
          {problema}
        </ThemedText>
      )}
      {aviso && (
        <ThemedText
          type="small"
          accessibilityLiveRegion="polite"
          style={[
            styles.aviso,
            aviso.exito
              ? { backgroundColor: theme.accentSoft, color: theme.accent }
              : { backgroundColor: theme.backgroundSelected, color: theme.text },
          ]}>
          {aviso.texto}
        </ThemedText>
      )}

      <Boton
        titulo={enviando ? 'Un momento…' : creando ? 'Crear cuenta' : 'Iniciar sesión'}
        icono="check"
        deshabilitado={enviando}
        onPress={() => void enviar()}
      />
    </Pantalla>
  );
}

function Campo({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <View style={styles.campo}>
      <ThemedText type="smallBold">{etiqueta}</ThemedText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  campo: {
    gap: Spacing.two,
  },
  nombre: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: 800,
  },
  aviso: {
    padding: Spacing.three,
    borderRadius: Radius.boton,
  },
});
