import type { LeagueSummary, RankingEntry } from '@/features/leagues';

type MatchLike = {
  status_transmissao_tr?: 'CRIADA' | 'EM_ANDAMENTO' | 'ENCERRADA';
  timestamp: number;
  valida?: boolean;
  clube_casa_id: number;
  clube_visitante_id: number;
};

export type MatchProgress = {
  total: number;
  inProgress: number;
  finished: number;
  /** Timestamp (s) do próximo jogo que ainda não começou */
  nextKickoff: number | null;
};

/** Andamento das partidas válidas da rodada, pelo status real de cada uma. */
export function matchProgress(matches?: MatchLike[] | null): MatchProgress | null {
  if (!matches) return null;
  const valid = matches.filter((match) => match.valida !== false);
  const upcoming = valid
    .filter(
      (match) =>
        match.status_transmissao_tr !== 'EM_ANDAMENTO' &&
        match.status_transmissao_tr !== 'ENCERRADA'
    )
    .map((match) => match.timestamp)
    .sort((a, b) => a - b);
  return {
    total: valid.length,
    inProgress: valid.filter((match) => match.status_transmissao_tr === 'EM_ANDAMENTO').length,
    finished: valid.filter((match) => match.status_transmissao_tr === 'ENCERRADA').length,
    nextKickoff: upcoming[0] ?? null,
  };
}

/** Resumo das partidas da rodada: "3 jogos encerrados · 1 ao vivo · 6 a jogar". */
export function matchProgressLabel(progress: MatchProgress | null): string | null {
  if (!progress || progress.total === 0) return null;
  const { total, inProgress, finished } = progress;
  const upcoming = total - inProgress - finished;
  if (finished === total) return 'todos os jogos encerrados';
  if (upcoming === total) return 'nenhum jogo começou';
  return [
    finished ? `${finished} ${finished === 1 ? 'jogo encerrado' : 'jogos encerrados'}` : null,
    inProgress ? `${inProgress} ao vivo` : null,
    upcoming ? `${upcoming} a jogar` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

/**
 * Momento da rodada visto pela Início.
 * open: mercado aberto · pre: mercado fechado, nenhum jogo começou · live: alguma partida em
 * andamento · running: entre partidas · finished: todas encerradas, antes da consolidação ·
 * updating: mercado em atualização (rodada sendo consolidada).
 */
export type RoundPhase = 'open' | 'pre' | 'live' | 'running' | 'finished' | 'updating';

type PhaseInput = {
  isOpen: boolean;
  isUpdating: boolean;
  progress: MatchProgress | null;
  /** Fase da rodada no status do mercado; só usado enquanto as partidas não chegam */
  isBallRolling: boolean;
};

export function roundPhase({
  isOpen,
  isUpdating,
  progress,
  isBallRolling,
}: PhaseInput): RoundPhase {
  if (isOpen) return 'open';
  if (isUpdating) return 'updating';
  if (!progress || progress.total === 0) return isBallRolling ? 'running' : 'pre';
  if (progress.inProgress > 0) return 'live';
  if (progress.finished === progress.total) return 'finished';
  return progress.finished > 0 ? 'running' : 'pre';
}

export type PlayerMatchState = 'live' | 'done' | 'pending' | 'none';

/** Situação do jogo do clube do atleta na rodada. */
export function playerMatchState(clubId: number, matches?: MatchLike[] | null): PlayerMatchState {
  const match = matches?.find(
    (item) =>
      item.valida !== false && (item.clube_casa_id === clubId || item.clube_visitante_id === clubId)
  );
  if (!match) return 'none';
  if (match.status_transmissao_tr === 'EM_ANDAMENTO') return 'live';
  if (match.status_transmissao_tr === 'ENCERRADA') return 'done';
  return 'pending';
}

export type SlotSummary = { position: number; abbr: string; filled: number; required: number };

/** Vagas por posição da formação e quantas a escalação já preencheu. */
export function slotSummary(
  slots: { position: number; abbr: string }[],
  players: { posicao_id: number }[]
): SlotSummary[] {
  const summary: SlotSummary[] = [];
  slots.forEach((slot) => {
    const item = summary.find((entry) => entry.position === slot.position);
    if (item) item.required += 1;
    else summary.push({ position: slot.position, abbr: slot.abbr, filled: 0, required: 1 });
  });
  return summary.map((entry) => ({
    ...entry,
    filled: Math.min(
      players.filter((player) => player.posicao_id === entry.position).length,
      entry.required
    ),
  }));
}

/** Atletas ordenados pela contribuição na rodada, do maior para o menor. */
export function byContribution<T extends { points: number | null }>(players: T[]) {
  return [...players].sort((a, b) => (b.points ?? -Infinity) - (a.points ?? -Infinity));
}

/** Posições ganhas (positivo) ou perdidas (negativo) desde o ranking anterior. */
export function rankChange(current?: number | null, previous?: number | null) {
  if (!current || !previous) return 0;
  return previous - current;
}

/** Liga em destaque: a primeira em andamento em que o time já tem posição. */
export function featuredLeague(leagues: LeagueSummary[]) {
  return (
    leagues.find((league) => !league.finished && league.myPosition !== null) ??
    leagues.find((league) => !league.finished) ??
    leagues[0] ??
    null
  );
}

export type LeagueGap = { position: number; points: number };

/** Distância em pontos para o time logo acima e vantagem sobre o time logo abaixo. */
export function leagueGaps(
  ranking: RankingEntry[],
  myPosition: number,
  myPoints: number
): { above: LeagueGap | null; below: LeagueGap | null } {
  const above = ranking.find((entry) => entry.position === myPosition - 1);
  const below = ranking.find((entry) => entry.position === myPosition + 1);
  return {
    above: above
      ? { position: above.position, points: Math.max(above.points - myPoints, 0) }
      : null,
    below: below
      ? { position: below.position, points: Math.max(myPoints - below.points, 0) }
      : null,
  };
}

/** Saldo livre para o mercado: patrimônio menos o custo da escalação, em centavos exatos. */
export function availableBalance(patrimony: number, lineupCost: number) {
  return Math.round((patrimony - lineupCost) * 100) / 100;
}
