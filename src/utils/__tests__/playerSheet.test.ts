import { describe, expect, it } from '@jest/globals';

import {
  buildRecentRounds,
  getLuxuryAction,
  recentAverage,
  seasonTotal,
  trendOf,
} from '@/utils/playerSheet';
import type { PlayerHistoryStats } from '@/models/Player';

const history = (points: (number | null)[]): PlayerHistoryStats =>
  points.map((pontos, index) => ({
    atleta_id: 1,
    rodada_id: index + 1,
    pontos,
    preco: null,
    variacao: null,
    media: null,
  }));

describe('buildRecentRounds', () => {
  it('ordena, limita e marca a rodada atual', () => {
    const rounds = buildRecentRounds(history([1, 2, 3, 4, 5, 6, 7]), { currentRound: 7 });
    expect(rounds.map((item) => item.round)).toEqual([2, 3, 4, 5, 6, 7]);
    expect(rounds.at(-1)).toMatchObject({ isCurrent: true, isLive: false });
  });

  it('acrescenta a parcial ao vivo quando a rodada atual ainda não está no histórico', () => {
    const rounds = buildRecentRounds(history([4, 2]), { currentRound: 3, livePoints: 6.5 });
    expect(rounds.at(-1)).toEqual({ round: 3, points: 6.5, isCurrent: true, isLive: true });
  });

  it('não duplica a rodada atual e aceita histórico vazio', () => {
    expect(buildRecentRounds(history([4, 2]), { currentRound: 2, livePoints: 9 })).toHaveLength(2);
    expect(buildRecentRounds(undefined)).toEqual([]);
  });
});

describe('recentAverage e trendOf', () => {
  it('ignora rodadas sem jogo e exige jogos suficientes', () => {
    expect(recentAverage(buildRecentRounds(history([2, null, 4])))).toBeNull();
    expect(recentAverage(buildRecentRounds(history([2, null, 4, 6])))).toBe(4);
  });

  it('indica alta, queda ou estabilidade', () => {
    expect(trendOf(buildRecentRounds(history([1, 2, 6, 8])))).toBe('up');
    expect(trendOf(buildRecentRounds(history([8, 6, 2, 1])))).toBe('down');
    expect(trendOf(buildRecentRounds(history([3, 3.2, 3.1, 3])))).toBe('flat');
    expect(trendOf(buildRecentRounds(history([3, 4, 5])))).toBeNull();
  });
});

describe('seasonTotal', () => {
  it('soma os pontos e devolve null sem histórico', () => {
    expect(seasonTotal(history([2, null, -1.5]))).toBe(0.5);
    expect(seasonTotal([])).toBeNull();
  });
});

describe('getLuxuryAction', () => {
  const base = { playerId: 10, isReservePlayer: true, canEdit: true, luxuryReserve: 0 };

  it('oferece definir, trocar ou remover conforme o reserva de luxo atual', () => {
    expect(getLuxuryAction(base)).toBe('set');
    expect(getLuxuryAction({ ...base, luxuryReserve: 20 })).toBe('replace');
    expect(getLuxuryAction({ ...base, luxuryReserve: 10 })).toBe('remove');
  });

  it('não oferece nada para titular ou escalação travada', () => {
    expect(getLuxuryAction({ ...base, isReservePlayer: false })).toBeNull();
    expect(getLuxuryAction({ ...base, canEdit: false })).toBeNull();
  });
});
