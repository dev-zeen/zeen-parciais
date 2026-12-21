import { fantasyApi } from '@/lib/http';

import type {
  FantasyLivePartials,
  FantasyMarketBoard,
  FantasyMarketStatusView,
  FantasyMatch,
  FantasyPlayerRound,
  FantasyPlayerScore,
  FantasyRoundCalendarEntry,
  FantasyStandingZones,
  FantasyValuationPreview,
} from '../types';

export const gameApi = {
  async rounds(): Promise<FantasyRoundCalendarEntry[]> {
    const { data } = await fantasyApi.get<FantasyRoundCalendarEntry[]>('/v1/rounds');
    return data;
  },
  async standingZones(): Promise<FantasyStandingZones> {
    const { data } = await fantasyApi.get<FantasyStandingZones>('/v1/standings/zones');
    return data;
  },
  async marketStatus(): Promise<FantasyMarketStatusView> {
    const { data } = await fantasyApi.get<FantasyMarketStatusView>('/v1/market/status');
    return data;
  },
  async market(): Promise<FantasyMarketBoard> {
    const { data } = await fantasyApi.get<FantasyMarketBoard>('/v1/market');
    return data;
  },
  async roundMatches(round: number): Promise<FantasyMatch[]> {
    const { data } = await fantasyApi.get<FantasyMatch[]>(`/v1/rounds/${round}/matches`);
    return data;
  },
  async roundScores(round: number): Promise<FantasyPlayerScore[]> {
    const { data } = await fantasyApi.get<FantasyPlayerScore[]>(`/v1/rounds/${round}/scores`);
    return data;
  },
  async partials(): Promise<FantasyLivePartials | null> {
    const response = await fantasyApi.get<FantasyLivePartials>('/v1/partials');
    return response.status === 204 ? null : response.data;
  },
  async valuationPreview(): Promise<FantasyValuationPreview | null> {
    try {
      const response = await fantasyApi.get<FantasyValuationPreview>('/v1/valuation/preview');
      return response.status === 204 ? null : response.data;
    } catch (error) {
      const status = (error as { response?: { status?: number } }).response?.status;
      if (status && status >= 400 && status < 500) return null;
      throw error;
    }
  },
  async playerRounds(playerId: number): Promise<FantasyPlayerRound[]> {
    const { data } = await fantasyApi.get<FantasyPlayerRound[]>(`/v1/players/${playerId}/rounds`);
    return data;
  },
};
