import { useMemo } from 'react';

import useMarketStatus from '@/hooks/useMarketStatus';
import useMyClub from '@/hooks/useMyClub';
import usePartialScore from '@/hooks/usePartialScore';

export type OverviewStat = { label: string; value: number; variation: number; money?: boolean };

export function useTeamOverview() {
  const { myClub, historyClub } = useMyClub();
  const { isMarketClose, marketStatus } = useMarketStatus();
  const currentRound = marketStatus?.rodada_atual;
  const { partialValorization, partialScore } = usePartialScore({
    teamId: myClub?.time.time_id as number,
  });

  const history = useMemo(
    () => (historyClub ?? []).filter((entry) => entry.pontos !== null && entry.patrimonio !== null),
    [historyClub]
  );

  const lastClosedRound = useMemo(() => {
    const closed = history.filter((entry) => !currentRound || entry.rodada_id < currentRound);
    return closed[closed.length - 1];
  }, [history, currentRound]);

  const stats = useMemo<OverviewStat[]>(() => {
    if (!myClub) return [];
    return [
      {
        label: 'Patrimônio',
        value: (myClub.patrimonio ?? 0) + (isMarketClose ? (partialValorization ?? 0) : 0),
        variation: isMarketClose ? (partialValorization ?? 0) : (myClub.variacao_patrimonio ?? 0),
        money: true,
      },
      isMarketClose
        ? { label: 'Parcial', value: partialScore ?? 0, variation: 0 }
        : { label: 'Última rodada', value: lastClosedRound?.pontos ?? 0, variation: 0 },
      { label: 'Campeonato', value: myClub.pontos_campeonato ?? 0, variation: 0 },
    ];
  }, [myClub, isMarketClose, partialValorization, partialScore, lastClosedRound]);

  const chart = useMemo(() => {
    const last = history.slice(-5);
    return {
      points: last.map((entry) => entry.pontos ?? 0),
      labels: last.map((entry) => `R${entry.rodada_id}`),
    };
  }, [history]);

  const rank = myClub?.ranking?.atual.posicao || null;

  return { myClub, stats, rank, chart, playedRounds: history.length };
}
