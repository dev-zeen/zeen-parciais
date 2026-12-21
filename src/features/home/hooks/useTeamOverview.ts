import { useMemo } from 'react';

import useMarketStatus from '@/hooks/useMarketStatus';
import useMyClub from '@/hooks/useMyClub';
import usePartialScore from '@/hooks/usePartialScore';
import { useGetScoredPlayers } from '@/queries/stats.query';

import { availableBalance, rankChange } from '../utils/dashboard';

export function useTeamOverview() {
  const { myClub, historyClub } = useMyClub();
  const { isMarketClose, marketStatus } = useMarketStatus();
  const currentRound = marketStatus?.rodada_atual;
  const {
    partialValorization,
    partialScore,
    totalPartialScore,
    playersHaveAlreadyPlayed,
    playersUpdated,
    captainId,
  } = usePartialScore({ teamId: myClub?.time.time_id as number });
  const { data: playerStats, dataUpdatedAt } = useGetScoredPlayers(isMarketClose);

  const history = useMemo(
    () => (historyClub ?? []).filter((entry) => entry.pontos !== null && entry.patrimonio !== null),
    [historyClub]
  );

  const lastClosedRound = useMemo(() => {
    const closed = history.filter((entry) => !currentRound || entry.rodada_id < currentRound);
    return closed[closed.length - 1] ?? null;
  }, [history, currentRound]);

  const chart = useMemo(() => {
    const last = history.slice(-5);
    return {
      points: last.map((entry) => entry.pontos ?? 0),
      labels: last.map((entry) => `R${entry.rodada_id}`),
    };
  }, [history]);

  const patrimony = myClub?.patrimonio ?? 0;
  const lineupCost = myClub?.valor_time ?? 0;
  const valorization = isMarketClose ? (partialValorization ?? 0) : 0;
  const championshipPoints = myClub?.pontos_campeonato ?? 0;
  const rank = myClub?.ranking?.atual.posicao || null;

  return {
    myClub,
    /** Mercado aberto: patrimônio atual e a variação da última rodada */
    market: {
      patrimony,
      variation: myClub?.variacao_patrimonio ?? 0,
      lineupCost,
      balance: availableBalance(patrimony, lineupCost),
    },
    /** Mercado fechado: parciais da rodada em andamento */
    live: {
      score: partialScore ?? 0,
      valorization,
      patrimony: patrimony + valorization,
      championshipPoints: isMarketClose ? (totalPartialScore ?? 0) : championshipPoints,
      played: playersHaveAlreadyPlayed ?? 0,
      /** Escalação efetiva (com substituições) e pontos de quem já entrou em campo */
      players: playersUpdated ?? myClub?.atletas ?? [],
      captainId: captainId || myClub?.capitao_id || null,
      playerStats: playerStats?.atletas ?? null,
      updatedAt: dataUpdatedAt || null,
    },
    championshipPoints,
    lastClosedRound,
    rank,
    rankChange: rankChange(rank, myClub?.ranking?.anterior.posicao),
    chart,
    playedRounds: history.length,
  };
}

export type TeamOverview = ReturnType<typeof useTeamOverview>;
