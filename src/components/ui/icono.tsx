/**
 * Íconos de la app. Cada nombre propio ('menu', 'luna'...) se traduce al
 * símbolo nativo de cada plataforma: SF Symbols en iOS y Material Symbols
 * en Android y web. Así el resto del código no depende de esos nombres.
 */
import { SymbolView } from 'expo-symbols';
import type { ColorValue } from 'react-native';

const ICONOS = {
  menu: { ios: 'line.3.horizontal', android: 'menu', web: 'menu' },
  cerrar: { ios: 'xmark', android: 'close', web: 'close' },
  luna: { ios: 'moon.fill', android: 'dark_mode', web: 'dark_mode' },
  sol: { ios: 'sun.max.fill', android: 'light_mode', web: 'light_mode' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  play: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  flecha: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  reloj: { ios: 'timer', android: 'timer', web: 'timer' },
} as const;

export type NombreIcono = keyof typeof ICONOS;

type IconoProps = {
  nombre: NombreIcono;
  color: ColorValue;
  tamano?: number;
};

export function Icono({ nombre, color, tamano = 20 }: IconoProps) {
  return <SymbolView name={ICONOS[nombre]} tintColor={color} size={tamano} />;
}
