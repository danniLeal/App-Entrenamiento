/**
 * CREAR RUTINA (ruta "/rutinas/nueva").
 *
 * Tiene dos vistas dentro de la misma pantalla:
 * 1. Formulario: nombre de la rutina y lista de ejercicios elegidos, cada uno
 *    con sus series y repeticiones (botones − y +).
 * 2. Catálogo: al pulsar "Añadir ejercicios" se muestra el catálogo con
 *    casillas. "Listo" (si hay elegidos) o la flecha de atrás vuelven al formulario.
 *
 * Al guardar, se abre "Mi rutina" con la rutina guardada (en memoria por ahora).
 */
import { router, usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CatalogoEjercicios } from '@/components/ejercicios/catalogo-ejercicios';
import { Boton } from '@/components/ui/boton';
import { BotonIcono } from '@/components/ui/boton-icono';
import { CampoTexto } from '@/components/ui/campo-texto';
import { Contador } from '@/components/ui/contador';
import { Pantalla } from '@/components/ui/pantalla';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import type { EjercicioCatalogo } from '@/types/ejercicio';

/** Valores con los que empieza cada ejercicio añadido. */
const SERIES_INICIALES = 3;
const REPETICIONES_INICIALES = 10;

interface EjercicioElegido {
  ejercicio: EjercicioCatalogo;
  series: number;
  repeticiones: number;
}

export default function CrearRutinaScreen() {
  const { crearRutina } = useRutinasUsuario();
  const [titulo, setTitulo] = useState('');
  const [elegidos, setElegidos] = useState<EjercicioElegido[]>([]);
  const [eligiendo, setEligiendo] = useState(false);

  // En el catálogo, la flecha de atrás (o el botón atrás del teléfono) vuelve
  // al formulario en vez de salir de la pantalla y perder lo escrito.
  usePreventRemove(eligiendo, () => setEligiendo(false));

  const idsElegidos = new Set(elegidos.map((e) => e.ejercicio.id));

  /** Marca o desmarca un ejercicio del catálogo. */
  const alternar = (ejercicio: EjercicioCatalogo) => {
    setElegidos((actuales) =>
      actuales.some((e) => e.ejercicio.id === ejercicio.id)
        ? actuales.filter((e) => e.ejercicio.id !== ejercicio.id)
        : [...actuales, { ejercicio, series: SERIES_INICIALES, repeticiones: REPETICIONES_INICIALES }],
    );
  };

  /** Cambia las series o repeticiones de un ejercicio de la lista. */
  const actualizar = (id: string, cambios: Partial<Omit<EjercicioElegido, 'ejercicio'>>) => {
    setElegidos((actuales) =>
      actuales.map((e) => (e.ejercicio.id === id ? { ...e, ...cambios } : e)),
    );
  };

  const faltaNombre = titulo.trim() === '';
  const faltanEjercicios = elegidos.length === 0;

  const guardar = () => {
    crearRutina({
      titulo,
      ejercicios: elegidos.map(({ ejercicio, series, repeticiones }) => ({
        nombre: ejercicio.nombre,
        ejercicioId: ejercicio.id,
        objetivo: {
          tipo: 'repeticiones',
          series,
          repeticiones: { min: repeticiones, max: repeticiones },
        },
      })),
    });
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

      <ThemedText type="smallBold">
        Ejercicios {elegidos.length > 0 && `(${elegidos.length})`}
      </ThemedText>

      {elegidos.map(({ ejercicio, series, repeticiones }, indice) => (
        <Tarjeta key={ejercicio.id}>
          <View style={styles.cabecera}>
            <ThemedText type="smallBold" style={styles.nombre}>
              {indice + 1}. {ejercicio.nombre}
            </ThemedText>
            <BotonIcono
              icono="cerrar"
              etiqueta={`Quitar ${ejercicio.nombre}`}
              onPress={() => alternar(ejercicio)}
            />
          </View>
          <View style={styles.contadores}>
            <Contador
              etiqueta="Series"
              valor={series}
              min={1}
              max={10}
              onCambiar={(valor) => actualizar(ejercicio.id, { series: valor })}
            />
            <Contador
              etiqueta="Repeticiones"
              valor={repeticiones}
              min={1}
              max={50}
              onCambiar={(valor) => actualizar(ejercicio.id, { repeticiones: valor })}
            />
          </View>
        </Tarjeta>
      ))}

      <Boton
        titulo="Añadir ejercicios"
        icono="mas"
        variante="secundario"
        onPress={() => setEligiendo(true)}
      />

      {/* Explica por qué no se puede guardar todavía. */}
      {(faltaNombre || faltanEjercicios) && (
        <ThemedText type="small" themeColor="textSecondary">
          {faltaNombre && faltanEjercicios
            ? 'Ponle un nombre y añade al menos un ejercicio para guardarla.'
            : faltaNombre
              ? 'Ponle un nombre para guardarla.'
              : 'Añade al menos un ejercicio para guardarla.'}
        </ThemedText>
      )}
      <Boton
        titulo="Guardar rutina"
        icono="check"
        deshabilitado={faltaNombre || faltanEjercicios}
        onPress={guardar}
      />
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  campo: {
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
  contadores: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.four,
  },
});
