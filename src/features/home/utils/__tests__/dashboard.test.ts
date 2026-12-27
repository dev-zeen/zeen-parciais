import { describe, expect, it } from '@jest/globals';

import type { LeagueSummary, RankingEntry } from '@/features/leagues';

import {
  availableBalance,
  byContribution,
  featuredLeague,
  leagueGaps,
  matchProgress,
  matchProgressLabel,
  playerMatchState,
  rankChange,
  roundPhase,
  slotSummary,
} from '../dashboard';

const match = (
  status: 'CRIADA' | 'EM_ANDAMENTO' | 'ENCERRADA',
  timestamp: number,
  home = 1,
  away = 2,
  valida = true
) => ({
  status_transmissao_tr: status,
  timestamp,
  valida,
  clube_casa_id: home,
  clube_visitante_id: away,
});

const base = { isOpen: false, isUpdating: false, progress: null, isBallRolling: false };

const league = (id: number, extra: Partial<LeagueSummary> = {}): LeagueSummary => ({
  id,
  name: `Liga ${id}`,
  description: null,
  format: 'CLASSIC',
  memberCount: 10,
  owner: false,
  started: true,
  acceptsRequests: false,
  createdAt: '2026-12-01T00:00:00Z',
  myPosition: null,
  myPoints: null,
  finished: false,
  finishedRound: null,
  champion: false,
  ...extra,
});

const entry = (position: number, points: number): RankingEntry => ({
  position,
  teamId: position,
  teamName: `Time ${position}`,
  owner: { handle: `t${position}`, fullName: `Técnico ${position}` },
  blocked: false,
  points,
});

describe('matchProgress', () => {
  it('conta partidas válidas por status e acha o próximo jogo', () => {
    expect(
      matchProgress([
        match('ENCERRADA', 100),
        match('EM_ANDAMENTO', 200),
        match('CRIADA', 400),
        match('CRIADA', 300),
        match('CRIADA', 50, 9, 10, false),
      ])
    ).toEqual({ total: 4, inProgress: 1, finished: 1, nextKickoff: 300 });
  });

  it('sem partidas carregadas', () => {
    expect(matchProgress(undefined)).toBeNull();
  });
});

describe('matchProgressLabel', () => {
  const label = (total: number, inProgress: number, finished: number) =>
    matchProgressLabel({ total, inProgress, finished, nextKickoff: null });

  it('resume as partidas e omite o que está zerado', () => {
    expect(label(10, 1, 3)).toBe('3 jogos encerrados · 1 ao vivo · 6 a jogar');
    expect(label(10, 0, 1)).toBe('1 jogo encerrado · 9 a jogar');
    expect(label(10, 2, 0)).toBe('2 ao vivo · 8 a jogar');
  });

  it('antes do primeiro jogo e depois do último', () => {
    expect(label(10, 0, 0)).toBe('nenhum jogo começou');
    expect(label(10, 0, 10)).toBe('todos os jogos encerrados');
  });

  it('sem partidas não mostra nada', () => {
    expect(matchProgressLabel(null)).toBeNull();
    expect(label(0, 0, 0)).toBeNull();
  });
});

describe('roundPhase', () => {
  const progress = (inProgress: number, finished: number, total = 10) => ({
    total,
    inProgress,
    finished,
    nextKickoff: null,
  });

  it('mercado aberto vence qualquer outro sinal', () => {
    expect(roundPhase({ ...base, isOpen: true, progress: progress(2, 0) })).toBe('open');
  });

  it('mercado em atualização', () => {
    expect(roundPhase({ ...base, isUpdating: true, progress: progress(1, 0) })).toBe('updating');
  });

  it('segue o status real das partidas', () => {
    expect(roundPhase({ ...base, progress: progress(0, 0) })).toBe('pre');
    expect(roundPhase({ ...base, progress: progress(1, 0) })).toBe('live');
    expect(roundPhase({ ...base, progress: progress(3, 4) })).toBe('live');
    expect(roundPhase({ ...base, progress: progress(0, 4) })).toBe('running');
    expect(roundPhase({ ...base, progress: progress(0, 10) })).toBe('finished');
  });

  it('sem partidas usa a fase da rodada', () => {
    expect(roundPhase({ ...base, isBallRolling: true })).toBe('running');
    expect(roundPhase(base)).toBe('pre');
  });
});

describe('playerMatchState', () => {
  const matches = [
    match('EM_ANDAMENTO', 1, 1, 2),
    match('ENCERRADA', 1, 3, 4),
    match('CRIADA', 1, 5, 6),
  ];

  it('pelo jogo do clube, como mandante ou visitante', () => {
    expect(playerMatchState(2, matches)).toBe('live');
    expect(playerMatchState(3, matches)).toBe('done');
    expect(playerMatchState(6, matches)).toBe('pending');
    expect(playerMatchState(99, matches)).toBe('none');
  });
});

describe('slotSummary', () => {
  it('agrupa as vagas por posição e limita ao exigido', () => {
    const slots = [
      { position: 1, abbr: 'GOL' },
      { position: 3, abbr: 'ZAG' },
      { position: 3, abbr: 'ZAG' },
      { position: 6, abbr: 'TEC' },
    ];
    const players = [{ posicao_id: 1 }, { posicao_id: 3 }, { posicao_id: 1 }];
    expect(slotSummary(slots, players)).toEqual([
      { position: 1, abbr: 'GOL', filled: 1, required: 1 },
      { position: 3, abbr: 'ZAG', filled: 1, required: 2 },
      { position: 6, abbr: 'TEC', filled: 0, required: 1 },
    ]);
  });
});

describe('byContribution', () => {
  it('maior pontuação primeiro e sem pontuação no fim', () => {
    const sorted = byContribution([
      { id: 1, points: 2 },
      { id: 2, points: null },
      { id: 3, points: -1 },
      { id: 4, points: 8 },
    ]);
    expect(sorted.map((item) => item.id)).toEqual([4, 1, 3, 2]);
  });
});

describe('rankChange', () => {
  it('positivo quando subiu, negativo quando caiu', () => {
    expect(rankChange(5, 12)).toBe(7);
    expect(rankChange(12, 5)).toBe(-7);
  });

  it('zero sem histórico', () => {
    expect(rankChange(5, 0)).toBe(0);
    expect(rankChange(null, 3)).toBe(0);
  });
});

describe('featuredLeague', () => {
  it('prefere liga em andamento com posição', () => {
    const leagues = [
      league(1, { finished: true, myPosition: 1 }),
      league(2),
      league(3, { myPosition: 4 }),
    ];
    expect(featuredLeague(leagues)?.id).toBe(3);
  });

  it('cai para a primeira em andamento e depois para a primeira', () => {
    expect(featuredLeague([league(1, { finished: true }), league(2)])?.id).toBe(2);
    expect(featuredLeague([league(1, { finished: true })])?.id).toBe(1);
    expect(featuredLeague([])).toBeNull();
  });
});

describe('leagueGaps', () => {
  const ranking = [entry(1, 120), entry(2, 100), entry(3, 90.5), entry(4, 80)];

  it('distância para cima e vantagem para baixo', () => {
    expect(leagueGaps(ranking, 3, 90.5)).toEqual({
      above: { position: 2, points: 9.5 },
      below: { position: 4, points: 10.5 },
    });
  });

  it('líder e lanterna', () => {
    expect(leagueGaps(ranking, 1, 120).above).toBeNull();
    expect(leagueGaps(ranking, 4, 80).below).toBeNull();
  });
});

describe('availableBalance', () => {
  it('patrimônio menos o custo da escalação, sem erro de ponto flutuante', () => {
    expect(availableBalance(105.3, 98.1)).toBe(7.2);
    expect(availableBalance(100, 0)).toBe(100);
  });
});
