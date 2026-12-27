import type { Market, MarketStatus } from '@/models/Market';
import type { Matches } from '@/models/Matches';
import type { Appreciations, PlayerHistoryStats, TopPlayer } from '@/models/Player';
import type { PlayerStats } from '@/models/Stats';

import type { FantasyMarketBoard } from '../types';

import {
  toMarket,
  toMarketStatus,
  toMatches,
  toAppreciations,
  toPlayerHistory,
  toScoredFromPartials,
  toScoredFromRound,
  toTopPlayers,
  type HighlightKind,
} from '../utils/legacyModels';
import { gameApi } from './gameApi';

const BOARD_TTL_MS = 5 * 60 * 1000;
let cachedBoard: { roundId: number; at: number; board: FantasyMarketBoard } | null = null;

export async function getMarketBoard(): Promise<FantasyMarketBoard> {
  if (cachedBoard && Date.now() - cachedBoard.at < BOARD_TTL_MS) return cachedBoard.board;
  const board = await gameApi.market();
  cachedBoard = { roundId: board.round.id, at: Date.now(), board };
  return board;
}

async function boardFor(roundId: number): Promise<FantasyMarketBoard> {
  if (
    cachedBoard &&
    cachedBoard.roundId === roundId &&
    Date.now() - cachedBoard.at < BOARD_TTL_MS
  ) {
    return cachedBoard.board;
  }
  const board = await gameApi.market();
  cachedBoard = { roundId, at: Date.now(), board };
  return board;
}

export async function fetchMarketStatus(): Promise<MarketStatus> {
  return toMarketStatus(await gameApi.marketStatus());
}

export async function fetchMarket(): Promise<Market> {
  const board = await gameApi.market();
  cachedBoard = { roundId: board.round.id, at: Date.now(), board };
  return toMarket(board);
}

export async function fetchRoundMatches(round?: number): Promise<Matches> {
  const number = round ?? (await gameApi.marketStatus()).round?.number;
  if (!number) return { rodada: 0, clubes: {}, partidas: [] };
  return toMatches(number, await gameApi.roundMatches(number));
}

export async function fetchScoredPlayers(): Promise<PlayerStats> {
  const status = await gameApi.marketStatus();
  const round = status.round;
  if (!round) return { atletas: {}, clubes: {}, posicoes: {}, rodada: 0, total_atletas: 0 };
  if (status.phase === 'LIVE' || status.phase === 'REVIEW') {
    const partials = await gameApi.partials();
    if (partials && partials.roundId === round.id) {
      return toScoredFromPartials(round.number, partials, await boardFor(round.id));
    }
  }
  const board = await boardFor(round.id).catch(() => null);
  const scored = toScoredFromRound(round.number, await gameApi.roundScores(round.number), board);
  if (scored.total_atletas > 0 || round.number <= 1) return scored;
  return toScoredFromRound(round.number - 1, await gameApi.roundScores(round.number - 1), board);
}

export async function fetchAppreciations(): Promise<Appreciations> {
  const preview = await gameApi.valuationPreview();
  if (!preview) return { atletas: {} };
  return toAppreciations(preview, await boardFor(preview.roundId));
}

export async function fetchPlayerHistory(playerId: number): Promise<PlayerHistoryStats> {
  return toPlayerHistory(playerId, await gameApi.playerRounds(playerId));
}

export async function fetchHighlights(kind: HighlightKind): Promise<TopPlayer[]> {
  return toTopPlayers(await gameApi.market(), kind);
}
