import { useQuery } from '@tanstack/react-query';

import {
  GET_NATIONAL_CHAMPIONS,
  GET_SEASON_AVERAGES,
  GET_SEASON_PLAYER_STATS,
  GET_SEASON_RANKING,
  GET_SEASON_SUBSTITUTIONS,
} from '@/constants/Endpoits';
import {
  NationalChampions,
  SeasonAverageRound,
  SeasonPlayerStats,
  SeasonRanking,
  SeasonSubstitutions,
} from '@/models/Season';
import api from '@/services/api';

// Dados fechados da temporada: não mudam depois do `game_over`.
const SEASON_STALE_MS = 1000 * 60 * 60;

/** Busca um resumo do fim de temporada; só com a temporada encerrada (`enabled`). */
const useSeasonQuery = <T>(url: string, enabled: boolean) =>
  useQuery<T | null>({
    queryKey: [url],
    // 204 (sem conteúdo) vira null, como o resto das telas espera
    queryFn: () => api.get<T>(url).then((r) => r.data || null),
    enabled,
    staleTime: SEASON_STALE_MS,
  });

export const useGetSeasonAverages = (enabled: boolean) =>
  useSeasonQuery<SeasonAverageRound[]>(GET_SEASON_AVERAGES, enabled);

export const useGetSeasonRanking = (enabled: boolean) =>
  useSeasonQuery<SeasonRanking>(GET_SEASON_RANKING, enabled);

export const useGetSeasonSubstitutions = (enabled: boolean) =>
  useSeasonQuery<SeasonSubstitutions>(GET_SEASON_SUBSTITUTIONS, enabled);

export const useGetSeasonPlayerStats = (enabled: boolean) =>
  useSeasonQuery<SeasonPlayerStats>(GET_SEASON_PLAYER_STATS, enabled);

export const useGetNationalChampions = (enabled: boolean) =>
  useSeasonQuery<NationalChampions>(GET_NATIONAL_CHAMPIONS, enabled);
