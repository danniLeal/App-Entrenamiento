/**
 * Registro semanal (pantalla Comparación semanal): una tabla por cada semana YA TERMINADA
 * (el domingo) de este mes, comparada con la vez anterior. Si subiste series o
 * repeticiones queda como "Progreso"; si no, como "Monitoreo".
 *
 *   Ejercicio        Antes   Ahora   Cambio
 *   Dominadas        3×10    4×12    +1 serie
 *                                    +2 reps
 *
 * Los cálculos están en utils/avances.ts.
 */
import { StyleSheet, View } from 'react-native';

import { estilosTabla, FilaTitulos } from '@/components/progreso/tabla-ejercicios';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { RutinaCompletada } from '@/types/progreso';
import {
  calcularAvances,
  describirSemana,
  inicioSemana,
  subio,
  type Avance,
  type Marca,
} from '@/utils/avances';
import { esSemanaDelMes } from '@/utils/historial';

const ANCHO_CAMBIO = 72;

const describirMarca = (marca: Marca | null) =>
  marca ? `${marca.series}×${marca.repeticiones}` : '—';

/** (2, 'rep') → "+2 reps" · (-1, 'serie') → "−1 serie" */
const conSigno = (n: number, unidad: string) =>
  `${n > 0 ? '+' : '−'}${Math.abs(n)} ${unidad}${Math.abs(n) === 1 ? '' : 's'}`;

/** Cómo queda registrada una semana terminada. */
function evaluarSemana(avances: Avance[]): { texto: string; progreso: boolean } {
  const subidas = avances.filter(subio);
  if (subidas.length > 0) {
    return {
      texto: `Subiste en ${subidas.length} de ${avances.length} ${
        avances.length === 1 ? 'ejercicio' : 'ejercicios'
      }.`,
      progreso: true,
    };
  }
  let texto = 'Te mantuviste igual que la vez anterior.';
  if (avances.some((a) => a.cambio < 0)) texto = 'Esta semana bajaste repeticiones.';
  else if (avances.every((a) => a.antes === null)) texto = 'Primera semana: es tu punto de partida.';
  return { texto, progreso: false };
}

type RegistroSemanalProps = {
  completadas: readonly RutinaCompletada[];
  /** "2026-12-17" */
  hoy: string;
};

export function RegistroSemanal({ completadas, hoy }: RegistroSemanalProps) {
  // Vienen ordenadas, de la más reciente a la más antigua. Se calculan con todos
  // los entrenamientos para que la primera semana del mes tenga con qué compararse.
  const registrados = calcularAvances(completadas).filter((a) => esSemanaDelMes(a.semana, hoy));
  const semanas = [...new Set(registrados.map((a) => a.semana))];

  return (
    <>
      <Tarjeta>
        <ThemedText type="small" themeColor="textSecondary">
          La semana actual ({describirSemana(inicioSemana(hoy))}) se registra aquí cuando termine el
          domingo. Compara tu mejor entrenamiento de cada ejercicio con el de la última semana en
          que lo hiciste.
        </ThemedText>
      </Tarjeta>
      {semanas.map((semana) => (
        <SemanaRegistrada
          key={semana}
          semana={semana}
          avances={registrados.filter((a) => a.semana === semana)}
        />
      ))}
    </>
  );
}

function SemanaRegistrada({ semana, avances }: { semana: string; avances: Avance[] }) {
  const theme = useTheme();
  const { texto, progreso } = evaluarSemana(avances);

  return (
    <Tarjeta>
      <View>
        <View style={styles.cabecera}>
          <ThemedText type="smallBold" style={estilosTabla.nombre}>
            {describirSemana(semana)}
          </ThemedText>
          <View
            style={[
              styles.etiqueta,
              { backgroundColor: progreso ? theme.accentFill : theme.backgroundSelected },
            ]}>
            <ThemedText
              type="smallBold"
              style={{ color: progreso ? theme.onAccent : theme.textSecondary }}>
              {progreso ? 'Progreso' : 'Monitoreo'}
            </ThemedText>
          </View>
        </View>
        <ThemedText type="small" style={{ color: progreso ? theme.accent : theme.textSecondary }}>
          {texto}
        </ThemedText>
      </View>
      <View>
        <FilaTitulos
          columnas={['Ejercicio', 'Antes', 'Ahora', 'Cambio']}
          anchoUltima={ANCHO_CAMBIO}
        />
        {avances.map((avance) => (
          <View
            key={avance.clave}
            style={[estilosTabla.fila, { borderColor: theme.backgroundSelected }]}>
            <ThemedText type="small" style={estilosTabla.nombre}>
              {avance.nombre}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={estilosTabla.dato}>
              {describirMarca(avance.antes)}
            </ThemedText>
            <ThemedText type="small" style={estilosTabla.dato}>
              {describirMarca(avance.ahora)}
            </ThemedText>
            <Cambio avance={avance} />
          </View>
        ))}
      </View>
    </Tarjeta>
  );
}

/** Series y repeticiones de más o de menos; "=" si no cambió, "nuevo" si no hay con qué comparar. */
function Cambio({ avance: { antes, ahora } }: { avance: Avance }) {
  const theme = useTheme();
  const cambios = antes
    ? [
        { n: ahora.series - antes.series, unidad: 'serie' },
        { n: ahora.repeticiones - antes.repeticiones, unidad: 'rep' },
      ].filter(({ n }) => n !== 0)
    : [];
  return (
    <View style={styles.cambio}>
      {cambios.length === 0 && (
        <ThemedText type="smallBold" themeColor="textSecondary">
          {antes ? '=' : 'nuevo'}
        </ThemedText>
      )}
      {cambios.map(({ n, unidad }) => (
        <ThemedText
          key={unidad}
          type="smallBold"
          style={{ color: n > 0 ? theme.accent : theme.peligro }}>
          {conSigno(n, unidad)}
        </ThemedText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  etiqueta: {
    borderRadius: Radius.chip,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
  },
  cambio: {
    width: ANCHO_CAMBIO,
    alignItems: 'center',
  },
});
