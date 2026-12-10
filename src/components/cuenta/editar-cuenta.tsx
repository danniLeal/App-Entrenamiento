/**
 * Datos de la cuenta que se pueden cambiar en Mi cuenta (con sesión iniciada):
 * nombre de usuario, correo y contraseña.
 *
 * Cada dato es una tarjeta con su valor actual y un botón "Cambiar" que abre
 * un pequeño formulario. Para el correo y la contraseña se pide la contraseña
 * actual: así nadie que encuentre la app abierta puede cambiarlos.
 */
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Boton } from '@/components/ui/boton';
import { CampoContrasena } from '@/components/ui/campo-contrasena';
import { CampoTexto } from '@/components/ui/campo-texto';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useCuenta, type ResultadoCambio, type Usuario } from '@/context/cuenta';
import { useTheme } from '@/hooks/use-theme';
import { actualizarCorreoRecordado, leerCorreoRecordado } from '@/services/correo-recordado';
import { CONTRASENA_MINIMA, correoValido, NOMBRE_MAXIMO } from '@/utils/cuenta';

type Aviso = { texto: string; exito: boolean };

export function EditarCuenta({ usuario }: { usuario: Usuario }) {
  const { cambiarNombre, cambiarCorreo, cambiarContrasena } = useCuenta();
  // Solo un formulario abierto a la vez.
  const [abierto, setAbierto] = useState<'nombre' | 'correo' | 'contrasena' | null>(null);
  const [avisos, setAvisos] = useState<Partial<Record<'nombre' | 'correo' | 'contrasena', Aviso>>>({});

  const abrir = (que: typeof abierto) => {
    setAbierto(que);
    setAvisos({});
  };

  /** Tras guardar: cierra el formulario y deja el mensaje en su tarjeta. */
  const terminar = (que: 'nombre' | 'correo' | 'contrasena', aviso: Aviso) => {
    setAbierto(null);
    setAvisos({ [que]: aviso });
  };

  return (
    <View style={styles.lista}>
      <ThemedText type="smallBold" themeColor="textSecondary">
        Datos de tu cuenta
      </ThemedText>

      <SeccionDato
        titulo="Nombre de usuario"
        valor={usuario.nombre}
        abierto={abierto === 'nombre'}
        aviso={avisos.nombre}
        onAbrir={() => abrir('nombre')}>
        <FormularioNombre
          inicial={usuario.nombre}
          onCancelar={() => setAbierto(null)}
          onGuardar={async (nombre) => {
            const r = await cambiarNombre(nombre);
            if (r.ok) terminar('nombre', { texto: 'Nombre actualizado.', exito: true });
            return r;
          }}
        />
      </SeccionDato>

      <SeccionDato
        titulo="Correo"
        valor={usuario.correo}
        abierto={abierto === 'correo'}
        aviso={avisos.correo}
        onAbrir={() => abrir('correo')}>
        <FormularioCorreo
          actual={usuario.correo}
          onCancelar={() => setAbierto(null)}
          onGuardar={async (datos) => {
            const r = await cambiarCorreo(datos);
            if (r.ok) {
              // Si la app recordaba el correo anterior, recuerda el nuevo.
              const recordado = await leerCorreoRecordado();
              if (!r.pendiente && recordado?.toLowerCase() === usuario.correo.toLowerCase()) {
                await actualizarCorreoRecordado(datos.correo, true);
              }
              terminar('correo', {
                texto: r.pendiente
                  ? `Te enviamos un enlace a ${datos.correo.trim()}: ábrelo para confirmar el cambio.`
                  : 'Correo actualizado.',
                exito: true,
              });
            }
            return r;
          }}
        />
      </SeccionDato>

      <SeccionDato
        titulo="Contraseña"
        valor="••••••••"
        abierto={abierto === 'contrasena'}
        aviso={avisos.contrasena}
        onAbrir={() => abrir('contrasena')}>
        <FormularioContrasena
          onCancelar={() => setAbierto(null)}
          onGuardar={async (datos) => {
            const r = await cambiarContrasena(datos);
            if (r.ok) terminar('contrasena', { texto: 'Contraseña actualizada.', exito: true });
            return r;
          }}
        />
      </SeccionDato>
    </View>
  );
}

type SeccionDatoProps = {
  titulo: string;
  valor: string;
  abierto: boolean;
  aviso?: Aviso;
  onAbrir: () => void;
  children: ReactNode;
};

/** Tarjeta de un dato: título, valor actual y "Cambiar" (o el formulario abierto). */
function SeccionDato({ titulo, valor, abierto, aviso, onAbrir, children }: SeccionDatoProps) {
  return (
    <Tarjeta>
      <View style={styles.filaDato}>
        <View style={styles.textosDato}>
          <ThemedText type="small" themeColor="textSecondary">
            {titulo}
          </ThemedText>
          <ThemedText type="smallBold" numberOfLines={1}>
            {valor}
          </ThemedText>
        </View>
        {!abierto && (
          <View style={styles.botonCambiar}>
            <Boton titulo="Cambiar" variante="secundario" onPress={onAbrir} />
          </View>
        )}
      </View>
      {abierto && children}
      {aviso && <MensajeAviso aviso={aviso} />}
    </Tarjeta>
  );
}

function MensajeAviso({ aviso }: { aviso: Aviso }) {
  const theme = useTheme();
  return (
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
  );
}

/**
 * Parte común de los tres formularios: el mensaje de error y los botones
 * Guardar / Cancelar. `validar` devuelve el primer problema o null.
 */
function useEnvio(validar: () => string | null, guardar: () => Promise<ResultadoCambio>) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enviar = async () => {
    const problema = validar();
    if (problema) {
      setError(problema);
      return;
    }
    setEnviando(true);
    setError(null);
    const r = await guardar();
    setEnviando(false);
    if (!r.ok) setError(r.mensaje);
  };

  return { enviando, error, enviar };
}

function Acciones({
  enviando,
  error,
  onGuardar,
  onCancelar,
}: {
  enviando: boolean;
  error: string | null;
  onGuardar: () => void;
  onCancelar: () => void;
}) {
  return (
    <>
      {error && <MensajeAviso aviso={{ texto: error, exito: false }} />}
      <View style={styles.acciones}>
        <View style={styles.accion}>
          <Boton titulo="Cancelar" variante="secundario" deshabilitado={enviando} onPress={onCancelar} />
        </View>
        <View style={styles.accion}>
          <Boton titulo={enviando ? 'Guardando…' : 'Guardar'} deshabilitado={enviando} onPress={onGuardar} />
        </View>
      </View>
    </>
  );
}

type FormularioProps<T> = {
  onGuardar: (datos: T) => Promise<ResultadoCambio>;
  onCancelar: () => void;
};

function FormularioNombre({ inicial, onGuardar, onCancelar }: FormularioProps<string> & { inicial: string }) {
  const [nombre, setNombre] = useState(inicial);
  const { enviando, error, enviar } = useEnvio(
    () => (nombre.trim() === '' ? 'Escribe tu nombre.' : null),
    () => onGuardar(nombre),
  );

  return (
    <View style={styles.formulario}>
      <CampoTexto
        icono="persona"
        value={nombre}
        onChangeText={setNombre}
        placeholder="Tu nombre de usuario"
        autoComplete="name"
        maxLength={NOMBRE_MAXIMO}
        accessibilityLabel="Nuevo nombre de usuario"
      />
      <Acciones enviando={enviando} error={error} onGuardar={() => void enviar()} onCancelar={onCancelar} />
    </View>
  );
}

function FormularioCorreo({
  actual,
  onGuardar,
  onCancelar,
}: FormularioProps<{ correo: string; contrasenaActual: string }> & { actual: string }) {
  const [correo, setCorreo] = useState('');
  const [contrasenaActual, setContrasenaActual] = useState('');
  const { enviando, error, enviar } = useEnvio(
    () => {
      if (!correoValido(correo)) return 'Escribe un correo válido.';
      if (correo.trim().toLowerCase() === actual.toLowerCase()) return 'Ese ya es tu correo.';
      if (contrasenaActual === '') return 'Escribe tu contraseña actual.';
      return null;
    },
    () => onGuardar({ correo, contrasenaActual }),
  );

  return (
    <View style={styles.formulario}>
      <CampoTexto
        icono="correo"
        value={correo}
        onChangeText={setCorreo}
        placeholder="Correo nuevo"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        accessibilityLabel="Correo nuevo"
      />
      <CampoContrasena
        icono="candado"
        value={contrasenaActual}
        onChangeText={setContrasenaActual}
        placeholder="Tu contraseña actual"
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        accessibilityLabel="Contraseña actual"
      />
      <Acciones enviando={enviando} error={error} onGuardar={() => void enviar()} onCancelar={onCancelar} />
    </View>
  );
}

function FormularioContrasena({ onGuardar, onCancelar }: FormularioProps<{ actual: string; nueva: string }>) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetida, setRepetida] = useState('');
  const { enviando, error, enviar } = useEnvio(
    () => {
      if (actual === '') return 'Escribe tu contraseña actual.';
      if (nueva.length < CONTRASENA_MINIMA)
        return `La contraseña nueva debe tener al menos ${CONTRASENA_MINIMA} caracteres.`;
      if (nueva !== repetida) return 'Las contraseñas nuevas no coinciden.';
      return null;
    },
    () => onGuardar({ actual, nueva }),
  );

  return (
    <View style={styles.formulario}>
      <CampoContrasena
        icono="candado"
        value={actual}
        onChangeText={setActual}
        placeholder="Contraseña actual"
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        accessibilityLabel="Contraseña actual"
      />
      <CampoContrasena
        icono="candado"
        value={nueva}
        onChangeText={setNueva}
        placeholder={`Nueva (mínimo ${CONTRASENA_MINIMA} caracteres)`}
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        accessibilityLabel="Contraseña nueva"
      />
      <CampoContrasena
        icono="candado"
        value={repetida}
        onChangeText={setRepetida}
        placeholder="Repite la contraseña nueva"
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        accessibilityLabel="Repite la contraseña nueva"
      />
      <Acciones enviando={enviando} error={error} onGuardar={() => void enviar()} onCancelar={onCancelar} />
    </View>
  );
}

const styles = StyleSheet.create({
  lista: {
    gap: Spacing.three,
  },
  filaDato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  textosDato: {
    flex: 1,
    gap: 2,
  },
  botonCambiar: {
    minWidth: 110,
  },
  formulario: {
    gap: Spacing.three,
  },
  acciones: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  accion: {
    flex: 1,
  },
  aviso: {
    padding: Spacing.three,
    borderRadius: Radius.boton,
  },
});
