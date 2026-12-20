import { useQuery } from '@tanstack/react-query';

import { GET_APPRECIATIONS, GET_PLAYER_STATS_BY_ID, GET_POSITIONS } from '@/constants/QueryKeys';
import { APPRECIATIONS } from '@/constants/Keys';
import { Appreciations, PlayerHistoryStats, TopPlayer } from '@/models/Player';
import { GatoMestreAtletas, IPositions } from '@/models/Stats';
import { SCORED_PLAYERS_REFETCH_MS } from '@/queries/stats.query';
import {
  fetchAppreciations as fetchFantasyAppreciations,
  fetchHighlights,
  fetchPlayerHistory,
  getMarketBoard,
  POSITIONS,
} from '@/src/features/game';
import { onSaveStorage } from '@/utils/asyncStorage';

const HIGHLIGHTS_KEY = 'fantasy-highlights';

const selectTop = (data: TopPlayer[]) => data?.slice(0, 5);

export const useGetTopPlayers = (allowRequest?: boolean) =>
  useQuery<TopPlayer[]>({
    queryKey: [HIGHLIGHTS_KEY, 'starters'],
    queryFn: () => fetchHighlights('starters'),
    enabled: !!allowRequest,
    staleTime: 1000 * 60,
    select: selectTop,
  });

/**
 * Mais escalados da rodada por id (mesma consulta dos destaques da home, sem cortar
 * nos 5 primeiros). Serve para mostrar no mercado quem é "seguro" e quem é aposta.
 */
export const useGetMostSelected = (allowRequest?: boolean) =>
  useQuery<TopPlayer[], Error, Map<number, number>>({
    queryKey: [HIGHLIGHTS_KEY, 'starters'],
    queryFn: () => fetchHighlights('starters'),
    enabled: !!allowRequest,
    staleTime: 1000 * 60,
    select: selectMostSelected,
  });

const selectMostSelected = (data: TopPlayer[]) =>
  new Map((data ?? []).map((item) => [item.Atleta.atleta_id, item.escalacoes]));

export const useGetTopReservePlayers = (allowRequest?: boolean) =>
  useQuery<TopPlayer[]>({
    queryKey: [HIGHLIGHTS_KEY, 'reserves'],
    queryFn: () => fetchHighlights('reserves'),
    enabled: !!allowRequest,
    staleTime: 1000 * 60,
    select: selectTop,
  });

export const useGetTopCaptains = (allowRequest?: boolean) =>
  useQuery<TopPlayer[]>({
    queryKey: [HIGHLIGHTS_KEY, 'captains'],
    queryFn: () => fetchHighlights('captains'),
    enabled: !!allowRequest,
    staleTime: 1000 * 60,
    select: selectTop,
  });

export const useGetPositions = () =>
  useQuery<IPositions>({
    queryKey: [GET_POSITIONS],
    queryFn: () => Promise.resolve(POSITIONS),
    staleTime: Infinity,
  });

// Grava uma vez por resposta (no `select` rodava a cada render de cada observer).
const fetchAppreciations = async (): Promise<Appreciations> => {
  const data = await fetchFantasyAppreciations();
  if (data.atletas && Object.keys(data.atletas).length > 0) {
    onSaveStorage(APPRECIATIONS, data).catch(() => {});
  }
  return data;
};

/**
 * Valorização dos atletas na rodada. Com o mercado fechado, atualiza no mesmo ciclo
 * das parciais (30 s), em segundo plano, para o patrimônio parcial acompanhar os pontos.
 */
export const useGetAppreciations = (allowRequest: boolean, isMarketClose?: boolean) =>
  useQuery<Appreciations>({
    queryKey: [GET_APPRECIATIONS],
    queryFn: fetchAppreciations,
    enabled: !!allowRequest,
    refetchInterval: isMarketClose ? SCORED_PLAYERS_REFETCH_MS : false,
    refetchOnWindowFocus: !!isMarketClose,
  });

/**
 * Mínimo para valorizar de cada atleta, calculado pela nossa API no mercado.
 * As médias em casa e fora ainda não existem, então ficam vazias.
 */
export const useGetPlayerAnalytics = (allowRequest?: boolean) =>
  useQuery<GatoMestreAtletas>({
    queryKey: [HIGHLIGHTS_KEY, 'analytics'],
    queryFn: async () => {
      const board = await getMarketBoard();
      return Object.fromEntries(
        board.players.map((player) => [
          String(player.id),
          {
            scouts: { media: {}, mandante: {}, visitante: {} },
            minimos_para_valorizar: {},
            media_pontos_mandante: null,
            media_pontos_visitante: null,
            media_minutos_jogados: null,
            minutos_jogados: null,
            minimo_para_valorizar: player.minimumToAppreciate,
          },
        ])
      );
    },
    enabled: !!allowRequest,
    staleTime: 1000 * 60 * 5,
  });

export const useGetPlayerHistory = (playerId: number | null, allowRequest?: boolean) => {
  const url = GET_PLAYER_STATS_BY_ID.replace(':playerId', String(playerId ?? ''));

  return useQuery<PlayerHistoryStats>({
    queryKey: [url],
    queryFn: () => fetchPlayerHistory(playerId as number),
    enabled: !!playerId && !!allowRequest,
    staleTime: 1000 * 60 * 5,
  });
};
