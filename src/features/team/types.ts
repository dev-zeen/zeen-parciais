import type {
  FantasyClub,
  FantasyPlayerStatus,
  FantasyPosition,
  FantasyRound,
  FantasyScouts,
} from '@/features/game';

export type Crest = { shape: string; primaryColor: string; secondaryColor: string; symbol: string };

export type TeamView = {
  id: number;
  name: string;
  balanceCents: number;
  equityCents: number;
  seasonYear: number;
  coachName: string | null;
  crest: Crest | null;
  nameChangesLeft: number;
};

export type LineupPlayerView = {
  id: number;
  name: string;
  nickname: string;
  position: FantasyPosition;
  status: FantasyPlayerStatus;
  priceCents: number;
  photoUrl: string | null;
  club: FantasyClub;
};

export type LineupView = {
  roundId: number;
  roundNumber: number;
  formation: string;
  captainId: number;
  viceCaptainId: number;
  costCents: number;
  balanceCents: number;
  equityCents: number;
  savedAt: string;
  players: LineupPlayerView[];
  reserveIds: number[];
  riskyPlayerIds: number[];
  luxuryReserveId: number | null;
};

export type SaveLineupRequest = {
  formation: string;
  playerIds: number[];
  reserveIds: number[];
  captainId: number;
  viceCaptainId: number;
  luxuryReserveId?: number | null;
};

export type TeamRoundHistory = {
  roundNumber: number;
  processed: boolean;
  points: number;
  overallRank: number | null;
  equityBeforeCents: number;
  equityAfterCents: number;
  equityVariationCents: number;
};

export type ScoredPlayerView = {
  player: LineupPlayerView;
  played: boolean;
  scouts: FantasyScouts;
  points: number;
  reserve: boolean;
  counted: boolean;
};

export type TeamRoundView = {
  round: FantasyRound;
  formation: string;
  captainId: number;
  viceCaptainId: number;
  armbandPlayerId: number | null;
  points: number;
  processed: boolean;
  players: ScoredPlayerView[];
  luxuryReserveId: number | null;
};

export type PublicTeamView = {
  id: number;
  name: string;
  coachName: string | null;
  crest: Crest | null;
  owner: { id: string; handle: string; fullName?: string };
  blocked: boolean;
  totalPoints: number;
  overallRank: number | null;
  rounds: TeamRoundHistory[];
};
