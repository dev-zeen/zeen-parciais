import useMarketStatus from '@/hooks/useMarketStatus';
import { useGetMatchs } from '@/queries/matches.query';
import { hasMatchInProgress } from '@/utils/match';

/**
 * Partidas da rodada em andamento agora, pelo status de cada partida (não pela fase da
 * rodada nem por horário). Reusa a consulta de partidas da rodada, que já é atualizada
 * a cada 30 s com o mercado fechado, então não cria requisição nem polling novos.
 * Sem dados (carregando ou erro sem resposta anterior) conta como sem jogos.
 */
export function useHasLiveMatches() {
  const { isMarketClose } = useMarketStatus();
  const { data: matches } = useGetMatchs(isMarketClose);
  return isMarketClose && hasMatchInProgress(matches);
}
