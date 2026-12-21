export type LeagueFormat = 'CLASSIC' | 'HEAD_TO_HEAD' | 'KNOCKOUT';

export type PlayerHandle = { handle: string; fullName: string };

export type LeagueSummary = {
  id: number;
  name: string;
  description: string | null;
  format: LeagueFormat;
  memberCount: number;
  owner: boolean;
  started: boolean;
  acceptsRequests: boolean;
  createdAt: string;
  myPosition: number | null;
  myPoints: number | null;
  finished: boolean;
  finishedRound: number | null;
  champion: boolean;
};

export type LeagueMember = {
  handle: string;
  fullName: string;
  teamId: number | null;
  teamName: string | null;
  joinedAt: string;
};

export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'REVOKED' | 'EXPIRED';

export type Invitation = {
  id: number;
  leagueId: number;
  leagueName: string;
  inviter: PlayerHandle;
  invitee: PlayerHandle;
  status: InvitationStatus;
  createdAt: string;
  expiresAt: string;
};

export type JoinRequestStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'CANCELLED';

export type JoinRequest = {
  id: number;
  leagueId: number;
  leagueName: string;
  requester: PlayerHandle;
  teamName: string | null;
  status: JoinRequestStatus;
  createdAt: string;
  respondedAt: string | null;
};

export type League = {
  id: number;
  name: string;
  description: string | null;
  format: LeagueFormat;
  firstRound: number | null;
  lastRound: number | null;
  startedAt: string | null;
  owner: PlayerHandle;
  viewerIsOwner: boolean;
  acceptsRequests: boolean;
  createdAt: string;
  members: LeagueMember[];
  pendingInvitations: Invitation[];
  pendingRequests: JoinRequest[];
  finished: boolean;
  finishedRound: number | null;
};

export type LeagueStartPlan = {
  firstRound: number;
  lastRound: number;
  seasonLastRound: number;
  legs: number;
  stages: number;
  fits: boolean;
};

export type RankingEntry = {
  position: number;
  teamId: number;
  teamName: string;
  owner: PlayerHandle;
  blocked: boolean;
  points: number;
};

export type Standing = {
  position: number;
  teamId: number;
  teamName: string;
  owner: PlayerHandle;
  points: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  pointsFor: number;
  pointsAgainst: number;
};

export type Fixture = {
  id: number;
  roundNumber: number;
  processed: boolean;
  home: { teamName: string; owner: PlayerHandle; points: number | null };
  away: { teamName: string; owner: PlayerHandle; points: number | null };
};

export type LeagueEdit = { name?: string; description?: string; acceptsRequests?: boolean };

export type BracketEntrant = {
  seed: number;
  teamId: number | null;
  teamName: string | null;
  owner: PlayerHandle | null;
};

export type BracketMatch = {
  slot: number;
  home: BracketEntrant | null;
  away: BracketEntrant | null;
  homePoints: number | null;
  awayPoints: number | null;
  bye: boolean;
  winnerSeed: number | null;
};

export type BracketStage = {
  stage: number;
  name: string;
  roundNumber: number;
  processed: boolean;
  matches: BracketMatch[];
};

export type Bracket = {
  leagueId: number;
  started: boolean;
  stages: BracketStage[];
  champion: BracketEntrant | null;
};
