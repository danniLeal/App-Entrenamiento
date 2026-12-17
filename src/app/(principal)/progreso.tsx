/**
 * PROGRESO (ruta "/progreso"), desde el menú lateral.
 *
 * - Arriba, tu rango actual en grande con tu XP y la barra hacia el siguiente
 *   (la misma cabecera que la pantalla Rangos).
 * - Tres cifras: días entrenados (días distintos con alguna rutina
 *   completada), racha actual y rutinas completadas.
 * - Hoy: las series y repeticiones de lo que hiciste hoy.
 * - Dos tarjetas que abren sus propias pantallas: Historial (historial.tsx) y
 *   Comparación semanal (comparacion.tsx).
 * - El siguiente rango: su insignia (bloqueada hasta llegar), desde cuánta XP
 *   empieza y cuánta te falta. En el rango S, un mensaje de rango máximo.
 * - Un enlace a la pantalla Rangos para ver el camino completo.
 */
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CabeceraRangos } from '@/components/progreso/cabecera-rangos';
import { Hoy } from '@/components/progreso/hoy';
import { InsigniaRango } from '@/components/progreso/insignia-rango';
import { TarjetaEnlace } from '@/components/progreso/tarjeta-enlace';
import { Boton } from '@/components/ui/boton';
import { Icono, type NombreIcono } from '@/components/ui/icono';
import { Pantalla } from '@/components/ui/pantalla';
import { Tarjeta } from '@/components/ui/tarjeta';
import { ThemedText } from '@/components/ui/themed-text';
import { INSIGNIA_RANGO } from '@/constants/rangos';
import { Spacing } from '@/constants/theme';
import { useProgreso } from '@/context/progreso';
import { useRutinasUsuario } from '@/context/rutinas-usuario';
import { useTheme } from '@/hooks/use-theme';
import { describirDiasDelMes } from '@/utils/historial';
import { calcularRacha } from '@/utils/racha';
import { calcularProgresoRango } from '@/utils/rangos';
import { fechaLocal } from '@/utils/rutina';

/** 7000 → "7.000" */
function miles(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function ProgresoScreen() {
  const { xp, rutinasCompletadas, cargando } = useProgreso();
  const { plan, cargando: cargandoRutinas } = useRutinasUsuario();

  if (cargando || cargandoRutinas) {
    return (
      <Pantalla>
        <ThemedText themeColor="textSecondary">Cargando tu progreso…</ThemedText>
      </Pantalla>
    );
  }

  const hoy = fechaLocal(new Date());
  const fechas = rutinasCompletadas.map((r) => r.fecha);
  const diasEntrenados = new Set(fechas).size;
  const racha = calcularRacha(fechas, plan, new Date());
  const { siguiente, xpFaltante } = calcularProgresoRango(xp);

  return (
    <Pantalla>
      <CabeceraRangos xp={xp} />

      <View style={styles.cifras}>
        <Cifra icono="check" valor={diasEntrenados} etiqueta="Días entrenados" />
        <Cifra icono="rayo" valor={racha} etiqueta="Días de racha" />
        <Cifra icono="estrella" valor={miles(Math.floor(xp))} etiqueta="XP total" />
      </View>

      <Hoy completadas={rutinasCompletadas} hoy={hoy} />
      <TarjetaEnlace
        titulo="Historial"
        detalle={describirDiasDelMes(rutinasCompletadas, hoy)}
        ruta="/historial"
      />
      <TarjetaEnlace
        titulo="Comparación semanal"
        detalle="Tus series y repeticiones, semana a semana"
        ruta="/comparacion"
      />

      <ThemedText type="smallBold" themeColor="textSecondary">
        Siguiente rango
      </ThemedText>
      {siguiente ? (
        <Tarjeta style={styles.siguiente}>
          {/* Bloqueada: el color de un rango solo se descubre al llegar a él. */}
          <InsigniaRango rango={siguiente.id} tamano={72} bloqueado />
          <View style={styles.textosSiguiente}>
            <ThemedText type="smallBold">
              Rango {siguiente.id} · {INSIGNIA_RANGO[siguiente.id].nombre}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Empieza en {miles(siguiente.xpMinima)} XP
            </ThemedText>
            <ThemedText type="small">
              Te faltan <ThemedText type="smallBold">{miles(xpFaltante ?? 0)} XP</ThemedText>
            </ThemedText>
          </View>
        </Tarjeta>
      ) : (
        <Tarjeta>
          <ThemedText type="smallBold">Llegaste al rango máximo</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Eres Leyenda: no hay un rango más alto. Sigue sumando XP.
          </ThemedText>
        </Tarjeta>
      )}

      <Boton titulo="Ver todos los rangos" variante="secundario" onPress={() => router.push('/rangos')} />
    </Pantalla>
  );
}

function Cifra({ icono, valor, etiqueta }: { icono: NombreIcono; valor: number | string; etiqueta: string }) {
  const theme = useTheme();
  return (
    <Tarjeta style={styles.cifra}>
      <Icono nombre={icono} color={theme.accent} tamano={20} />
      <ThemedText style={styles.valorCifra}>{valor}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.etiquetaCifra}>
        {etiqueta}
      </ThemedText>
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  cifras: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  cifra: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
  },
  valorCifra: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: 800,
  },
  etiquetaCifra: {
    textAlign: 'center',
  },
  siguiente: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textosSiguiente: {
    flex: 1,
    gap: 2,
  },
});
