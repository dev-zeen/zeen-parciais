import { useMemo } from 'react';

import useMyClub from '@/hooks/useMyClub';
import { buildSeasonStats } from '@/utils/profileStats';

export type ProfileStat = {
  label: string;
  value: string;
  caption?: string;
  tone?: 'successText' | 'dangerText';
};

export function useProfileOverview() {
  const { myClub, historyClub } = useMyClub();
  const season = useMemo(() => buildSeasonStats(historyClub), [historyClub]);

  const stats = useMemo<ProfileStat[]>(() => {
    const points = (value?: number) =>
      value === undefined
        ? '—'
        : value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return [
      { label: 'Rodadas jogadas', value: String(season.roundsPlayed) },
      {
        label: 'Média por rodada',
        value: points(season.roundsPlayed ? season.average : undefined),
        caption: 'pts',
      },
      {
        label: 'Maior pontuação',
        value: points(season.highest?.pontos),
        caption: season.highest ? `Rodada ${season.highest.rodada_id}` : undefined,
        tone: season.highest ? 'successText' : undefined,
      },
      {
        label: 'Menor pontuação',
        value: points(season.lowest?.pontos),
        caption: season.lowest ? `Rodada ${season.lowest.rodada_id}` : undefined,
        tone: season.lowest && season.lowest.pontos < 0 ? 'dangerText' : undefined,
      },
    ];
  }, [season]);

  const ranking = useMemo(() => {
    if (!myClub?.ranking) return null;
    const position = myClub.ranking.atual.posicao;
    if (!position) return null;
    const variation = myClub.ranking.anterior.posicao - position;
    return { position, variation };
  }, [myClub]);

  const leagues = {
    classic: myClub?.total_ligas ?? 0,
    knockout: myClub?.total_ligas_matamata ?? 0,
  };

  return { stats, ranking, leagues, consistency: season.consistency };
}
