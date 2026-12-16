/**
 * MI RUTINA (ruta "/rutinas"): las rutinas que creó y guardó el usuario.
 * Cada una se puede comenzar (cualquier día) o eliminar. Quedan guardadas
 * en tu cuenta (sin cuenta son de prueba y se borran al recargar la app).
 *
 * Arriba está "Mi semana" (components/rutinas/mi-semana.tsx): qué rutina
 * toca cada día; Inicio la muestra como "Rutina de hoy". Cada rutina indica
 * en qué días toca (los días se eligen al crearla o en "Mi semana").
 * Una rutina con días asignados solo se puede empezar esos días: los demás,
 * su botón sale bloqueado ("Disponible el jueves"). Sin días, cualquier día.
 * El botón de arriba abre "Crear rutina" (también está en el menú lateral).
 * "Editar rutina" abre el mismo formulario con sus datos, para cambiar series,
 * repeticiones, descansos, días o ejercicios (rutinas/editar/[rutinaId].tsx).
 * El lápiz junto al nombre permite cambiarlo (components/rutinas/editar-nombre-rutina.tsx).
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EditarNombreRutina } from '@/components/rutinas/editar-nombre-rutina';
import { Boton } from '@/components/ui/boton';
import { BotonIcono } from '@/components/ui/boton-icono';
import { Pantalla } from '@/components/ui/pantalla';
import { Tarjeta } from '@/components/ui/tarjeta';
import { MiSemana } from '@/components/rutinas/mi-semana';
import { ThemedText } from '@/components/ui/themed-text';
import { Icono } from '@/components/ui/icono';
import { NOMBRE_DIA, NOMBRE_DIA_CORTO } from '@/constants/dias';
import { Radius, Spacing } from '@/constants/theme';
import { useCuenta } from '@/context/cuenta';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import { useTheme } from '@/hooks/use-theme';
import type { DiaSemana } from '@/types/rutina';
import {
  describirDescansos,
  describirObjetivo,
  diaDeLaSemana,
  diasHastaPermitido,
  diasPermitidos,
  puedeEmpezarseEl,
} from '@/utils/rutina';

/** Texto del botón bloqueado: "Disponible mañana" o "Disponible el jueves". */
function textoDisponible(dias: readonly DiaSemana[], hoy: Date): string {
  const faltan = diasHastaPermitido(dias, hoy);
  if (faltan === undefined) return 'No disponible';
  if (faltan === 1) return 'Disponible mañana';
  const fecha = new Date(hoy);
  fecha.setDate(fecha.getDate() + faltan);
  return `Disponible el ${NOMBRE_DIA[diaDeLaSemana(fecha)].toLowerCase()}`;
}

export default function MiRutinaScreen() {
  const theme = useTheme();
  const {
    rutinas,
    cargando,
    eliminarRutina,
    renombrarRutina,
    diasDe,
    errorGuardado,
    descartarError,
  } = useRutinasUsuario();
  // Id de la rutina cuyo nombre se está cambiando (solo una a la vez).
  const [editando, setEditando] = useState<string | null>(null);
  const { configurado, usuario } = useCuenta();
  const hoy = new Date();

  return (
    <Pantalla>
      {/* Sin sesión, todo es de prueba: se borra al recargar (ver almacen-local). */}
      {configurado && !usuario && (
        <Tarjeta>
          <ThemedText type="smallBold">No has iniciado sesión</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Las rutinas que crees ahora son de prueba: se borran al recargar la app. Inicia sesión
            en Mi cuenta para guardarlas.
          </ThemedText>
        </Tarjeta>
      )}
      {errorGuardado && (
        <Tarjeta variante="destacada">
          <ThemedText type="smallBold">{errorGuardado}</ThemedText>
          <Boton titulo="Entendido" variante="secundario" onPress={descartarError} />
        </Tarjeta>
      )}

      <Boton titulo="Crear rutina" icono="mas" onPress={() => router.push('/rutinas/nueva')} />

      {cargando ? (
        <ThemedText themeColor="textSecondary">Cargando tus rutinas…</ThemedText>
      ) : rutinas.length === 0 ? (
        <Tarjeta>
          <ThemedText type="smallBold">Todavía no tienes rutinas propias</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Crea una eligiendo ejercicios del catálogo y los días en que toca. Luego podrás
            organizar tu semana aquí.
          </ThemedText>
        </Tarjeta>
      ) : (
        <>
          <MiSemana />
          {rutinas.map((rutina) => {
            const dias = diasDe(rutina.id);
            const permitidos = diasPermitidos(rutina, dias);
            const hoyPuede = puedeEmpezarseEl(permitidos, hoy);
            return (
              <Tarjeta key={rutina.id}>
                <View style={styles.cabecera}>
                  {dias.length > 0 && (
                    <View style={[styles.marca, { backgroundColor: theme.accentFill }]}>
                      <Icono nombre="reloj" color={theme.onAccent} tamano={14} />
                      <ThemedText type="smallBold" style={{ color: theme.onAccent }}>
                        {dias.map((d) => NOMBRE_DIA_CORTO[d]).join(' · ')}
                      </ThemedText>
                    </View>
                  )}
                  {editando === rutina.id ? (
                    <EditarNombreRutina
                      nombreActual={rutina.titulo}
                      onCancelar={() => setEditando(null)}
                      onGuardar={(nombre) => {
                        renombrarRutina(rutina.id, nombre);
                        setEditando(null);
                      }}
                    />
                  ) : (
                    <View style={styles.filaTitulo}>
                      <ThemedText style={[styles.titulo, { color: '#FFFFFF' }]}>
                        {rutina.titulo}
                      </ThemedText>
                      <BotonIcono
                        icono="lapiz"
                        etiqueta={`Cambiar el nombre de ${rutina.titulo}`}
                        onPress={() => setEditando(rutina.id)}
                      />
                    </View>
                  )}
                  <ThemedText type="small" themeColor="textSecondary">
                    {rutina.ejercicios.length === 1
                      ? '1 ejercicio'
                      : `${rutina.ejercicios.length} ejercicios`}
                  </ThemedText>
                  {describirDescansos(rutina).map((texto) => (
                    <ThemedText key={texto} type="small" themeColor="textSecondary">
                      {texto}
                    </ThemedText>
                  ))}
                </View>

                <View style={styles.lista}>
                  {rutina.ejercicios.map((ejercicio, indice) => (
                    <View key={`${indice}-${ejercicio.nombre}`} style={styles.ejercicio}>
                      <ThemedText type="small" style={styles.nombre}>
                        {ejercicio.nombre}
                      </ThemedText>
                      <ThemedText type="small" style={{ color: theme.accent }}>
                        {describirObjetivo(ejercicio.objetivo)}
                      </ThemedText>
                    </View>
                  ))}
                </View>

                {hoyPuede ? (
                  <Boton
                    titulo="Comenzar rutina"
                    icono="play"
                    onPress={() =>
                      router.push({ pathname: '/sesion/[rutinaId]', params: { rutinaId: rutina.id } })
                    }
                  />
                ) : (
                  // Hoy no le toca: bloqueado hasta su día.
                  <Boton
                    titulo={textoDisponible(permitidos, hoy)}
                    icono="reloj"
                    variante="secundario"
                    deshabilitado
                  />
                )}
                <Boton
                  titulo="Editar rutina"
                  icono="lapiz"
                  variante="secundario"
                  onPress={() =>
                    router.push({
                      pathname: '/rutinas/editar/[rutinaId]',
                      params: { rutinaId: rutina.id },
                    })
                  }
                />
                <Boton
                  titulo="Eliminar"
                  icono="papelera"
                  variante="secundario"
                  onPress={() => eliminarRutina(rutina.id)}
                />
              </Tarjeta>
            );
          })}
        </>
      )}
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  cabecera: {
    gap: 2,
  },
  marca: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.one,
    borderRadius: Radius.chip,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    marginBottom: Spacing.one,
  },
  filaTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  titulo: {
    flex: 1,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 800,
  },
  lista: {
    gap: Spacing.two,
  },
  ejercicio: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  nombre: {
    flex: 1,
  },
});
