export type FantasyPosition = 'GOL' | 'LAT' | 'ZAG' | 'MEI' | 'ATA' | 'TEC';
export type FantasyPlayerStatus = 'PROVAVEL' | 'DUVIDA' | 'SUSPENSO' | 'CONTUNDIDO' | 'NULO';
export type FantasyMarketStatus = 'FUTURE' | 'OPEN' | 'CLOSED' | 'REVIEW' | 'CONSOLIDATED';
export type FantasyPhase =
  | 'PRE_SEASON'
  | 'MARKET_OPEN'
  | 'LIVE'
  | 'REVIEW'
  | 'WAITING_NEXT_ROUND'
  | 'MAINTENANCE'
  | 'SEASON_ENDED';

export type FantasyClub = { id: number; name: string; shortName: string; shieldUrl: string | null };

export type FantasyRound = {
  id: number;
  number: number;
  marketStatus: FantasyMarketStatus;
  marketClosesAt: string | null;
};

export type FantasySeason = {
  id: number;
  year: number;
  initialBudgetCents: number;
  championship?: string;
};

export type StandingTone = 'positive' | 'info' | 'accent' | 'warning' | 'negative' | 'neutral';

export type FantasyStandingZones = {
  zones: { position: number; code: string; tone: StandingTone }[];
  legend: { code: string; name: string; tone: StandingTone }[];
};

export type FantasyMarketStatusView = {
  season: FantasySeason;
  round: FantasyRound | null;
  marketStatus: FantasyMarketStatus;
  marketClosesAt: string | null;
  serverTime: string;
  teamsCount: number;
  lineupsCount: number;
  phase: FantasyPhase;
  maintenanceMessage: string | null;
};

export type FantasyMarketPlayer = {
  id: number;
  name: string;
  nickname: string;
  position: FantasyPosition;
  status: FantasyPlayerStatus;
  priceCents: number;
  photoUrl: string | null;
  clubId: number;
  games: number;
  averagePoints: number;
  lastPoints: number;
  lastVariationCents: number;
  minimumToAppreciate: number;
  selections: number;
  captainSelections: number;
  reserveSelections: number;
};

export type FantasyMarketBoard = {
  round: FantasyRound;
  lineups: number;
  clubs: FantasyClub[];
  players: FantasyMarketPlayer[];
};

export type FantasyMatch = {
  id: number;
  roundId: number;
  home: FantasyClub;
  away: FantasyClub;
  kickoffAt: string;
  status: 'SCHEDULED' | 'LIVE' | 'FINISHED' | 'POSTPONED';
  homeScore: number | null;
  awayScore: number | null;
  counts: boolean;
};

export type FantasyScouts = Record<string, number>;

export type FantasyLivePartials = {
  roundId: number;
  version: number;
  updatedAt: string;
  matches: { matchId: number; finished: boolean; homeScore: number; awayScore: number }[];
  players: { playerId: number; played: boolean; points: number; scouts: FantasyScouts }[];
};

export type FantasyPlayerScore = {
  playerId: number;
  nickname: string;
  position: FantasyPosition;
  club: FantasyClub;
  played: boolean;
  scouts: FantasyScouts;
  points: number;
};

export type FantasyValuationPreview = {
  roundId: number;
  roundNumber: number;
  players: { playerId: number; deltaCents: number }[];
};

export type FantasyPlayerRound = {
  roundNumber: number;
  played: boolean;
  points: number | null;
  priceBeforeCents: number | null;
  priceAfterCents: number | null;
  variationCents: number | null;
};

export type FantasyRoundMarketStatus = 'FUTURE' | 'OPEN' | 'CLOSED' | 'REVIEW' | 'CONSOLIDATED';

export type FantasyRoundCalendarEntry = {
  number: number;
  marketStatus: FantasyRoundMarketStatus;
  marketClosesAt: string | null;
  firstKickoffAt: string | null;
  lastKickoffAt: string | null;
  matchCount: number;
  finishedCount: number;
  liveCount: number;
};
