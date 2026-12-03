import { useQuery } from '@tanstack/react-query';

import {
  GET_APPRECIATIONS,
  GET_GATO_MESTRE_ATLETAS,
  GET_PLAYER_STATS_BY_ID,
  GET_POSITIONS,
  GET_TOP_PLAYERS,
  GET_TOP_RANKED_PLAYERS,
  GET_TOP_RESERVE_PLAYERS,
} from '@/constants/Endpoits';
import { APPRECIATIONS } from '@/constants/Keys';
import { Appreciations, PlayerHistoryStats, TopPlayer } from '@/models/Player';
import { GatoMestreAtletas, IPositions } from '@/models/Stats';
import { SCORED_PLAYERS_REFETCH_MS } from '@/queries/stats.query';
import api from '@/services/api';
import { onSaveStorage } from '@/utils/asyncStorage';

interface BestPlayers {
  capitaes: TopPlayer[];
  reservas: TopPlayer[];
  selecao: TopPlayer[];
}

export const useGetTopPlayers = (allowRequest?: boolean) =>
  useQuery<TopPlayer[]>({
    queryKey: [GET_TOP_RANKED_PLAYERS],
    queryFn: () => api.get<TopPlayer[]>(GET_TOP_RANKED_PLAYERS).then((r) => r.data),
    enabled: !!allowRequest,
    select: (data) => data?.slice(0, 5),
  });

/**
 * Mais escalados da rodada por id (mesma consulta dos destaques da home, sem cortar
 * nos 5 primeiros). Serve para mostrar no mercado quem é "seguro" e quem é aposta.
 */
export const useGetMostSelected = (allowRequest?: boolean) =>
  useQuery<TopPlayer[], Error, Map<number, number>>({
    queryKey: [GET_TOP_RANKED_PLAYERS],
    queryFn: () => api.get<TopPlayer[]>(GET_TOP_RANKED_PLAYERS).then((r) => r.data),
    enabled: !!allowRequest,
    select: selectMostSelected,
  });

const selectMostSelected = (data: TopPlayer[]) =>
  new Map((data ?? []).map((item) => [item.Atleta.atleta_id, item.escalacoes]));

export const useGetTopReservePlayers = (allowRequest?: boolean) =>
  useQuery<TopPlayer[]>({
    queryKey: [GET_TOP_RESERVE_PLAYERS],
    queryFn: () => api.get<TopPlayer[]>(GET_TOP_RESERVE_PLAYERS).then((r) => r.data),
    enabled: !!allowRequest,
    select: (data) => data?.slice(0, 5),
  });

export const useGetBestCaptainPlayers = (hasHighlights?: boolean, allowRequest?: boolean) =>
  useQuery<BestPlayers>({
    queryKey: [GET_TOP_PLAYERS],
    queryFn: () => api.get<BestPlayers>(GET_TOP_PLAYERS).then((r) => r.data),
    enabled: !!hasHighlights && !!allowRequest,
  });

export const useGetPositions = () =>
  useQuery<IPositions>({
    queryKey: [GET_POSITIONS],
    queryFn: () => api.get<IPositions>(GET_POSITIONS).then((r) => r.data),
  });

// Grava uma vez por resposta (no `select` rodava a cada render de cada observer).
const fetchAppreciations = async (): Promise<Appreciations> => {
  const { data } = await api.get<Appreciations>(GET_APPRECIATIONS);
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
 * Recurso PRO do Cartola. Rota opcional: um 401 aqui (ex.: usuário sem PRO) não deve
 * encerrar a sessão; as telas só mostram os dados quando eles existem.
 */
export const useGetGatoMestreAtletas = (allowRequest?: boolean) =>
  useQuery<GatoMestreAtletas>({
    queryKey: [GET_GATO_MESTRE_ATLETAS],
    queryFn: () =>
      api
        .get<GatoMestreAtletas>(GET_GATO_MESTRE_ATLETAS, { optionalAuth: true })
        .then((r) => r.data),
    enabled: !!allowRequest,
    retry: 0,
    staleTime: 1000 * 60 * 5,
  });

export const useGetPlayerHistory = (playerId: number | null, allowRequest?: boolean) => {
  const url = GET_PLAYER_STATS_BY_ID.replace(':playerId', String(playerId ?? ''));

  return useQuery<PlayerHistoryStats>({
    queryKey: [url],
    queryFn: () => api.get<PlayerHistoryStats>(url).then((r) => r.data),
    enabled: !!playerId && !!allowRequest,
    staleTime: 1000 * 60 * 5,
  });
};
