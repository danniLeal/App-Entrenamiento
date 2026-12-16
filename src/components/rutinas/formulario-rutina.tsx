/**
 * Formulario de una rutina. Lo usan dos pantallas:
 * - Crear rutina ("/rutinas/nueva"): empieza vacío.
 * - Editar rutina ("/rutinas/editar/<id>"): con `rutina`, empieza con sus datos.
 *
 * Tiene dos vistas:
 * 1. Formulario: nombre de la rutina, días en que se va a hacer (opcional;
 *    si un día ya tenía otra rutina, pasa a tener esta) y lista de ejercicios
 *    elegidos, cada uno con sus series y repeticiones (botones − y +). Los de
 *    CARDIO (trote...) se configuran en minutos: en la sesión tendrán su
 *    temporizador con botón "Iniciar".
 *    Junto a ellos, sus DESCANSOS: entre series y al terminar el ejercicio.
 *    En pantalla se llaman "Descanso entre repeticiones" y "Descanso entre series".
 *    Empiezan sin elegir y hacen falta para guardar (solo los que se usan).
 * 2. Catálogo: al pulsar "Añadir ejercicios" se muestra el catálogo con
 *    casillas. "Listo" (si hay elegidos) o la flecha de atrás vuelven al formulario.
 *
 * Al guardar, se abre "Mi rutina" con la rutina guardada y su lugar en "Mi semana".
 */
import { router, usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { CatalogoEjercicios } from '@/components/ejercicios/catalogo-ejercicios';
import { CampoDescanso } from '@/components/rutinas/campo-descanso';
import { Boton } from '@/components/ui/boton';
import { BotonIcono } from '@/components/ui/boton-icono';
import { Chip } from '@/components/ui/chip';
import { CampoTexto } from '@/components/ui/campo-texto';
import { Contador } from '@/components/ui/contador';
import { Pantalla } from '@/components/ui/pantalla';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { NOMBRE_DIA, NOMBRE_DIA_CORTO, ORDEN_DIAS } from '@/constants/dias';
import { Spacing } from '@/constants/theme';
import { useRutinasUsuario, type NuevaRutina } from '@/context/rutinas-usuario';
import { useTheme } from '@/hooks/use-theme';
import type { EjercicioCatalogo } from '@/types/ejercicio';
import type { DiaSemana, EjercicioRutina, Rutina } from '@/types/rutina';
import { descansosDe } from '@/utils/rutina';

/** Valores con los que empieza cada ejercicio añadido. */
const SERIES_INICIALES = 3;
const REPETICIONES_INICIALES = 10;
/** Desde este ancho de pantalla, los descansos caben al lado de las series. */
const ANCHO_EN_FILA = 768;
/** Minutos con los que empieza un ejercicio de cardio. */
const MINUTOS_INICIALES = 20;

interface EjercicioElegido {
  /** Id del catálogo (o el nombre, si la rutina guardada no lo tiene). */
  id: string;
  nombre: string;
  /** Los de cardio (trote...) se miden en minutos, no en series y repeticiones. */
  porTiempo: boolean;
  /** Al editar: cómo estaba guardado, para no perder sus otros datos (nota...). */
  original?: EjercicioRutina;
  series: number;
  repeticiones: number;
  /** Solo para cardio: duración en minutos. */
  minutos: number;
  /** Descansos en segundos; null = el usuario aún no los ha elegido. */
  descansoSeries: number | null;
  descansoDespues: number | null;
}

/** Solo hay descanso entre series si tiene más de una. */
function usaDescansoSeries({ porTiempo, series }: EjercicioElegido): boolean {
  return !porTiempo && series > 1;
}

/**
 * Ejercicios de una rutina guardada, listos para editar. En las rutinas
 * antiguas sin descansos elegidos se muestran los que ya estaban usando.
 */
function desdeRutina({ ejercicios }: Rutina): EjercicioElegido[] {
  return ejercicios.map((original, indice) => {
    const { nombre, ejercicioId, objetivo } = original;
    const descansos = descansosDe(original);
    const series = objetivo.tipo === 'repeticiones' ? objetivo.series : SERIES_INICIALES;
    return {
      id: ejercicioId ?? nombre,
      nombre,
      porTiempo: objetivo.tipo === 'tiempo',
      original,
      series,
      repeticiones:
        objetivo.tipo === 'repeticiones' ? objetivo.repeticiones.min : REPETICIONES_INICIALES,
      minutos: objetivo.tipo === 'tiempo' ? objetivo.minutos : MINUTOS_INICIALES,
      // Los que no se usaban se quedan sin elegir: no se propone ningún tiempo.
      descansoSeries: objetivo.tipo === 'repeticiones' && series > 1 ? descansos.series : null,
      descansoDespues: indice < ejercicios.length - 1 ? descansos.despues : null,
    };
  });
}

type FormularioRutinaProps = {
  /** Rutina que se edita. Sin ella, se crea una nueva. */
  rutina?: Rutina;
};

export function FormularioRutina({ rutina }: FormularioRutinaProps) {
  const theme = useTheme();
  const enFila = useWindowDimensions().width >= ANCHO_EN_FILA;
  // Al lado de los descansos hay más alto libre: la etiqueta puede ir más arriba.
  const separacionEtiqueta = enFila ? Spacing.five : Spacing.four;
  const { crearRutina, actualizarRutina, rutinas, asignaciones, diasDe } = useRutinasUsuario();
  const [titulo, setTitulo] = useState(rutina?.titulo ?? '');
  const [dias, setDias] = useState<DiaSemana[]>(() => (rutina ? diasDe(rutina.id) : []));
  const [elegidos, setElegidos] = useState<EjercicioElegido[]>(() =>
    rutina ? desdeRutina(rutina) : [],
  );
  const [eligiendo, setEligiendo] = useState(false);

  // En el catálogo, la flecha de atrás (o el botón atrás del teléfono) vuelve
  // al formulario en vez de salir de la pantalla y perder lo escrito.
  usePreventRemove(eligiendo, () => setEligiendo(false));

  const idsElegidos = new Set(elegidos.map((e) => e.id));

  /** Marca o desmarca un ejercicio del catálogo. */
  const alternar = (ejercicio: EjercicioCatalogo) => {
    setElegidos((actuales) =>
      actuales.some((e) => e.id === ejercicio.id)
        ? actuales.filter((e) => e.id !== ejercicio.id)
        : [
            ...actuales,
            {
              id: ejercicio.id,
              nombre: ejercicio.nombre,
              porTiempo: ejercicio.categoria === 'cardio',
              series: SERIES_INICIALES,
              repeticiones: REPETICIONES_INICIALES,
              minutos: MINUTOS_INICIALES,
              descansoSeries: null,
              descansoDespues: null,
            },
          ],
    );
  };

  const quitar = (id: string) => setElegidos((actuales) => actuales.filter((e) => e.id !== id));

  /** Cambia las series, repeticiones, minutos o descansos de un ejercicio de la lista. */
  const actualizar = (id: string, cambios: Partial<Omit<EjercicioElegido, 'id'>>) => {
    setElegidos((actuales) =>
      actuales.map((e) => (e.id === id ? { ...e, ...cambios } : e)),
    );
  };

  /** Copia los descansos del primer ejercicio a los demás (luego se puede cambiar cualquiera). */
  const copiarDescansos = () => {
    setElegidos((actuales) =>
      actuales.map((e) => ({
        ...e,
        descansoSeries: actuales[0].descansoSeries ?? e.descansoSeries,
        descansoDespues: actuales[0].descansoDespues ?? e.descansoDespues,
      })),
    );
  };

  const alternarDia = (dia: DiaSemana) => {
    setDias((actuales) =>
      actuales.includes(dia) ? actuales.filter((d) => d !== dia) : [...actuales, dia],
    );
  };

  // Días elegidos que ya tienen otra rutina: se avisa de que se cambiarán.
  const ocupados = ORDEN_DIAS.filter(
    (dia) => dias.includes(dia) && asignaciones[dia] && asignaciones[dia] !== rutina?.id,
  ).map(
    (dia) => `${NOMBRE_DIA[dia]} (${rutinas.find((r) => r.id === asignaciones[dia])?.titulo})`,
  );

  const faltaNombre = titulo.trim() === '';
  const faltanEjercicios = elegidos.length === 0;
  // Cada descanso solo aparece (y es obligatorio) si se usa: el último
  // ejercicio no tiene otro detrás, así que no lleva "al terminar".
  const esUltimo = (indice: number) => indice === elegidos.length - 1;
  const faltaDescanso = (e: EjercicioElegido, indice: number) =>
    (usaDescansoSeries(e) && e.descansoSeries === null) ||
    (!esUltimo(indice) && e.descansoDespues === null);
  const sinDescanso = elegidos.flatMap((e, i) => (faltaDescanso(e, i) ? [i + 1] : []));

  // Lo que falta para poder guardar, en palabras.
  const pendientes = [
    faltaNombre && 'ponerle un nombre',
    faltanEjercicios && 'añadir al menos un ejercicio',
    sinDescanso.length > 0 &&
      `elegir los descansos ${sinDescanso.length === 1 ? 'del ejercicio' : 'de los ejercicios'} ${sinDescanso.join(', ')}`,
  ].filter((texto) => texto !== false);

  const guardar = () => {
    // El último no lleva descanso al terminar, pero en la sesión se puede hacer
    // antes que otros: para ese caso se guarda el del ejercicio anterior.
    const despuesDe = (indice: number) =>
      elegidos[esUltimo(indice) ? indice - 1 : indice]?.descansoDespues ?? null;
    const datos: NuevaRutina = {
      titulo,
      dias,
      ejercicios: elegidos.map((elegido, indice) => {
        const { id, nombre, original, series, repeticiones, minutos, descansoSeries } = elegido;
        const despues = despuesDe(indice);
        return {
          ...(original ?? { nombre, ejercicioId: id }),
          // Se quitan los descansos guardados: abajo van los de ahora.
          descansoSeriesSeg: undefined,
          descansoDespuesSeg: undefined,
          objetivo: elegido.porTiempo
            ? { tipo: 'tiempo', minutos }
            : {
                tipo: 'repeticiones',
                series,
                repeticiones: { min: repeticiones, max: repeticiones },
              },
          ...(usaDescansoSeries(elegido) &&
            descansoSeries !== null && { descansoSeriesSeg: descansoSeries }),
          ...(despues !== null && { descansoDespuesSeg: despues }),
        };
      }),
    };
    if (rutina) actualizarRutina(rutina.id, datos);
    else crearRutina(datos);
    // Lleva a "Mi rutina": vuelve a ella si ya estaba abierta debajo
    // o la abre en lugar de esta pantalla (si se entró desde el menú).
    router.dismissTo('/rutinas');
  };

  // Vista 2: el catálogo para elegir ejercicios.
  if (eligiendo) {
    return (
      <Pantalla>
        {elegidos.length > 0 && (
          <Boton
            titulo={`Listo · ${elegidos.length} ${elegidos.length === 1 ? 'elegido' : 'elegidos'}`}
            icono="check"
            onPress={() => setEligiendo(false)}
          />
        )}
        <CatalogoEjercicios onElegir={alternar} elegidos={idsElegidos} />
      </Pantalla>
    );
  }

  // Vista 1: el formulario.
  return (
    <Pantalla>
      <View style={styles.campo}>
        <ThemedText type="smallBold">Nombre de la rutina</ThemedText>
        <CampoTexto
          value={titulo}
          onChangeText={setTitulo}
          placeholder="Por ejemplo: Parque, tren superior"
          maxLength={40}
          accessibilityLabel="Nombre de la rutina"
        />
      </View>

      <View style={styles.campo}>
        <ThemedText type="smallBold">¿Qué días la vas a hacer?</ThemedText>
        <View style={styles.dias}>
          {ORDEN_DIAS.map((dia) => (
            <Chip
              key={dia}
              texto={NOMBRE_DIA_CORTO[dia]}
              seleccionado={dias.includes(dia)}
              onPress={() => alternarDia(dia)}
            />
          ))}
        </View>
        {ocupados.length > 0 && (
          <ThemedText type="small" themeColor="textSecondary">
            {ocupados.length === 1
              ? `Ese día ya tenía otra rutina y se cambiará por esta: ${ocupados[0]}.`
              : `Esos días ya tenían otra rutina y se cambiarán por esta: ${ocupados.join(', ')}.`}
          </ThemedText>
        )}
      </View>

      <ThemedText type="smallBold">
        Ejercicios {elegidos.length > 0 && `(${elegidos.length})`}
      </ThemedText>

      {elegidos.map((elegido, indice) => {
        const { id, nombre, series, repeticiones, minutos, descansoSeries, descansoDespues } =
          elegido;
        return (
          <Tarjeta key={id}>
            <View style={styles.cabecera}>
              <ThemedText type="smallBold" style={styles.nombre}>
                {indice + 1}. {nombre}
              </ThemedText>
              <BotonIcono
                icono="cerrar"
                etiqueta={`Quitar ${nombre}`}
                onPress={() => quitar(id)}
              />
            </View>
            <View style={enFila ? styles.zonasEnFila : styles.zonas}>
              <View style={[styles.contadores, !enFila && styles.repartidos]}>
                {elegido.porTiempo ? (
                  <Contador
                    separacion={separacionEtiqueta}
                    etiqueta="Minutos"
                    valor={minutos}
                    min={1}
                    max={120}
                    onCambiar={(valor) => actualizar(id, { minutos: valor })}
                  />
                ) : (
                  <>
                    <Contador
                      separacion={separacionEtiqueta}
                      etiqueta="Series"
                      valor={series}
                      min={1}
                      max={10}
                      onCambiar={(valor) => actualizar(id, { series: valor })}
                    />
                    <Contador
                      separacion={separacionEtiqueta}
                      etiqueta="Repeticiones"
                      valor={repeticiones}
                      min={1}
                      max={50}
                      onCambiar={(valor) => actualizar(id, { repeticiones: valor })}
                    />
                  </>
                )}
              </View>
              {/* Los descansos van aparte, al otro lado de una línea: vertical si
                  están al lado de las series, horizontal si quedan debajo. */}
              {(usaDescansoSeries(elegido) || !esUltimo(indice)) && (
                <View
                  style={[
                    styles.descansos,
                    enFila ? styles.lineaVertical : styles.lineaHorizontal,
                    !enFila && styles.repartidos,
                    { borderColor: theme.backgroundSelected },
                  ]}>
                  {usaDescansoSeries(elegido) && (
                    <CampoDescanso
                      etiqueta="Descanso entre repeticiones"
                      ejercicio={nombre}
                      valor={descansoSeries}
                      onCambiar={(valor) => actualizar(id, { descansoSeries: valor })}
                    />
                  )}
                  {!esUltimo(indice) && (
                    <CampoDescanso
                      etiqueta="Descanso entre series"
                      ejercicio={nombre}
                      valor={descansoDespues}
                      onCambiar={(valor) => actualizar(id, { descansoDespues: valor })}
                    />
                  )}
                </View>
              )}
            </View>
          </Tarjeta>
        );
      })}

      {/* Para no elegir los mismos tiempos en cada ejercicio. Se activa al
          completar los del primero, que son los que se copian. */}
      {elegidos.length > 1 && (
        <Boton
          titulo="Descansos del ejercicio 1 en todos"
          icono="reloj"
          variante="secundario"
          deshabilitado={faltaDescanso(elegidos[0], 0)}
          onPress={copiarDescansos}
        />
      )}

      <Boton
        titulo="Añadir ejercicios"
        icono="mas"
        variante="secundario"
        onPress={() => setEligiendo(true)}
      />

      {/* Explica por qué no se puede guardar todavía. */}
      {pendientes.length > 0 && (
        <ThemedText type="small" themeColor="textSecondary">
          Para guardarla falta: {pendientes.join(', ')}.
        </ThemedText>
      )}
      <Boton
        titulo={rutina ? 'Guardar cambios' : 'Guardar rutina'}
        icono="check"
        deshabilitado={pendientes.length > 0}
        onPress={guardar}
      />
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  campo: {
    gap: Spacing.two,
  },
  dias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  nombre: {
    flex: 1,
    fontSize: 16,
  },
  // Teléfono: todo centrado en la tarjeta, sin separarse demasiado en una tableta.
  zonas: {
    gap: Spacing.four,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  zonasEnFila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    // Los botones − + y los desplegables quedan a la misma altura.
    alignItems: 'flex-end',
  },
  lineaVertical: {
    // Ancho fijo: la línea queda en el mismo sitio en todas las tarjetas.
    width: 360,
    paddingLeft: Spacing.five,
    borderLeftWidth: 1.5,
  },
  lineaHorizontal: {
    paddingTop: Spacing.three,
    borderTopWidth: 1.5,
  },
  // Cada cosa, en el centro de su mitad: así los descansos quedan justo debajo
  // de Series y Repeticiones. Las dos filas necesitan el mismo columnGap.
  repartidos: {
    justifyContent: 'space-around',
    columnGap: Spacing.two,
  },
  contadores: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.four,
    rowGap: Spacing.three,
  },
  // Los dos descansos, uno a cada lado: se separan según el sitio que haya.
  descansos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: Spacing.two,
    rowGap: Spacing.three,
  },
});
