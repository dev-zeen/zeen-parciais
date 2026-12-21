import { fantasyApi } from '@/lib/http';

import type {
  Bracket,
  Fixture,
  Invitation,
  JoinRequest,
  League,
  LeagueEdit,
  LeagueFormat,
  LeagueStartPlan,
  LeagueSummary,
  RankingEntry,
  Standing,
} from '../types';

const base = (id: number) => `/v1/app/leagues/${id}`;

export const leaguesApi = {
  mine: async () => (await fantasyApi.get<LeagueSummary[]>('/v1/app/leagues')).data,
  search: async (q: string) =>
    (await fantasyApi.get<LeagueSummary[]>('/v1/app/leagues/search', { params: { q } })).data,
  league: async (id: number) => (await fantasyApi.get<League>(base(id))).data,
  create: async (name: string, description: string, format: LeagueFormat) =>
    (
      await fantasyApi.post<League>('/v1/app/leagues', {
        name,
        description: description || null,
        format,
      })
    ).data,
  edit: async (id: number, edit: LeagueEdit) =>
    (await fantasyApi.patch<League>(base(id), edit)).data,
  start: async (id: number, legs?: number) =>
    (await fantasyApi.post<League>(`${base(id)}/start`, legs ? { legs } : {})).data,
  startPlan: async (id: number, legs?: number) =>
    (
      await fantasyApi.get<LeagueStartPlan>(`${base(id)}/start-plan`, {
        params: legs ? { legs } : {},
      })
    ).data,
  remove: async (id: number) => {
    await fantasyApi.delete(base(id));
  },
  leave: async (id: number) => {
    await fantasyApi.post(`${base(id)}/leave`);
  },
  removeMember: async (id: number, handle: string) =>
    (await fantasyApi.delete<League>(`${base(id)}/members/${encodeURIComponent(handle)}`)).data,
  transfer: async (id: number, handle: string) =>
    (await fantasyApi.post<League>(`${base(id)}/owner`, { handle })).data,
  ranking: async (id: number, round?: number) =>
    (
      await fantasyApi.get<RankingEntry[]>(`${base(id)}/ranking`, {
        params: round ? { round } : {},
      })
    ).data,
  standings: async (id: number) => (await fantasyApi.get<Standing[]>(`${base(id)}/standings`)).data,
  fixtures: async (id: number, round?: number) =>
    (await fantasyApi.get<Fixture[]>(`${base(id)}/fixtures`, { params: round ? { round } : {} }))
      .data,
  bracket: async (id: number) => (await fantasyApi.get<Bracket>(`${base(id)}/bracket`)).data,
  invite: async (id: number, invitee: string) =>
    (await fantasyApi.post<Invitation>(`${base(id)}/invitations`, { invitee })).data,
  invitations: async () => (await fantasyApi.get<Invitation[]>('/v1/app/invitations')).data,
  acceptInvitation: async (id: number) =>
    (await fantasyApi.post<Invitation>(`/v1/app/invitations/${id}/accept`)).data,
  declineInvitation: async (id: number) =>
    (await fantasyApi.post<Invitation>(`/v1/app/invitations/${id}/decline`)).data,
  revokeInvitation: async (id: number) =>
    (await fantasyApi.post<Invitation>(`/v1/app/invitations/${id}/revoke`)).data,
  requestToJoin: async (id: number) =>
    (await fantasyApi.post<JoinRequest>(`${base(id)}/join-requests`)).data,
  myRequests: async () => (await fantasyApi.get<JoinRequest[]>('/v1/app/join-requests')).data,
  approveRequest: async (id: number) =>
    (await fantasyApi.post<JoinRequest>(`/v1/app/join-requests/${id}/approve`)).data,
  declineRequest: async (id: number) =>
    (await fantasyApi.post<JoinRequest>(`/v1/app/join-requests/${id}/decline`)).data,
  cancelRequest: async (id: number) =>
    (await fantasyApi.post<JoinRequest>(`/v1/app/join-requests/${id}/cancel`)).data,
  searchUsers: async (q: string) =>
    (await fantasyApi.get<PlayerHandleResult[]>('/v1/app/users/search', { params: { q } })).data,
};

type PlayerHandleResult = { handle: string; fullName: string };
