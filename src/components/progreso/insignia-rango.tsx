/**
 * Insignia de rango: la letra dentro de un emblema cuya FORMA cambia con el
 * rango (ver utils/formas-rango.ts), cada vez más elaborada:
 *
 *   E rombo (la forma original) · D hexágono · C escudo · B estrella de 6 · A estrella · S sol
 *
 * Capas, de atrás hacia delante (todas repiten la forma del rango):
 * 1. Anillo extra fino (desde C) y anillo principal del color del rango.
 * 2. Halo: un trazo ancho y transparente que da brillo alrededor.
 * 3. GEMA TALLADA: degradado del tono claro al profundo, cuatro facetas
 *    (mitad izquierda más clara, mitad de abajo más oscura, con el mismo corte
 *    nítido que la letra), reflejo arriba, bisel interior fino y borde en el
 *    tono claro del rango (el de la mitad de abajo de la letra).
 * 4. Destellos en las esquinas (A y S; carmesí en S).
 * 5. Letra con estilo de videojuego (letra-rango.tsx).
 *
 * - Bloqueado: la silueta en gris, con candado; no revela su color.
 * - Anillo extra y destellos solo si la insignia mide 56 px o más.
 *
 * Se dibuja con react-native-svg en un lienzo de 100 × 100 que se escala a
 * `tamano`, así que se ve nítida a cualquier tamaño. Colores: constants/rangos.ts.
 *
 * También exporta MarcasNivel: una fila de rombos pequeños que indica en
 * qué escalón de los 6 rangos está el usuario.
 */
import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { ClipPath, Defs, G, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';

import { Icono } from '@/components/ui/icono';
import { colorRango, INSIGNIA_RANGO, RANGOS } from '@/constants/rangos';
import { usePreferenciaTema } from '@/context/preferencia-tema';
import { useTheme } from '@/hooks/use-theme';
import type { RangoId } from '@/types/progreso';
import { puntosForma } from '@/utils/formas-rango';

import { LetraRango } from './letra-rango';

/** Tamaño mínimo para dibujar anillo extra y destellos. */
const TAMANO_ADORNOS = 56;

/** Medidas dentro del lienzo de 100 × 100 (centro en 50, 50). */
const C = 50;
const RADIO_GEMA = 33;
const RADIO_HALO = 37;
const RADIO_ANILLO = 41;
const RADIO_EXTRA = 47;

/** Esquinas donde van los destellos de A y S. */
const DESTELLOS = [
  [13, 13],
  [87, 13],
  [13, 87],
  [87, 87],
] as const;

type InsigniaRangoProps = {
  rango: RangoId;
  /** Ancho y alto total de la insignia, en píxeles. */
  tamano?: number;
  /** En gris y con candado: rango que aún no se ha alcanzado. */
  bloqueado?: boolean;
  /** true si va sobre un fondo oscuro fijo (cabecera de Rangos): usa los tonos claros. */
  sobreOscuro?: boolean;
};

export function InsigniaRango({
  rango,
  tamano = 64,
  bloqueado = false,
  sobreOscuro = false,
}: InsigniaRangoProps) {
  const theme = useTheme();
  const { esquema } = usePreferenciaTema();
  // Ids únicos para el degradado y el recorte (puede haber varias insignias a la vez).
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const estilo = INSIGNIA_RANGO[rango];
  const nivel = RANGOS.findIndex((r) => r.id === rango);
  const esS = rango === 'S';
  const conAdornos = !bloqueado && tamano >= TAMANO_ADORNOS;
  const anilloExtra = conAdornos && nivel >= 2; // C, B, A, S
  const destellos = conAdornos && nivel >= 4; // A, S

  // Color de anillos, halo y destellos: el del rango (carmesí en S); gris si está bloqueado.
  const colorRangoActual = esS ? estilo.letra : colorRango(rango, sobreOscuro ? 'dark' : esquema);
  const colorAnillo = bloqueado ? theme.textSecondary : colorRangoActual;
  // Borde de la gema: el mismo tono claro que la mitad de abajo de la letra.
  const colorBorde = bloqueado ? theme.border : esS ? estilo.letra : estilo.texto.oscuro;

  const forma = (radio: number) => puntosForma(rango, C, C, radio);
  const gema = forma(RADIO_GEMA);
  const degradado = `degradado-${id}`;
  const recorte = `recorte-${id}`;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Rango ${rango}, ${estilo.nombre}${bloqueado ? ', bloqueado' : ''}`}
      style={[styles.contenedor, { width: tamano, height: tamano }]}>
      <Svg width={tamano} height={tamano} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Defs>
          {/* Diagonal: de la esquina de arriba a la izquierda a la de abajo a la derecha. */}
          <LinearGradient id={degradado} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={bloqueado ? theme.backgroundSelected : estilo.brillo} />
            <Stop offset="0.5" stopColor={bloqueado ? theme.backgroundSelected : estilo.relleno} />
            <Stop offset="1" stopColor={bloqueado ? theme.backgroundElement : estilo.profundo} />
          </LinearGradient>
          <ClipPath id={recorte}>
            <Polygon points={gema} />
          </ClipPath>
        </Defs>

        {/* 1. Anillos */}
        {anilloExtra && (
          <Polygon
            points={forma(RADIO_EXTRA)}
            fill="none"
            stroke={colorAnillo}
            strokeWidth={1.4}
            strokeLinejoin="round"
            opacity={0.35}
          />
        )}
        <Polygon
          points={forma(RADIO_ANILLO)}
          fill="none"
          stroke={colorAnillo}
          strokeWidth={3}
          strokeLinejoin="round"
          opacity={bloqueado ? 0.5 : esS ? 1 : 0.8}
        />

        {/* 2. Halo de brillo (solo alcanzado) */}
        {!bloqueado && (
          <Polygon
            points={forma(RADIO_HALO)}
            fill="none"
            stroke={colorRangoActual}
            strokeWidth={9}
            strokeLinejoin="round"
            opacity={0.18}
          />
        )}

        {/* 3. Gema tallada */}
        <Polygon points={gema} fill={`url(#${degradado})`} />
        <G clipPath={`url(#${recorte})`}>
          {/* Facetas con corte nítido: izquierda más clara, abajo más oscura. */}
          <Rect x="0" y="0" width="50" height="100" fill="#FFFFFF" opacity={0.12} />
          <Rect x="0" y="50" width="100" height="50" fill="#000000" opacity={bloqueado ? 0.15 : 0.28} />
          {/* Reflejo de luz arriba */}
          <Rect
            x="0"
            y="0"
            width="100"
            height={C - RADIO_GEMA * 0.5}
            fill="#FFFFFF"
            opacity={bloqueado ? 0.05 : 0.16}
          />
        </G>
        {/* Bisel interior (línea blanca bien visible) y borde */}
        <Polygon
          points={forma(RADIO_GEMA * 0.78)}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={1.4}
          strokeLinejoin="round"
          opacity={bloqueado ? 0.2 : 0.75}
        />
        <Polygon
          points={gema}
          fill="none"
          stroke={colorBorde}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />

        {/* 4. Destellos: estrellas pequeñas de 4 puntas en las esquinas (A y S) */}
        {destellos &&
          DESTELLOS.map(([x, y]) => (
            <Polygon
              key={`${x}-${y}`}
              points={`${x},${y - 6} ${x + 1.6},${y - 1.6} ${x + 6},${y} ${x + 1.6},${y + 1.6} ${x},${y + 6} ${x - 1.6},${y + 1.6} ${x - 6},${y} ${x - 1.6},${y - 1.6}`}
              fill={colorRangoActual}
            />
          ))}
      </Svg>

      {/* 5. Letra (encima, centrada), siempre con estilo de videojuego. */}
      <LetraRango
        letra={rango}
        tamano={tamano * (anilloExtra ? 0.3 : 0.33)}
        colores={
          bloqueado
            ? // Bloqueada: grises, para no revelar el color del rango.
              { arriba: '#C9C4D3', abajo: '#8E889B', contorno: '#14121A', relieve: 'rgba(0,0,0,0.5)' }
            : {
                // Blanco arriba y el tono claro del rango abajo (carmesí en S).
                arriba: '#FFFFFF',
                abajo: esS ? estilo.letra : estilo.texto.oscuro,
                contorno: estilo.profundo,
                relieve: 'rgba(0,0,0,0.55)',
              }
        }
      />

      {/* Candado en la esquina inferior derecha */}
      {bloqueado && (
        <View
          style={[
            styles.candado,
            {
              width: tamano * 0.36,
              height: tamano * 0.36,
              borderRadius: tamano * 0.18,
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}>
          <Icono nombre="candado" color={theme.textSecondary} tamano={tamano * 0.2} />
        </View>
      )}
    </View>
  );
}

type MarcasNivelProps = {
  rango: RangoId;
};

/**
 * Seis rombos pequeños: rellenos con el color de su rango hasta el actual y,
 * los que faltan, vacíos con un borde gris claro para que se distingan del fondo.
 */
export function MarcasNivel({ rango }: MarcasNivelProps) {
  const theme = useTheme();
  const { esquema } = usePreferenciaTema();
  const nivel = RANGOS.findIndex((r) => r.id === rango);

  return (
    <View
      style={styles.marcas}
      accessible
      accessibilityLabel={`Nivel ${nivel + 1} de ${RANGOS.length}`}>
      {RANGOS.map((r, i) => {
        const alcanzado = i <= nivel;
        const color = colorRango(r.id, esquema);
        return (
          <View
            key={r.id}
            style={[
              styles.marca,
              alcanzado
                ? { backgroundColor: color, borderColor: color }
                : { backgroundColor: theme.backgroundSelected, borderColor: theme.textSecondary },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  candado: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcas: {
    flexDirection: 'row',
    gap: 7,
  },
  marca: {
    width: 9,
    height: 9,
    borderRadius: 1.5,
    borderWidth: 1.5,
    transform: [{ rotate: '45deg' }],
  },
});
