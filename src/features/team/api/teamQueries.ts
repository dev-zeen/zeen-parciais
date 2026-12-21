import type { FullClubInfo, Substitutions, TeamHistoryRound } from '@/models/Club';
import { gameApi, getMarketBoard } from '@/features/game';
import { apiErrorCode } from '@/lib/http';
import type { SaveTeamPayload } from '@/utils/team';

import type { PublicTeamView, TeamRoundView } from '../types';
import {
  defaultViceCaptain,
  toMyClub,
  toRoundClub,
  toSaveLineupRequest,
  toSubstitutions,
  toTeamHistory,
} from '../utils/legacyTeam';
import { teamApi } from './teamApi';

export class TeamMissingError extends Error {
  constructor() {
    super('team_missing');
  }
}

export const isTeamMissing = (error: unknown) =>
  error instanceof TeamMissingError || apiErrorCode(error) === 'team_missing';

const optionalBoard = () => getMarketBoard().catch(() => null);

export async function fetchMyClub(): Promise<FullClubInfo> {
  const team = await teamApi.myTeam().catch((error) => {
    if (apiErrorCode(error) === 'team_missing') throw new TeamMissingError();
    throw error;
  });
  const [lineup, history, board, status] = await Promise.all([
    teamApi.currentLineup(),
    teamApi.history(),
    optionalBoard(),
    gameApi.marketStatus(),
  ]);
  return toMyClub(team, lineup, history, board, status.round?.number ?? 0);
}

export async function saveMyLineup(payload: SaveTeamPayload) {
  const board = await optionalBoard();
  const prices = new Map((board?.players ?? []).map((player) => [player.id, player.priceCents]));
  const positions = new Map(
    (board?.players ?? []).map((player) => [player.id, player.position === 'TEC' ? 6 : 0])
  );
  const vice = payload.vice_capitao || defaultViceCaptain(payload, prices, positions);
  return teamApi.saveLineup(toSaveLineupRequest(payload, vice));
}

export async function fetchMyHistory(): Promise<TeamHistoryRound[]> {
  return toTeamHistory(await teamApi.history());
}

async function resolveRound(team: PublicTeamView, round?: number) {
  if (round) return round;
  const status = await gameApi.marketStatus();
  if (status.phase === 'LIVE' || status.phase === 'REVIEW') return status.round?.number ?? 0;
  const processed = team.rounds
    .filter((entry) => entry.processed)
    .map((entry) => entry.roundNumber);
  return processed.length > 0 ? Math.max(...processed) : (status.round?.number ?? 0);
}

async function roundOf(
  teamId: number | string,
  round?: number
): Promise<[PublicTeamView, TeamRoundView | null]> {
  const team = await teamApi.publicTeam(teamId);
  const number = await resolveRound(team, round);
  if (!number) return [team, null];
  const view = await teamApi.publicRound(teamId, number).catch(() => null);
  return [team, view];
}

export async function fetchClub(teamId: number | string, round?: number): Promise<FullClubInfo> {
  const [team, view] = await roundOf(teamId, round);
  const board = await optionalBoard();
  if (!view) {
    return {
      atletas: [],
      reservas: [],
      ranking: {
        anterior: { mes: 0, posicao: 0, ranking_id: 0 },
        atual: { mes: 0, posicao: 0, ranking_id: 0 },
        melhor_ranking_id: 0,
      },
      rodada_atual: round ?? 0,
      pontos_campeonato: Number(team.totalPoints),
      time: toRoundClub(
        team,
        {
          round: { id: 0, number: 0, marketStatus: 'FUTURE', marketClosesAt: null },
          formation: '4-4-2',
          captainId: 0,
          viceCaptainId: 0,
          armbandPlayerId: null,
          points: 0,
          processed: false,
          luxuryReserveId: null,
          players: [],
        },
        board
      ).time,
    };
  }
  return toRoundClub(team, view, board);
}

export async function fetchSubstitutions(
  teamId: number | string,
  round?: number
): Promise<Substitutions[]> {
  const [, view] = await roundOf(teamId, round);
  if (!view) return [];
  return toSubstitutions(view, await optionalBoard());
}

export const createTeam = (name: string) => teamApi.createTeam(name);
