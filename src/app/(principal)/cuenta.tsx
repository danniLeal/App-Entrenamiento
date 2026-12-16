/**
 * MI CUENTA (ruta "/cuenta").
 * - Sin sesión: una tarjeta para INICIAR SESIÓN o CREAR CUENTA (se cambia con
 *   el botón de abajo de la tarjeta).
 * - Cuenta sin confirmar: pide el código de 6 cifras enviado al correo
 *   (ver verificar-correo.tsx).
 * - Con sesión: nombre y correo, los datos que se pueden cambiar (nombre,
 *   correo, contraseña: ver editar-cuenta.tsx) y el botón para cerrar sesión.
 * - Al entrar o crear la cuenta, la app vuelve directamente a Inicio.
 * - Si Supabase no está configurado, explica que las cuentas no están disponibles.
 *
 * La app nunca guarda la contraseña: se envía directamente a Supabase.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { EditarCuenta } from '@/components/cuenta/editar-cuenta';
import { VerificarCorreo } from '@/components/cuenta/verificar-correo';
import { Boton } from '@/components/ui/boton';
import { CampoContrasena } from '@/components/ui/campo-contrasena';
import { CampoTexto } from '@/components/ui/campo-texto';
import { Icono } from '@/components/ui/icono';
import { Pantalla } from '@/components/ui/pantalla';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useCuenta } from '@/context/cuenta';
import { useTheme } from '@/hooks/use-theme';
import { actualizarCorreoRecordado, leerCorreoRecordado } from '@/services/correo-recordado';
import { CONTRASENA_MINIMA, problemaFormulario } from '@/utils/cuenta';

type Modo = 'crear' | 'entrar';

export default function CuentaScreen() {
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
          <ThemedText style={[styles.nombre, { color: '#FFFFFF' }]}>{usuario.nombre}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {usuario.correo}
          </ThemedText>
          <ThemedText type="small">
            {preparando
              ? 'Preparando tu cuenta…'
              : 'Tus rutinas y tu XP se guardan en tu cuenta.'}
          </ThemedText>
        </Tarjeta>
        <EditarCuenta usuario={usuario} />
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
  // Mensaje de error de Supabase (correo ya usado, contraseña incorrecta...).
  const [aviso, setAviso] = useState<string | null>(null);
  // Cuenta pendiente de confirmar: en vez del formulario se pide el código.
  const [porConfirmar, setPorConfirmar] = useState<{ correo: string; nueva: boolean } | null>(null);
  // Los errores del formulario solo se muestran después del primer intento.
  const [intentado, setIntentado] = useState(false);
  // "Recordar mi correo": si hay uno guardado, se rellena y se pasa a "Iniciar sesión".
  const [recordar, setRecordar] = useState(false);
  useEffect(() => {
    let activo = true;
    void leerCorreoRecordado().then((guardado) => {
      if (!activo || !guardado) return;
      setCorreo((actual) => actual || guardado);
      setRecordar(true);
      setModo('entrar');
    });
    return () => {
      activo = false;
    };
  }, []);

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
    if (resultado.ok) void actualizarCorreoRecordado(correo, recordar);
    // Con la sesión ya abierta, directo a Inicio.
    if (resultado.ok && !resultado.confirmarCorreo) {
      router.dismissTo('/');
      return;
    }
    if (!resultado.ok) {
      setAviso(resultado.mensaje);
    } else if (resultado.confirmarCorreo) {
      // La cuenta existe, pero falta el código que llegó al correo.
      setPorConfirmar({ correo: correo.trim(), nueva: creando });
    }
  };

  if (porConfirmar) {
    return (
      <Pantalla>
        <VerificarCorreo
          correo={porConfirmar.correo}
          contrasenaNueva={porConfirmar.nueva ? contrasena : undefined}
          recienEnviado={porConfirmar.nueva}
          onConfirmado={() => router.dismissTo('/')}
          onVolver={() => setPorConfirmar(null)}
        />
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <ThemedText type="small" themeColor="textSecondary">
        Con una cuenta, tus rutinas y tu XP se guardan en la nube y no se pierden si cambias de
        teléfono o de navegador.
      </ThemedText>

      <Tarjeta style={styles.tarjeta}>
        <View style={styles.encabezado}>
          <ThemedText style={styles.tituloFormulario}>
            {creando ? 'Crea tu cuenta' : 'Inicia sesión'}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.centrado}>
            {creando
              ? 'Solo necesitas un nombre, tu correo y una contraseña.'
              : 'Entra con el correo que registraste.'}
          </ThemedText>
        </View>

        {creando && (
          <Campo etiqueta="Nombre">
            <CampoTexto
              icono="persona"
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
            icono="correo"
            value={correo}
            onChangeText={setCorreo}
            placeholder="tucorreo@ejemplo.com"
            autoCapitalize="none"
            // "username" + textContentType: así el gestor de contraseñas del
            // teléfono o del navegador asocia este correo con la contraseña.
            autoComplete="username"
            textContentType="username"
            keyboardType="email-address"
            accessibilityLabel="Correo"
          />
        </Campo>
        <Campo etiqueta="Contraseña">
          <CampoContrasena
            icono="candado"
            value={contrasena}
            onChangeText={setContrasena}
            placeholder={creando ? `Mínimo ${CONTRASENA_MINIMA} caracteres` : 'Tu contraseña'}
            autoCapitalize="none"
            autoComplete={creando ? 'new-password' : 'current-password'}
            textContentType={creando ? 'newPassword' : 'password'}
            accessibilityLabel="Contraseña"
          />
        </Campo>
        {creando && (
          <Campo etiqueta="Repite la contraseña">
            <CampoContrasena
              icono="candado"
              value={confirmacion}
              onChangeText={setConfirmacion}
              placeholder="La misma contraseña"
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              accessibilityLabel="Repite la contraseña"
            />
          </Campo>
        )}

        <Pressable
          onPress={() => setRecordar((r) => !r)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: recordar }}
          accessibilityLabel="Recordar mi correo en este dispositivo"
          style={styles.recordar}>
          <View
            style={[
              styles.casilla,
              { borderColor: recordar ? theme.accent : theme.border },
              recordar && { backgroundColor: theme.accent },
            ]}>
            {recordar && <Icono nombre="check" color="#FFFFFF" tamano={14} />}
          </View>
          <ThemedText type="small">Recordarme</ThemedText>
        </Pressable>

        {intentado && problema && (
          <ThemedText type="small" themeColor="textSecondary">
            {problema}
          </ThemedText>
        )}
        {aviso && (
          <ThemedText
            type="small"
            accessibilityLiveRegion="polite"
            style={[styles.aviso, { backgroundColor: theme.backgroundSelected }]}>
            {aviso}
          </ThemedText>
        )}

        <Boton
          titulo={enviando ? 'Un momento…' : creando ? 'Crear cuenta' : 'Entrar'}
          deshabilitado={enviando}
          onPress={() => void enviar()}
        />

        <View style={styles.separador}>
          <View style={[styles.linea, { backgroundColor: theme.border }]} />
          <ThemedText type="small" themeColor="textSecondary">
            {creando ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}
          </ThemedText>
          <View style={[styles.linea, { backgroundColor: theme.border }]} />
        </View>

        <Boton
          titulo={creando ? 'Iniciar sesión' : 'Crear mi cuenta'}
          variante="secundario"
          onPress={() => cambiarModo(creando ? 'entrar' : 'crear')}
        />
      </Tarjeta>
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
  tarjeta: {
    gap: Spacing.three,
  },
  encabezado: {
    gap: Spacing.one,
    alignItems: 'center',
  },
  centrado: {
    textAlign: 'center',
  },
  tituloFormulario: {
    textAlign: 'center',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: 700,
  },
  separador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  linea: {
    flex: 1,
    height: 1,
  },
  campo: {
    gap: Spacing.two,
  },
  nombre: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: 800,
  },
  recordar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  casilla: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aviso: {
    padding: Spacing.three,
    borderRadius: Radius.boton,
  },
});
