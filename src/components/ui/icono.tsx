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
  flechaAbajo: { ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' },
  reloj: { ios: 'timer', android: 'timer', web: 'timer' },
  mas: { ios: 'plus', android: 'add', web: 'add' },
  menos: { ios: 'minus', android: 'remove', web: 'remove' },
  buscar: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  papelera: { ios: 'trash', android: 'delete', web: 'delete' },
  lapiz: { ios: 'pencil', android: 'edit', web: 'edit' },
  candado: { ios: 'lock.fill', android: 'lock', web: 'lock' },
  estrella: { ios: 'star.fill', android: 'star', web: 'star' },
  corona: { ios: 'crown.fill', android: 'workspace_premium', web: 'workspace_premium' },
  rayo: { ios: 'bolt.fill', android: 'bolt', web: 'bolt' },
  correo: { ios: 'envelope', android: 'mail', web: 'mail' },
  persona: { ios: 'person', android: 'person', web: 'person' },
  ojo: { ios: 'eye', android: 'visibility', web: 'visibility' },
  ojoTachado: { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' },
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
