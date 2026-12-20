import { CONTENT_END_SPACING, useTabBarOverlap } from '@/hooks/useTabBarOverlap';
import {
  LIVE_PARTIAL_FLOATING_HEIGHT,
  USES_NATIVE_BOTTOM_ACCESSORY,
  useRoundLive,
} from '@/hooks/useRoundLive';

/**
 * Espaço que o conteúdo rolável precisa no final para não ficar sob a barra de abas.
 *
 * iOS: a barra flutua sobre o conteúdo (edge-to-edge), então todo scroll precisa
 * reservar a altura dela. As abas desligam o ajuste automático do sistema
 * (`disableAutomaticContentInsets` em app/(tabs)/_layout.tsx), que só atinge o
 * primeiro scroll de cada tela; aqui o espaço é explícito e vale para todos.
 * iPad: a barra fica no topo, então no fim só reservamos a área segura.
 * Android: a NavigationBar ocupa espaço próprio no layout e não sobrepõe o conteúdo.
 */
export function useTabBarSpacing() {
  const { isRoundLive } = useRoundLive();

  // Com a rodada em andamento, o cartão flutuante de parciais (Android / iOS < 26) cobre
  // o fim do conteúdo. No iOS 26+ o acessório nativo já entra na área segura.
  const livePartial =
    isRoundLive && !USES_NATIVE_BOTTOM_ACCESSORY ? LIVE_PARTIAL_FLOATING_HEIGHT + 8 : 0;

  const { overlap: tabBarOverlap } = useTabBarOverlap();
  const overlap = tabBarOverlap + livePartial;

  return {
    /** Quanto a barra de abas cobre do fim da tela */
    overlap,
    /**
     * `paddingBottom` para o `contentContainerStyle` de listas e scrolls: espaço neutro
     * da altura do container da barra de abas, mais uma pequena folga acima dela.
     */
    contentBottom: overlap + CONTENT_END_SPACING,
  };
}
