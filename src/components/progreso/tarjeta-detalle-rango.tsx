/**
 * Tarjeta de UN rango en la pantalla Rangos:
 *
 *   ◆D◆  Aprendiz                 [Tu rango]
 *        Rango D · 500 – 1.199 XP
 *        "Ya conoces la rutina."
 *
 * Según el estado (utils/rangos.ts → estadoRango):
 * - alcanzado: colores normales y la etiqueta "Conseguido".
 * - actual: borde del color del rango y etiqueta "Tu rango" (el avance está en la cabecera).
 * Cada rango usa su propio color (constants/rangos.ts) en el nombre y las etiquetas.
 * - bloqueado: insignia gris con candado y cuánta XP falta.
 *
 * Diseño especial para los dos últimos rangos (RANGOS_ESPECIALES):
 * - A, Élite: fondo fucsia suave, borde fucsia grueso y brillo fucsia.
 * - S, Leyenda: tarjeta carmesí muy oscuro con borde y brillo carmesí, en los dos modos.
 * Bloqueados, NINGÚN rango muestra su color (se descubre al alcanzarlo).
 * Élite y Leyenda bloqueados se distinguen solo por un borde punteado y
 * su etiqueta en gris ("Rango élite", "Rango máximo").
 */
import { StyleSheet, View } from 'react-native';

import { Icono, type NombreIcono } from '@/components/ui/icono';
import { ThemedText } from '@/components/ui/themed-text';
import { colorRango, INSIGNIA_RANGO } from '@/constants/rangos';
import { Radius, Spacing } from '@/constants/theme';
import { usePreferenciaTema } from '@/context/preferencia-tema';
import { useTheme } from '@/hooks/use-theme';
import type { Rango } from '@/types/progreso';
import { estadoRango, xpMaximaDe } from '@/utils/rangos';

import { InsigniaRango } from './insignia-rango';

/** Colores fijos de la tarjeta Leyenda (iguales en modo claro y oscuro). */
const LEYENDA = {
  fondo: '#1E0509',
  /** Carmesí: borde, brillo y fondo de la etiqueta. */
  acento: '#DC143C',
  /** Carmesí más vivo para el título (el puro no se lee bien como texto). */
  titulo: '#FF2E44',
  texto: '#FFFFFF',
  textoSuave: '#C9BFC2',
  brillo: '0 0 22px rgba(220, 20, 60, 0.5)',
} as const;

/** Fondo suave de la tarjeta Élite (fucsia), según el modo de color. */
const ELITE = {
  fondo: { light: '#FDF4FF', dark: '#2B1230' },
  brillo: '0 0 20px rgba(162, 28, 175, 0.35)',
} as const;

/** 7000 → "7.000" */
function miles(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

interface EstiloTarjeta {
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  /** Brillo alrededor de la tarjeta (solo Élite y Leyenda). */
  boxShadow?: string;
  borderStyle?: 'solid' | 'dashed';
}

type TarjetaDetalleRangoProps = {
  rango: Rango;
  xp: number;
};

export function TarjetaDetalleRango({ rango, xp }: TarjetaDetalleRangoProps) {
  const theme = useTheme();
  const { esquema } = usePreferenciaTema();
  const estado = estadoRango(rango, xp);
  const { nombre, lema, relleno } = INSIGNIA_RANGO[rango.id];
  const color = colorRango(rango.id, esquema);
  const bloqueado = estado === 'bloqueado';
  const esElite = rango.id === 'A';
  const esLeyenda = rango.id === 'S';
  // El diseño oscuro y carmesí de Leyenda solo aparece al alcanzarla.
  const leyendaVisible = esLeyenda && !bloqueado;

  const maxima = xpMaximaDe(rango);
  const intervalo =
    maxima === null ? `${miles(rango.xpMinima)}+ XP` : `${miles(rango.xpMinima)} – ${miles(maxima)} XP`;

  // Colores según el diseño de la tarjeta.
  const colorTitulo = leyendaVisible ? LEYENDA.titulo : bloqueado ? theme.textSecondary : color;
  const colorTexto = leyendaVisible ? LEYENDA.texto : theme.text;
  const colorSuave = leyendaVisible ? LEYENDA.textoSuave : theme.textSecondary;

  let estiloTarjeta: EstiloTarjeta = {
    backgroundColor: theme.backgroundElement,
    borderColor: estado === 'actual' ? color : theme.border,
    borderWidth: estado === 'actual' ? 2 : 1.5,
  };
  if (bloqueado && (esElite || esLeyenda)) {
    // Élite y Leyenda bloqueados: se distinguen con un borde punteado,
    // pero sin revelar su color.
    estiloTarjeta = {
      backgroundColor: theme.backgroundElement,
      borderColor: theme.textSecondary,
      borderWidth: 2,
      borderStyle: 'dashed',
    };
  } else if (esElite) {
    estiloTarjeta = {
      backgroundColor: ELITE.fondo[esquema],
      borderColor: color,
      borderWidth: 2.5,
      boxShadow: ELITE.brillo,
    };
  } else if (esLeyenda) {
    estiloTarjeta = {
      backgroundColor: LEYENDA.fondo,
      borderColor: LEYENDA.acento,
      borderWidth: 2.5,
      boxShadow: LEYENDA.brillo,
    };
  }

  // Etiqueta de arriba a la derecha.
  let etiqueta: { texto: string; icono: NombreIcono } | null = null;
  if (estado === 'actual') etiqueta = { texto: 'Tu rango', icono: 'check' };
  else if (estado === 'alcanzado') etiqueta = { texto: 'Conseguido', icono: 'check' };
  else if (esLeyenda) etiqueta = { texto: 'Rango máximo', icono: 'corona' };
  else if (esElite) etiqueta = { texto: 'Rango élite', icono: 'estrella' };

  // Etiqueta con el color del rango (texto blanco; en Leyenda, carmesí
  // con texto blanco). Si está bloqueado, en gris.
  let fondoEtiqueta: string = relleno;
  let textoEtiqueta = '#FFFFFF';
  if (bloqueado) {
    fondoEtiqueta = theme.backgroundSelected;
    textoEtiqueta = theme.textSecondary;
  } else if (esLeyenda) {
    fondoEtiqueta = LEYENDA.acento;
    textoEtiqueta = '#FFFFFF';
  }

  return (
    <View
      style={[styles.tarjeta, estiloTarjeta]}
      accessible
      accessibilityLabel={`Rango ${rango.id}, ${nombre}, ${intervalo}. ${
        estado === 'actual' ? 'Tu rango actual' : estado === 'alcanzado' ? 'Conseguido' : 'Bloqueado'
      }.`}>
      <View style={styles.fila}>
        <InsigniaRango rango={rango.id} tamano={76} bloqueado={bloqueado} />

        <View style={styles.datos}>
          <View style={styles.cabecera}>
            <ThemedText style={[styles.nombre, { color: colorTitulo }]} numberOfLines={1}>
              {nombre}
            </ThemedText>
            {etiqueta && (
              <View style={[styles.etiqueta, { backgroundColor: fondoEtiqueta }]}>
                <Icono nombre={etiqueta.icono} color={textoEtiqueta} tamano={14} />
                <ThemedText type="smallBold" style={[styles.textoEtiqueta, { color: textoEtiqueta }]}>
                  {etiqueta.texto}
                </ThemedText>
              </View>
            )}
          </View>
          <ThemedText type="smallBold" style={{ color: colorTexto }}>
            Rango {rango.id} · {intervalo}
          </ThemedText>
          <ThemedText type="small" style={{ color: colorSuave }}>
            {lema}
          </ThemedText>
        </View>
      </View>

      {/* Bloqueado: cuánta XP falta para desbloquearlo */}
      {bloqueado && (
        <View style={styles.bloqueado}>
          <Icono nombre="candado" color={colorSuave} tamano={16} />
          <ThemedText type="small" style={{ color: colorSuave }}>
            Bloqueado · te faltan {miles(rango.xpMinima - Math.floor(xp))} XP
          </ThemedText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    padding: Spacing.three + Spacing.one,
    borderRadius: Radius.tarjeta,
    gap: Spacing.three,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  datos: {
    flex: 1,
    gap: 2,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  nombre: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: 800,
    flexShrink: 1,
  },
  etiqueta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: Radius.chip,
  },
  textoEtiqueta: {
    fontSize: 12,
    lineHeight: 16,
  },
  bloqueado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
});
