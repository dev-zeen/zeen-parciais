import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import {
  GET_CLUB_BY_ID,
  GET_CLUB_BY_ID_AND_ROUND,
  GET_CLUB_HISTORY,
  GET_MATCH_SUBSTITUTIONS,
  GET_MATCH_SUBSTITUTIONS_BY_ROUND,
  GET_MY_CLUB,
} from '@/constants/QueryKeys';
import {
  FullClubInfo,
  Substitutions,
  TeamHistoryRound,
} from '@/models/Club';
import { SCORED_PLAYERS_REFETCH_MS } from '@/queries/stats.query';
import { fetchClub, fetchMyClub, fetchMyHistory, fetchSubstitutions, isTeamMissing, saveMyLineup } from '@/src/features/team';
import { SaveTeamPayload } from '@/utils/team';

interface SubstitutionsParams {
  id?: number | string;
  round?: number;
  requestWithRound?: boolean;
  /** Rodada em andamento: atualiza no mesmo ciclo das parciais (30 s). */
  live?: boolean;
}

export const useGetMyClub = (allowRequest?: boolean) =>
  useQuery<FullClubInfo>({
    queryKey: [GET_MY_CLUB],
    queryFn: fetchMyClub,
    enabled: !!allowRequest,
    retry: (count, error) => !isTeamMissing(error) && count < 2,
    select: (data) => {
      // Se não tem atletas (time não escalado), retorna dados com arrays vazios
      if (!data?.atletas) {
        return {
          ...data,
          atletas: [],
          reservas: [],
          capitao_id: data?.capitao_id ?? 0,
          esquema_id: data?.esquema_id ?? 4, // esquema default
        };
      }

      return {
        ...data,
        reservas:
          data?.reservas && data.reservas.length > 0
            ? data.reservas.sort((a, b) => a.posicao_id - b.posicao_id)
            : [],
        atletas: data.atletas.sort((a, b) => a.posicao_id - b.posicao_id),
      };
    },
  });

export const useGetClub = (id?: number | string, round?: number) => {
  const url = GET_CLUB_BY_ID.replace(':id', String(id));
  const urlWithRound = GET_CLUB_BY_ID_AND_ROUND.replace(':id', String(id)).replace(
    ':round',
    String(round)
  );
  const resolvedUrl = round ? urlWithRound : url;

  return useQuery<FullClubInfo>({
    queryKey: [resolvedUrl],
    queryFn: () => fetchClub(id as number | string, round),
    enabled: !!id,
    select: (data) => {
      // Se não tem atletas (time não escalado), retorna dados como vieram
      if (!data?.atletas) {
        return {
          ...data,
          atletas: [],
          reservas: [],
        };
      }

      return {
        ...data,
        reservas:
          data?.reservas && data.reservas.length > 0
            ? data.reservas.sort((a, b) => a.posicao_id - b.posicao_id)
            : [],
        atletas: data.atletas.sort((a, b) => a.posicao_id - b.posicao_id),
      };
    },
  });
};

export const useGetHistoricMyClub = (allowRequest: boolean) =>
  useQuery<TeamHistoryRound[]>({
    queryKey: [GET_CLUB_HISTORY],
    queryFn: fetchMyHistory,
    enabled: !!allowRequest,
  });

export const useGetMatchSubstitutions = ({ id, round, live }: SubstitutionsParams) => {
  const url = GET_MATCH_SUBSTITUTIONS.replace(':clubId', String(id));
  const urlWithRound = GET_MATCH_SUBSTITUTIONS_BY_ROUND.replace(':clubId', String(id)).replace(
    ':round',
    String(round)
  );
  const resolvedUrl = round ? urlWithRound : url;

  return useQuery<Substitutions[]>({
    queryKey: [resolvedUrl],
    queryFn: () => fetchSubstitutions(id as number | string, round),
    enabled: round ? !!id && !!round : !!id,
    refetchInterval: live ? SCORED_PLAYERS_REFETCH_MS : false,
  });
};

/**
 * Substituições da rodada em andamento de vários times (ex.: confrontos da Copa).
 * Usa a mesma chave de cache de useGetMatchSubstitutions, então um time já buscado em
 * outra tela não é buscado de novo. Só busca com `live` e só os ids passados.
 */
export const useGetTeamsSubstitutions = (ids: number[], live: boolean) =>
  useQueries({
    queries: ids.map((id) => {
      const url = GET_MATCH_SUBSTITUTIONS.replace(':clubId', String(id));
      return {
        queryKey: [url],
        queryFn: () => fetchSubstitutions(id),
        enabled: live && !!id,
        staleTime: SCORED_PLAYERS_REFETCH_MS,
        refetchInterval: live ? SCORED_PLAYERS_REFETCH_MS : (false as const),
        retry: 0,
      };
    }),
    // combine com structural sharing: o objeto só muda quando algum dado muda.
    combine: (results) => {
      const byTeamId: Record<number, Substitutions[] | undefined> = {};
      ids.forEach((id, i) => {
        byTeamId[id] = results[i]?.data;
      });
      return byTeamId;
    },
  });

interface SaveTeamCallbacks {
  onSuccess?: () => void;
  onError?: (error: AxiosError) => void;
}

export const useSaveTeam = (callbacks?: SaveTeamCallbacks) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SaveTeamPayload) => saveMyLineup(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [GET_MY_CLUB],
      });
      callbacks?.onSuccess?.();
    },
    onError: (error: AxiosError) => {
      callbacks?.onError?.(error);
    },
  });
};
