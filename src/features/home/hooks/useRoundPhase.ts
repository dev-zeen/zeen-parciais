import { useMemo } from 'react';

import { MARKET_STATUS_NAME } from '@/constants/Market';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useGetMatchs } from '@/queries/matches.query';

import { matchProgress, roundPhase } from '../utils/dashboard';

/**
 * Momento da rodada pelo status do mercado e pelo status real de cada partida. Reusa a
 * consulta de partidas da rodada (atualizada a cada 30 s com o mercado fechado), sem
 * requisição nova.
 */
export function useRoundPhase() {
  const { marketStatus, isMarketClose, isBallRolling } = useMarketStatus();
  const { data: matches } = useGetMatchs(isMarketClose);
  const progress = useMemo(() => matchProgress(matches?.partidas), [matches]);

  const phase = marketStatus
    ? roundPhase({
        isOpen: marketStatus.status_mercado === MARKET_STATUS_NAME.ABERTO,
        isUpdating: marketStatus.status_mercado === MARKET_STATUS_NAME.EM_ATUALIZACAO,
        progress,
        isBallRolling,
      })
    : null;

  return { phase, progress, matches: matches?.partidas };
}
