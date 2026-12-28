import { Feather } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

import { GAME_ICONS, type GameIconName } from './gameIcons';

export type AppIconName = keyof typeof Feather.glyphMap | GameIconName;

type AppIconProps = {
  name: AppIconName;
  size: number;
  color: string;
  /** Versão preenchida (ativo ou em destaque). Só nos ícones próprios; o Feather não tem. */
  filled?: boolean;
};

const isGameIcon = (name: AppIconName): name is GameIconName => name in GAME_ICONS;

/** Ícone da interface: os próprios do Fantasy BR (ligas e jogo) ou os do Feather, pelo nome. */
export function AppIcon({ name, size, color, filled = false }: AppIconProps) {
  if (!isGameIcon(name)) return <Feather name={name} size={size} color={color} />;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={GAME_ICONS[name][filled ? 'filled' : 'outline']} fill={color} />
    </Svg>
  );
}
