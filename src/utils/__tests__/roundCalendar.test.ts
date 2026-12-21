import { describe, expect, it } from '@jest/globals';

import { currentRoundNumber, groupByDay, roundPhase } from '../roundCalendar';

const round = (number: number, marketStatus: string, extra = {}) =>
  ({
    number,
    marketStatus,
    marketClosesAt: null,
    firstKickoffAt: null,
    lastKickoffAt: null,
    matchCount: 10,
    finishedCount: 0,
    liveCount: 0,
    ...extra,
  }) as never;

describe('roundPhase', () => {
  it('distingue mercado fechado de rodada em andamento', () => {
    expect(roundPhase(round(1, 'CLOSED'))).toBe('closed');
    expect(roundPhase(round(1, 'CLOSED', { liveCount: 2 }))).toBe('live');
    expect(roundPhase(round(1, 'CONSOLIDATED'))).toBe('finished');
    expect(roundPhase(round(1, 'FUTURE'))).toBe('scheduled');
  });
});

describe('currentRoundNumber', () => {
  it('abre na rodada em andamento', () => {
    expect(
      currentRoundNumber([round(1, 'CONSOLIDATED'), round(2, 'CLOSED'), round(3, 'FUTURE')])
    ).toBe(2);
  });
  it('sem rodada ativa, abre na próxima agendada', () => {
    expect(currentRoundNumber([round(1, 'CONSOLIDATED'), round(2, 'FUTURE')])).toBe(2);
  });
  it('com tudo encerrado, abre na última', () => {
    expect(currentRoundNumber([round(1, 'CONSOLIDATED'), round(2, 'CONSOLIDATED')])).toBe(2);
  });
});

describe('groupByDay', () => {
  it('agrupa mantendo a ordem', () => {
    const groups = groupByDay(
      [{ at: '2026-12-23T19:00:00' }, { at: '2026-12-23T21:00:00' }, { at: '2026-12-24T16:00:00' }],
      (item) => item.at
    );
    expect(groups.map((group) => group.items.length)).toEqual([2, 1]);
  });
});
