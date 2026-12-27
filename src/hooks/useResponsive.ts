import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/styles/tokens';
import { responsiveLayout } from '@/utils/responsive';

/** Layout pela largura útil da janela; atualiza ao girar e ao redimensionar no iPad. */
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  return responsiveLayout(width - left - right, height);
}

/**
 * Folga no topo para os botões de fechar/minimizar que o iPadOS desenha sobre a janela e que
 * não entram na área segura. Todo iPad em tela cheia é "largo", então estreito é sempre janela;
 * na janela larga, a barra de abas no topo já empurra o conteúdo.
 */
export function useWindowControlsInset() {
  const { isWide } = useResponsive();
  return Platform.OS === 'ios' && Platform.isPad && !isWide ? spacing.xl : 0;
}
