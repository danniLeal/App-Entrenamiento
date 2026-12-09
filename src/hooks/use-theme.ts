/**
 * Devuelve los colores del tema activo (claro u oscuro), respetando la
 * preferencia elegida por el usuario en el menú lateral.
 */
import { Colors } from '@/constants/theme';
import { usePreferenciaTema } from '@/context/preferencia-tema';

export function useTheme() {
  const { esquema } = usePreferenciaTema();
  return Colors[esquema];
}
