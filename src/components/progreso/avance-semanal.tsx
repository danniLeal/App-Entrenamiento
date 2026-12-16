/**
 * Repeticiones en la pantalla Progreso. Dos partes:
 * - "Hoy": las rutinas que completaste hoy, con sus series y repeticiones.
 * - "Registro semanal": una tabla por cada semana YA TERMINADA (el domingo).
 *   Si subiste, la semana queda como "Progreso"; si todo siguió igual, como
 *   "Monitoreo". La semana en curso no se registra hasta que acaba.
 *
 *   Ejercicio        Antes   Ahora   Reps
 *   Dominadas        3×10    3×12    +6
 *
 * Los cálculos están en utils/avances.ts.
 */
import { StyleSheet, View } from 'react-native';

import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import { useTheme } from '@/hooks/use-theme';
import type { RutinaCompletada } from '@/types/progreso';
import type { EjercicioRutina } from '@/types/rutina';
import {
  calcularAvances,
  describirSemana,
  inicioSemana,
  type Avance,
  type Marca,
} from '@/utils/avances';
import { describirObjetivoCorto, fechaLocal } from '@/utils/rutina';

const describirMarca = (marca: Marca | null) =>
  marca ? `${marca.series}×${marca.repeticiones}` : '—';

/** +6, −3, "=" si no cambia, o "nuevo" si no hay semana anterior. */
function describirCambio({ antes, cambio }: Avance): string {
  if (!antes) return 'nuevo';
  if (cambio === 0) return '=';
  return cambio > 0 ? `+${cambio}` : `−${-cambio}`;
}

/** Cómo queda registrada una semana terminada. */
function evaluarSemana(avances: Avance[]): { etiqueta: string; texto: string; subio: boolean } {
  const subidas = avances.filter((a) => a.cambio > 0);
  if (subidas.length > 0) {
    const total = subidas.reduce((suma, a) => suma + a.cambio, 0);
    return {
      etiqueta: 'Progreso',
      texto: `Subiste ${total} ${total === 1 ? 'repetición' : 'repeticiones'} en ${subidas.length} ${
        subidas.length === 1 ? 'ejercicio' : 'ejercicios'
      }.`,
      subio: true,
    };
  }
  let texto = 'Te mantuviste igual que la vez anterior.';
  if (avances.some((a) => a.cambio < 0)) texto = 'Esta semana bajaste repeticiones.';
  else if (avances.every((a) => a.antes === null)) texto = 'Primera semana: es tu punto de partida.';
  return { etiqueta: 'Monitoreo', texto, subio: false };
}

export function AvanceSemanal({ completadas }: { completadas: readonly RutinaCompletada[] }) {
  const { buscarRutina } = useRutinasUsuario();
  const hoy = fechaLocal(new Date());
  const deHoy = completadas.filter((c) => c.fecha === hoy);
  const estaSemana = inicioSemana(hoy);
  // Solo semanas terminadas. Vienen ordenadas, de la más reciente a la más antigua.
  const registrados = calcularAvances(completadas).filter((a) => a.semana < estaSemana);
  const semanas = [...new Set(registrados.map((a) => a.semana))];

  return (
    <>
      <ThemedText type="smallBold" themeColor="textSecondary">
        Hoy
      </ThemedText>
      {deHoy.length === 0 ? (
        <Tarjeta>
          <ThemedText type="small" themeColor="textSecondary">
            Cuando completes una rutina hoy, aquí verás las series y repeticiones que hiciste.
          </ThemedText>
        </Tarjeta>
      ) : (
        deHoy.map(({ sesionId, rutinaId, ejercicios }) => (
          <Tarjeta key={sesionId}>
            <ThemedText type="smallBold">
              {buscarRutina(rutinaId)?.titulo ?? 'Rutina eliminada'}
            </ThemedText>
            {ejercicios ? (
              <TablaHoy ejercicios={ejercicios} />
            ) : (
              <ThemedText type="small" themeColor="textSecondary">
                De este entrenamiento no se guardaron las series ni las repeticiones.
              </ThemedText>
            )}
          </Tarjeta>
        ))
      )}

      <ThemedText type="smallBold" themeColor="textSecondary">
        Registro semanal
      </ThemedText>
      <Tarjeta>
        <ThemedText type="small" themeColor="textSecondary">
          La semana actual ({describirSemana(estaSemana)}) se registra aquí cuando termine el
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
  const { etiqueta, texto, subio } = evaluarSemana(avances);
  const colorCambio = (cambio: number) =>
    cambio > 0 ? theme.accent : cambio < 0 ? theme.peligro : theme.textSecondary;

  return (
    <Tarjeta>
      <View>
        <View style={styles.cabecera}>
          <ThemedText type="smallBold" style={styles.nombre}>
            {describirSemana(semana)}
          </ThemedText>
          <View
            style={[
              styles.etiqueta,
              { backgroundColor: subio ? theme.accentFill : theme.backgroundSelected },
            ]}>
            <ThemedText
              type="smallBold"
              style={{ color: subio ? theme.onAccent : theme.textSecondary }}>
              {etiqueta}
            </ThemedText>
          </View>
        </View>
        <ThemedText type="small" style={{ color: subio ? theme.accent : theme.textSecondary }}>
          {texto}
        </ThemedText>
      </View>
      <View>
        <Titulos columnas={['Ejercicio', 'Antes', 'Ahora', 'Reps']} />
        {avances.map((avance) => (
          <View key={avance.clave} style={[styles.fila, { borderColor: theme.backgroundSelected }]}>
            <ThemedText type="small" style={styles.nombre}>
              {avance.nombre}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.dato}>
              {describirMarca(avance.antes)}
            </ThemedText>
            <ThemedText type="small" style={styles.dato}>
              {describirMarca(avance.ahora)}
            </ThemedText>
            <ThemedText
              type="smallBold"
              style={[styles.dato, { color: colorCambio(avance.cambio) }]}>
              {describirCambio(avance)}
            </ThemedText>
          </View>
        ))}
      </View>
    </Tarjeta>
  );
}

/** Lo hecho hoy: series, repeticiones de cada una y total. El cardio, en minutos. */
function TablaHoy({ ejercicios }: { ejercicios: EjercicioRutina[] }) {
  const theme = useTheme();
  return (
    <View>
      <Titulos columnas={['Ejercicio', 'Series', 'Reps', 'Total']} />
      {ejercicios.map(({ nombre, objetivo }, indice) => {
        const datos =
          objetivo.tipo === 'repeticiones'
            ? [
                objetivo.series,
                objetivo.repeticiones.min,
                objetivo.series * objetivo.repeticiones.min,
              ]
            : ['—', '—', describirObjetivoCorto(objetivo) ?? '—'];
        return (
          <View
            key={`${indice}-${nombre}`}
            style={[styles.fila, { borderColor: theme.backgroundSelected }]}>
            <ThemedText type="small" style={styles.nombre}>
              {nombre}
            </ThemedText>
            {datos.map((dato, i) => (
              <ThemedText key={i} type={i === 2 ? 'smallBold' : 'small'} style={styles.dato}>
                {dato}
              </ThemedText>
            ))}
          </View>
        );
      })}
    </View>
  );
}

/** Primera fila de una tabla: el nombre ocupa el espacio libre; los datos, un ancho fijo. */
function Titulos({ columnas }: { columnas: string[] }) {
  const theme = useTheme();
  return (
    <View style={[styles.fila, { borderColor: theme.backgroundSelected }]}>
      {columnas.map((titulo, i) => (
        <ThemedText
          key={titulo}
          type="small"
          themeColor="textSecondary"
          style={i === 0 ? styles.nombre : styles.dato}>
          {titulo}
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
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    borderBottomWidth: 1,
  },
  nombre: {
    flex: 1,
  },
  dato: {
    width: 50,
    textAlign: 'center',
  },
});
