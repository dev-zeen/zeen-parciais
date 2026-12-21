import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { leaguesApi } from '../api/leaguesApi';
import type { LeagueEdit, LeagueFormat } from '../types';

export const leagueKeys = {
  all: ['fantasy-leagues'] as const,
  mine: ['fantasy-leagues', 'mine'] as const,
  detail: (id: number) => ['fantasy-leagues', 'detail', id] as const,
  ranking: (id: number, round?: number) => ['fantasy-leagues', 'ranking', id, round ?? 0] as const,
  standings: (id: number) => ['fantasy-leagues', 'standings', id] as const,
  fixtures: (id: number, round?: number) =>
    ['fantasy-leagues', 'fixtures', id, round ?? 0] as const,
  bracket: (id: number) => ['fantasy-leagues', 'bracket', id] as const,
  startPlan: (id: number, legs: number) => ['fantasy-leagues', 'start-plan', id, legs] as const,
  search: (q: string) => ['fantasy-leagues', 'search', q] as const,
  invitations: ['fantasy-leagues', 'invitations'] as const,
  requests: ['fantasy-leagues', 'requests'] as const,
};

export const useMyLeagues = (enabled: boolean) =>
  useQuery({ queryKey: leagueKeys.mine, queryFn: leaguesApi.mine, enabled });

export const useLeague = (id: number) =>
  useQuery({
    queryKey: leagueKeys.detail(id),
    queryFn: () => leaguesApi.league(id),
    enabled: id > 0,
  });

export const useLeagueRanking = (id: number, round?: number) =>
  useQuery({
    queryKey: leagueKeys.ranking(id, round),
    queryFn: () => leaguesApi.ranking(id, round),
    enabled: id > 0,
  });

export const useLeagueStandings = (id: number, enabled: boolean) =>
  useQuery({
    queryKey: leagueKeys.standings(id),
    queryFn: () => leaguesApi.standings(id),
    enabled: id > 0 && enabled,
  });

export const useLeagueFixtures = (id: number, enabled: boolean, round?: number) =>
  useQuery({
    queryKey: leagueKeys.fixtures(id, round),
    queryFn: () => leaguesApi.fixtures(id, round),
    enabled: id > 0 && enabled,
  });

export const useLeagueBracket = (id: number, enabled: boolean) =>
  useQuery({
    queryKey: leagueKeys.bracket(id),
    queryFn: () => leaguesApi.bracket(id),
    enabled: id > 0 && enabled,
  });

export const useLeagueStartPlan = (id: number, legs: number, enabled: boolean) =>
  useQuery({
    queryKey: leagueKeys.startPlan(id, legs),
    queryFn: () => leaguesApi.startPlan(id, legs),
    enabled,
  });

export const useLeagueSearch = (q: string) =>
  useQuery({
    queryKey: leagueKeys.search(q),
    queryFn: () => leaguesApi.search(q),
    enabled: q.trim().length >= 2,
  });

export const useMyInvitations = (enabled: boolean) =>
  useQuery({ queryKey: leagueKeys.invitations, queryFn: leaguesApi.invitations, enabled });

export const useMyJoinRequests = (enabled: boolean) =>
  useQuery({ queryKey: leagueKeys.requests, queryFn: leaguesApi.myRequests, enabled });

function useLeagueMutation<TArgs, TResult>(run: (args: TArgs) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: leagueKeys.all }),
  });
}

export const useCreateLeague = () =>
  useLeagueMutation((args: { name: string; description: string; format: LeagueFormat }) =>
    leaguesApi.create(args.name, args.description, args.format)
  );

export const useLeagueActions = (id: number) => ({
  edit: useLeagueMutation((edit: LeagueEdit) => leaguesApi.edit(id, edit)),
  start: useLeagueMutation((legs?: number) => leaguesApi.start(id, legs)),
  remove: useLeagueMutation(() => leaguesApi.remove(id)),
  leave: useLeagueMutation(() => leaguesApi.leave(id)),
  removeMember: useLeagueMutation((handle: string) => leaguesApi.removeMember(id, handle)),
  transfer: useLeagueMutation((handle: string) => leaguesApi.transfer(id, handle)),
  invite: useLeagueMutation((invitee: string) => leaguesApi.invite(id, invitee)),
  revokeInvitation: useLeagueMutation((invitationId: number) =>
    leaguesApi.revokeInvitation(invitationId)
  ),
  approve: useLeagueMutation((requestId: number) => leaguesApi.approveRequest(requestId)),
  decline: useLeagueMutation((requestId: number) => leaguesApi.declineRequest(requestId)),
  requestToJoin: useLeagueMutation(() => leaguesApi.requestToJoin(id)),
});

export const useInvitationActions = () => ({
  accept: useLeagueMutation((id: number) => leaguesApi.acceptInvitation(id)),
  decline: useLeagueMutation((id: number) => leaguesApi.declineInvitation(id)),
  cancelRequest: useLeagueMutation((id: number) => leaguesApi.cancelRequest(id)),
});
