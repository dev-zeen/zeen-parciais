import { fantasyApi } from '@/src/lib/http';

import type {
  LineupView,
  PublicTeamView,
  SaveLineupRequest,
  TeamRoundHistory,
  TeamRoundView,
  TeamView,
} from '../types';

export const teamApi = {
  async myTeam(): Promise<TeamView> {
    const { data } = await fantasyApi.get<TeamView>('/v1/app/team');
    return data;
  },
  async createTeam(name: string): Promise<TeamView> {
    const { data } = await fantasyApi.post<TeamView>('/v1/app/team', { name });
    return data;
  },
  async currentLineup(): Promise<LineupView | null> {
    const response = await fantasyApi.get<LineupView>('/v1/app/lineup');
    return response.status === 204 ? null : response.data;
  },
  async saveLineup(request: SaveLineupRequest): Promise<LineupView> {
    const { data } = await fantasyApi.put<LineupView>('/v1/app/lineup', request);
    return data;
  },
  async history(): Promise<TeamRoundHistory[]> {
    const { data } = await fantasyApi.get<TeamRoundHistory[]>('/v1/app/team/history');
    return data;
  },
  async myRound(round: number): Promise<TeamRoundView> {
    const { data } = await fantasyApi.get<TeamRoundView>(`/v1/app/team/rounds/${round}`);
    return data;
  },
  async publicTeam(teamId: number | string): Promise<PublicTeamView> {
    const { data } = await fantasyApi.get<PublicTeamView>(`/v1/teams/${teamId}`);
    return data;
  },
  async publicRound(teamId: number | string, round: number): Promise<TeamRoundView> {
    const { data } = await fantasyApi.get<TeamRoundView>(`/v1/teams/${teamId}/rounds/${round}`);
    return data;
  },
};
