import type { FantasyRoundCalendarEntry } from '@/features/game';

export type RoundPhase = 'scheduled' | 'open' | 'live' | 'closed' | 'review' | 'finished';

/** Situação da rodada para o calendário, a partir do status do mercado e dos jogos. */
export function roundPhase(round: FantasyRoundCalendarEntry): RoundPhase {
  switch (round.marketStatus) {
    case 'FUTURE':
      return 'scheduled';
    case 'OPEN':
      return 'open';
    case 'CLOSED':
      return round.liveCount > 0 || round.finishedCount > 0 ? 'live' : 'closed';
    case 'REVIEW':
      return 'review';
    default:
      return 'finished';
  }
}

export const ROUND_PHASE_LABEL: Record<RoundPhase, string> = {
  scheduled: 'Agendada',
  open: 'Mercado aberto',
  live: 'Em andamento',
  closed: 'Mercado fechado',
  review: 'Em consolidação',
  finished: 'Finalizada',
};

/**
 * Rodada que o calendário abre: a que está em andamento ou com o mercado aberto;
 * sem nenhuma, a primeira agendada; sem agendadas, a última.
 */
export function currentRoundNumber(rounds: FantasyRoundCalendarEntry[]): number | undefined {
  const active = rounds.find(
    (round) => round.marketStatus !== 'FUTURE' && round.marketStatus !== 'CONSOLIDATED'
  );
  if (active) return active.number;
  const next = rounds.find((round) => round.marketStatus === 'FUTURE');
  return (next ?? rounds[rounds.length - 1])?.number;
}

/** Agrupa itens por dia (chave yyyy-mm-dd no fuso do aparelho), na ordem em que chegam. */
export function groupByDay<T>(
  items: T[],
  dateOf: (item: T) => string
): { day: string; items: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const date = new Date(dateOf(item));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()].map(([day, list]) => ({ day, items: list }));
}
