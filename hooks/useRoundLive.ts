import { Platform } from 'react-native';

import { MARKET_STATUS_NAME } from '@/constants/Market';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useGetMyClub } from '@/queries/club.query';

/** iOS 26+: as parciais ao vivo vão no acessório nativo da barra de abas (Liquid Glass). */
export const USES_NATIVE_BOTTOM_ACCESSORY =
  Platform.OS === 'ios' && parseInt(String(Platform.Version), 10) >= 26;

/** Altura do destaque flutuante de parciais (Android e iOS anterior ao 26). */
export const LIVE_PARTIAL_FLOATING_HEIGHT = 56;

/**
 * Rodada em andamento: mercado fechado e usuário com time escalado.
 * Só lê consultas que o app já mantém (status do mercado e meu time), então é barato
 * chamar em vários lugares.
 */
export function useRoundLive() {
  const { marketStatus, allowRequest } = useMarketStatus();
  const { data: myClub } = useGetMyClub(allowRequest);

  const isRoundLive =
    !!allowRequest &&
    marketStatus?.status_mercado === MARKET_STATUS_NAME.FECHADO &&
    (myClub?.atletas?.length ?? 0) > 0;

  return { isRoundLive, myClub, round: marketStatus?.rodada_atual };
}
