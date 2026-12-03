import { UseQueryResult, useQueries, useQuery } from '@tanstack/react-query';

import { MATCHES_ACTUAL_ROUND, MATCHES_BY_ROUND } from '@/constants/Endpoits';
import { Matches } from '@/models/Matches';
import api from '@/services/api';

/**
 * Partidas da rodada atual. Com o mercado fechado o placar muda durante os jogos.
 * Cada atualização das parciais (30 s) já busca estas partidas de novo
 * (queries/stats.query.ts), o que reinicia o intervalo abaixo; ele só dispara
 * quando as parciais não estão sendo atualizadas. Também atualiza ao voltar ao app.
 */
export const useGetMatchs = (isMarketClose?: boolean) =>
  useQuery<Matches>({
    queryKey: [MATCHES_ACTUAL_ROUND],
    queryFn: () => api.get<Matches>(MATCHES_ACTUAL_ROUND).then((r) => r.data),
    refetchInterval: isMarketClose ? 1000 * 30 : false,
    refetchOnWindowFocus: !!isMarketClose,
  });

// Fora do hook: referência estável, então o resultado só muda quando os dados mudam.
const combineRounds = (results: UseQueryResult<Matches>[]) => ({
  data: results.map((result) => result.data).filter((data): data is Matches => !!data),
  isLoading: results.some((result) => result.isLoading),
  isError: results.some((result) => result.isError),
  refetch: () => Promise.all(results.map((result) => result.refetch())),
});

/**
 * Partidas de várias rodadas (calendário). O calendário muda pouco, então fica
 * uma hora em cache.
 */
export const useGetMatchesByRounds = (rounds: number[]) =>
  useQueries({
    queries: rounds.map((round) => {
      const url = MATCHES_BY_ROUND.replace(':round', String(round));
      return {
        queryKey: [url],
        queryFn: () => api.get<Matches>(url).then((r) => r.data),
        staleTime: 1000 * 60 * 60,
      };
    }),
    combine: combineRounds,
  });
