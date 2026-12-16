/**
 * Paso "Confirma tu correo": se muestra al crear la cuenta (o al entrar con una
 * cuenta sin confirmar). Pide el código de 6 cifras que llegó al correo.
 *
 * - "Confirmar correo": comprueba el código; si es correcto, la sesión se abre.
 * - "Reenviar código": envía otro. Supabase solo deja pedir uno por minuto, así
 *   que el botón muestra una cuenta atrás.
 * - "Volver": regresa al formulario, por si el correo estaba mal escrito.
 */
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Boton } from '@/components/ui/boton';
import { CampoTexto } from '@/components/ui/campo-texto';
import { Icono } from '@/components/ui/icono';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useCuenta } from '@/context/cuenta';
import { useTheme } from '@/hooks/use-theme';
import { CODIGO_LARGO, ESPERA_REENVIO_SEG, limpiarCodigo } from '@/utils/cuenta';

interface VerificarCorreoProps {
  correo: string;
  /** Contraseña recién elegida al crear la cuenta (no se pasa al iniciar sesión). */
  contrasenaNueva?: string;
  /** true si el código se acaba de enviar: hay que esperar para pedir otro. */
  recienEnviado: boolean;
  onConfirmado: () => void;
  onVolver: () => void;
}

export function VerificarCorreo({
  correo,
  contrasenaNueva,
  recienEnviado,
  onConfirmado,
  onVolver,
}: VerificarCorreoProps) {
  const theme = useTheme();
  const { verificarCodigo, reenviarCodigo } = useCuenta();
  const [codigo, setCodigo] = useState('');
  const [ocupado, setOcupado] = useState<'verificando' | 'reenviando' | null>(null);
  const [aviso, setAviso] = useState<{ texto: string; exito: boolean } | null>(null);
  // Segundos que faltan para poder pedir otro código.
  const [espera, setEspera] = useState(recienEnviado ? ESPERA_REENVIO_SEG : 0);

  useEffect(() => {
    if (espera <= 0) return;
    const reloj = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(reloj);
  }, [espera]);

  const confirmar = async () => {
    if (ocupado) return;
    if (codigo.length !== CODIGO_LARGO) {
      setAviso({ texto: `Escribe las ${CODIGO_LARGO} cifras del código.`, exito: false });
      return;
    }
    setOcupado('verificando');
    setAviso(null);
    const resultado = await verificarCodigo({ correo, codigo, contrasenaNueva });
    setOcupado(null);
    if (resultado.ok) onConfirmado();
    else setAviso({ texto: resultado.mensaje, exito: false });
  };

  const reenviar = async () => {
    setOcupado('reenviando');
    setAviso(null);
    const resultado = await reenviarCodigo(correo);
    setOcupado(null);
    if (resultado.ok) {
      setCodigo('');
      setEspera(ESPERA_REENVIO_SEG);
      setAviso({ texto: 'Te enviamos un código nuevo. El anterior ya no sirve.', exito: true });
    } else {
      setAviso({ texto: resultado.mensaje, exito: false });
    }
  };

  return (
    <Tarjeta style={styles.tarjeta}>
      <View style={styles.encabezado}>
        <View style={[styles.circulo, { backgroundColor: theme.accentSoft }]}>
          <Icono nombre="correo" color={theme.accent} tamano={26} />
        </View>
        <ThemedText style={styles.titulo}>Confirma tu correo</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.centrado}>
          {recienEnviado
            ? `Enviamos un código de ${CODIGO_LARGO} cifras a`
            : `Tu cuenta está sin confirmar. Escribe el código de ${CODIGO_LARGO} cifras que enviamos a`}
        </ThemedText>
        <ThemedText type="smallBold" style={styles.centrado}>
          {correo}
        </ThemedText>
      </View>

      <CampoTexto
        value={codigo}
        onChangeText={(texto) => setCodigo(limpiarCodigo(texto))}
        onSubmitEditing={() => void confirmar()}
        placeholder={'0'.repeat(CODIGO_LARGO)}
        keyboardType="number-pad"
        // El teléfono puede sugerir el código recibido encima del teclado.
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        autoFocus
        accessibilityLabel={`Código de ${CODIGO_LARGO} cifras`}
        style={styles.codigo}
      />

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
        titulo={ocupado === 'verificando' ? 'Comprobando…' : 'Confirmar correo'}
        deshabilitado={ocupado !== null}
        onPress={() => void confirmar()}
      />
      <Boton
        titulo={
          ocupado === 'reenviando'
            ? 'Enviando…'
            : espera > 0
              ? `Reenviar código en ${espera} s`
              : 'Reenviar código'
        }
        variante="secundario"
        deshabilitado={ocupado !== null || espera > 0}
        onPress={() => void reenviar()}
      />
      <Boton
        titulo="Volver"
        variante="secundario"
        deshabilitado={ocupado !== null}
        onPress={onVolver}
      />

      <ThemedText type="small" themeColor="textSecondary" style={styles.centrado}>
        ¿No lo ves? Mira en la carpeta de spam y comprueba que el correo esté bien escrito.
      </ThemedText>
    </Tarjeta>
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
  circulo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  titulo: {
    textAlign: 'center',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: 700,
  },
  centrado: {
    textAlign: 'center',
  },
  codigo: {
    // minWidth 0: en la web, un input no encoge por debajo de su ancho natural.
    minWidth: 0,
    textAlign: 'center',
    fontSize: 28,
    fontWeight: 700,
    letterSpacing: 8,
  },
  aviso: {
    padding: Spacing.three,
    borderRadius: Radius.boton,
  },
});
