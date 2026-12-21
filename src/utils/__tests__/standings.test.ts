import { describe, expect, it } from '@jest/globals';

import { Matches } from '@/models/Matches';
import { buildStandings, hasLiveScores } from '@/utils/standings';

type Partial = Matches['partidas'][number];

const played = (id: number, home: number, away: number, hg: number | null, ag: number | null) =>
  ({
    partida_id: id,
    clube_casa_id: home,
    clube_visitante_id: away,
    placar_oficial_mandante: hg,
    placar_oficial_visitante: ag,
  }) as unknown as Partial;

const upcoming = (home: number, away: number, homeRank: number, awayRank: number) =>
  ({
    partida_id: 1000 + home,
    clube_casa_id: home,
    clube_visitante_id: away,
    clube_casa_posicao: homeRank,
    clube_visitante_posicao: awayRank,
    aproveitamento_mandante: ['v', 'e'],
    aproveitamento_visitante: ['d'],
  }) as unknown as Partial;

const round = (rodada: number, partidas: Partial[]) =>
  ({ rodada, partidas, clubes: {} }) as Matches;

describe('buildStandings', () => {
  const r1 = round(1, [played(1, 1, 2, 2, 0), played(2, 3, 4, 1, 1)]);
  const r2 = round(2, [played(3, 2, 3, 0, 3), played(4, 4, 1, 1, 1)]);
  const current = round(3, [upcoming(1, 3, 2, 1), upcoming(4, 2, 3, 4)]);

  it('soma pontos, jogos, vitórias e saldo', () => {
    const table = buildStandings([r1, r2], current);
    const club1 = table.find((row) => row.clubId === 1);
    expect(club1).toMatchObject({
      points: 4,
      played: 2,
      wins: 1,
      draws: 1,
      losses: 0,
      goalsFor: 3,
      goalsAgainst: 1,
      goalDiff: 2,
    });
    const club2 = table.find((row) => row.clubId === 2);
    expect(club2).toMatchObject({ points: 0, played: 2, losses: 2, goalDiff: -5 });
  });

  it('ordena pela posição oficial e traz os últimos jogos', () => {
    const table = buildStandings([r1, r2], current);
    expect(table.map((row) => row.clubId)).toEqual([3, 1, 4, 2]);
    expect(table[1].form).toEqual(['v', 'e']);
    expect(table[0].form).toEqual(['d']);
  });

  it('sem posição oficial, ordena por pontos e saldo', () => {
    const table = buildStandings([r1, r2]);
    expect(table.map((row) => row.clubId)).toEqual([3, 1, 4, 2]);
    expect(table.map((row) => row.position)).toEqual([1, 2, 3, 4]);
  });

  it('sem aproveitamento da API, monta os últimos jogos pelos placares', () => {
    const table = buildStandings([r1, r2]);
    expect(table.find((row) => row.clubId === 1)?.form).toEqual(['v', 'e']);
    expect(table.find((row) => row.clubId === 2)?.form).toEqual(['d', 'd']);
    expect(table.find((row) => row.clubId === 3)?.form).toEqual(['e', 'v']);
  });

  it('guarda só os últimos 5 jogos', () => {
    const rounds = [1, 2, 3, 4, 5, 6].map((n) => round(n, [played(n, 1, 2, n === 1 ? 0 : 1, 0)]));
    expect(buildStandings(rounds).find((row) => row.clubId === 1)?.form).toEqual([
      'v',
      'v',
      'v',
      'v',
      'v',
    ]);
  });

  it('ignora jogos sem placar e partidas repetidas', () => {
    const postponed = round(1, [played(1, 1, 2, null, null)]);
    const rescheduled = round(2, [
      played(9, 1, 2, '1' as unknown as number, '0' as unknown as number),
    ]);
    const again = round(3, [played(9, 1, 2, 1, 0)]);
    const table = buildStandings([postponed, rescheduled, again]);
    expect(table.find((row) => row.clubId === 1)).toMatchObject({ played: 1, points: 3 });
  });
});

describe('buildStandings ao vivo', () => {
  const r1 = round(1, [played(1, 1, 2, 2, 0), played(2, 3, 4, 1, 1)]);
  // Posição oficial (antes da rodada): 1º clube 1, 2º clube 3, 3º clube 4, 4º clube 2
  const live = round(2, [
    { ...upcoming(2, 1, 4, 1), ...played(10, 2, 1, 3, 0) } as Partial,
    { ...upcoming(3, 4, 2, 3), ...played(11, 3, 4, null, null) } as Partial,
  ]);

  it('soma os placares da rodada atual e reordena por pontos', () => {
    const table = buildStandings([r1], live);
    expect(hasLiveScores(live)).toBe(true);
    expect(table.find((row) => row.clubId === 2)).toMatchObject({ points: 3, played: 2 });
    // 1 e 2 com 3 pts e saldo -1/+1 → 2 na frente; 3 e 4 com 1 pt, desempate pela posição oficial
    expect(table.map((row) => row.clubId)).toEqual([2, 1, 3, 4]);
    expect(table.map((row) => row.position)).toEqual([1, 2, 3, 4]);
  });

  it('sem placar na rodada atual, mantém a posição oficial', () => {
    expect(hasLiveScores(round(2, [upcoming(1, 2, 1, 2)]))).toBe(false);
  });
});
