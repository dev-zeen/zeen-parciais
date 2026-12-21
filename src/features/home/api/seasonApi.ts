import { fantasyApi } from '@/lib/http';
import type { LeagueSummary } from '@/features/leagues';

export type SeasonSummary = {
  championshipName: string | null;
  year: number;
  ended: boolean;
  teamId: number;
  teamName: string;
  equityCents: number;
  points: number;
  position: number | null;
  totalTeams: number;
  bestRoundNumber: number | null;
  bestRoundPoints: number | null;
  roundsPlayed: number;
  leagues: LeagueSummary[];
};

export const seasonApi = {
  summary: async () => (await fantasyApi.get<SeasonSummary>('/v1/app/season/summary')).data,
};
