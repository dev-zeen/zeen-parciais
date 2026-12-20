import { useQuery } from '@tanstack/react-query';

import { gameApi } from '@/src/features/game';

const HOUR = 60 * 60 * 1000;
const FIVE_MINUTES = 5 * 60 * 1000;

/**
 * Zonas da classificação da temporada ativa. A chave inclui o campeonato e o ano, então,
 * quando o admin troca o campeonato, o app busca as zonas de novo na hora.
 */
export function useStandingZones(seasonKey: string | undefined) {
  return useQuery({
    queryKey: ['standing-zones', seasonKey],
    queryFn: () => gameApi.standingZones(),
    enabled: !!seasonKey,
    staleTime: (query) => (query.state.data?.zones.length ? HOUR : FIVE_MINUTES),
    refetchOnWindowFocus: true,
  });
}
