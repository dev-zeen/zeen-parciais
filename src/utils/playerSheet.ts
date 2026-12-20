import type { PlayerHistoryStats } from '@/models/Player';

export type RecentRound = {
  round: number;
  /** null quando o jogador não entrou em campo na rodada */
  points: number | null;
  isCurrent: boolean;
  /** Parcial da rodada em andamento, ainda sem consolidar */
  isLive: boolean;
};

export type Trend = 'up' | 'down' | 'flat';

export type LuxuryAction = 'set' | 'replace' | 'remove';

const TREND_THRESHOLD = 0.5;
export const MIN_ROUNDS_FOR_AVERAGE = 3;

/**
 * Últimas rodadas do jogador, da mais antiga para a mais recente. Com a rodada em andamento,
 * a parcial ao vivo entra como a rodada atual quando o histórico ainda não a tem.
 */
export function buildRecentRounds(
  history: PlayerHistoryStats | undefined,
  options: { currentRound?: number; livePoints?: number | null; limit?: number } = {}
): RecentRound[] {
  const { currentRound, livePoints, limit = 6 } = options;
  const rounds: RecentRound[] = [...(history ?? [])]
    .sort((a, b) => a.rodada_id - b.rodada_id)
    .map((item) => ({
      round: item.rodada_id,
      points: item.pontos,
      isCurrent: item.rodada_id === currentRound,
      isLive: false,
    }));

  const hasCurrent = rounds.some((item) => item.round === currentRound);
  if (currentRound && livePoints != null && !hasCurrent) {
    rounds.push({ round: currentRound, points: livePoints, isCurrent: true, isLive: true });
  }

  return rounds.slice(-limit);
}

function playedPoints(rounds: RecentRound[]) {
  return rounds.filter((item) => item.points != null).map((item) => item.points as number);
}

/** Média das rodadas em que jogou; null com menos de `MIN_ROUNDS_FOR_AVERAGE` jogos. */
export function recentAverage(rounds: RecentRound[]): number | null {
  const points = playedPoints(rounds);
  if (points.length < MIN_ROUNDS_FOR_AVERAGE) return null;
  return points.reduce((sum, value) => sum + value, 0) / points.length;
}

/**
 * Tendência: compara a metade mais recente dos jogos com a mais antiga.
 * Precisa de 4 jogos; diferenças menores que meio ponto contam como estável.
 */
export function trendOf(rounds: RecentRound[]): Trend | null {
  const points = playedPoints(rounds);
  if (points.length < 4) return null;
  const half = Math.floor(points.length / 2);
  const average = (values: number[]) =>
    values.reduce((sum, value) => sum + value, 0) / values.length;
  const diff = average(points.slice(-half)) - average(points.slice(0, half));
  if (diff > TREND_THRESHOLD) return 'up';
  if (diff < -TREND_THRESHOLD) return 'down';
  return 'flat';
}

/** Soma dos pontos da temporada; null sem histórico. */
export function seasonTotal(history: PlayerHistoryStats | undefined): number | null {
  if (!history?.length) return null;
  return history.reduce((sum, item) => sum + (item.pontos ?? 0), 0);
}

/**
 * Ação de reserva de luxo que a ficha oferece. Só reservas do próprio time, com a escalação
 * editável. O técnico não tem reserva, então nunca chega aqui como reserva.
 */
export function getLuxuryAction({
  playerId,
  isReservePlayer,
  canEdit,
  luxuryReserve,
}: {
  playerId: number;
  isReservePlayer: boolean;
  canEdit: boolean;
  luxuryReserve: number;
}): LuxuryAction | null {
  if (!canEdit || !isReservePlayer) return null;
  if (luxuryReserve === playerId) return 'remove';
  return luxuryReserve ? 'replace' : 'set';
}
