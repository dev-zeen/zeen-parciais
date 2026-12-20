import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Altura da barra de abas flutuante do iOS 26+ (Liquid Glass) acima da área segura.
 * Medido no simulador (iPhone 18 Pro, iOS 27): o topo da barra fica a 84pt do fim da
 * tela, dos quais 34pt são a área segura inferior.
 */
const IOS_TAB_BAR_HEIGHT = 50;

/**
 * Dentro de uma aba nativa, a área segura inferior do iOS já inclui a barra de abas
 * (83pt no iPhone 18 Pro). Só no primeiro render ela ainda vem sem a barra (34pt).
 * Valores acima deste limite já contêm a barra; abaixo, somamos a altura dela.
 */
const INSET_INCLUDES_TAB_BAR = 45;

/** Folga entre o último item da lista e o topo da barra de abas. */
const CONTENT_END_SPACING = 10;

/**
 * Quanto a barra de abas cobre do fim da tela, sem contar o cartão de parciais ao vivo.
 * Telas sem login (como a de entrar) usam só isto.
 */
export function useTabBarOverlap() {
  const { bottom } = useSafeAreaInsets();
  const overlap =
    Platform.OS !== 'ios'
      ? 0
      : Platform.isPad
        ? bottom
        : bottom >= INSET_INCLUDES_TAB_BAR
          ? bottom
          : bottom + IOS_TAB_BAR_HEIGHT;
  return { overlap, contentBottom: overlap + CONTENT_END_SPACING };
}

export { CONTENT_END_SPACING };
