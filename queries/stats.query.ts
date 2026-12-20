import { QueryFunctionContext, useQuery } from '@tanstack/react-query';

import { GET_SCORED_PLAYERS, MATCHES_ACTUAL_ROUND } from '@/constants/QueryKeys';
import { CURRENT_STATS } from '@/constants/Keys';
import { Player, PlayerStats } from '@/models/Stats';
import { fetchScoredPlayers as fetchFantasyScoredPlayers } from '@/src/features/game';
import { onSaveStorage } from '@/utils/asyncStorage';

// Filtra e grava uma vez por resposta. No `select` (inline, um por observer) isso
// rodava a cada render de cada um dos componentes que usam as parciais.
// A cada parcial nova, busca também as partidas da rodada (placar e tabela ao vivo),
// no mesmo ciclo da barra de atualização. Só refaz as consultas em uso na tela.
const fetchScoredPlayers = async ({ client }: QueryFunctionContext): Promise<PlayerStats> => {
  const data = await fetchFantasyScoredPlayers();
  client
    .invalidateQueries({ queryKey: [MATCHES_ACTUAL_ROUND] }, { cancelRefetch: false })
    .catch(() => {});
  if (!data.atletas) return data;

  const atletas: { [id: number]: Player } = {};
  Object.keys(data.atletas).forEach((key) => {
    const player = data.atletas[key];
    if (player.entrou_em_campo) {
      atletas[parseInt(key, 10)] = { ...player, id: key };
    }
  });

  const filtered = { ...data, atletas };
  onSaveStorage(CURRENT_STATS, JSON.stringify(filtered)).catch(() => {});
  return filtered;
};

/** Intervalo de atualização das parciais com o mercado fechado. */
export const SCORED_PLAYERS_REFETCH_MS = 1000 * 30;

export const useGetScoredPlayers = (isMarketClose?: boolean) =>
  useQuery<PlayerStats>({
    queryKey: [GET_SCORED_PLAYERS],
    queryFn: fetchScoredPlayers,
    refetchInterval: isMarketClose ? SCORED_PLAYERS_REFETCH_MS : false,
    // Ao voltar para o app durante a rodada, atualiza as parciais na hora.
    refetchOnWindowFocus: !!isMarketClose,
  });
