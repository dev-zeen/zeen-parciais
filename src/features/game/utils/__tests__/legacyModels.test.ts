import { describe, expect, it } from '@jest/globals';

import type { FantasyMarketBoard, FantasyMarketStatusView } from '../../types';
import { toMarket, toMarketStatus, toMatches, toPlayerHistory, toScoredFromPartials, toScoredFromRound, toTopPlayers } from '../legacyModels';

const club = { id: 10, name: 'Flamengo', shortName: 'FLA', shieldUrl: 'https://x/fla.png' };
const rival = { id: 11, name: 'Palmeiras', shortName: 'PAL', shieldUrl: null };

const board: FantasyMarketBoard = {
  round: { id: 7, number: 3, marketStatus: 'CLOSED', marketClosesAt: null },
  lineups: 40,
  clubs: [club],
  players: [
    {
      id: 1,
      name: 'Pedro Guilherme',
      nickname: 'Pedro',
      position: 'ATA',
      status: 'PROVAVEL',
      priceCents: 1250,
      photoUrl: null,
      clubId: 10,
      games: 2,
      averagePoints: 6.5,
      lastPoints: 8,
      lastVariationCents: 75,
      minimumToAppreciate: 3.1,
      selections: 30,
      captainSelections: 12,
      reserveSelections: 0,
    },
  ],
};

describe('legacyModels', () => {
  it('maps the market status phase and closing time', () => {
    const view: FantasyMarketStatusView = {
      season: { id: 1, year: 2027, initialBudgetCents: 10000 },
      round: { id: 7, number: 3, marketStatus: 'OPEN', marketClosesAt: '2027-04-10T18:55:00Z' },
      marketStatus: 'OPEN',
      marketClosesAt: '2027-04-10T18:55:00Z',
      serverTime: '2027-04-09T10:00:00Z',
      teamsCount: 42,
      lineupsCount: 30,
      phase: 'MARKET_OPEN',
      maintenanceMessage: null,
    };
    const status = toMarketStatus(view);
    expect(status.status_mercado).toBe(1);
    expect(status.rodada_atual).toBe(3);
    expect(status.cartoleta_inicial).toBe(100);
    expect(status.fechamento.timestamp).toBe(Date.parse('2027-04-10T18:55:00Z') / 1000);
    expect(toMarketStatus({ ...view, phase: 'SEASON_ENDED' }).game_over).toBe(true);
    expect(toMarketStatus({ ...view, phase: 'LIVE' }).bola_rolando).toBe(true);
  });

  it('maps players with money in Z$ and position and status ids', () => {
    const market = toMarket(board);
    expect(market.atletas[0]).toMatchObject({
      atleta_id: 1,
      posicao_id: 5,
      status_id: 7,
      preco_num: 12.5,
      variacao_num: 0.75,
      media_num: 6.5,
      jogos_num: 2,
    });
    expect(market.clubes['10'].abreviacao).toBe('FLA');
  });

  it('marks postponed or excluded matches as not valid', () => {
    const matches = toMatches(3, [
      {
        id: 5,
        roundId: 7,
        home: club,
        away: rival,
        kickoffAt: '2027-04-10T19:00:00Z',
        status: 'POSTPONED',
        homeScore: null,
        awayScore: null,
        counts: true,
      },
    ]);
    expect(matches.partidas[0].valida).toBe(false);
    expect(matches.clubes['11'].escudos['30x30']).toBe('');
  });

  it('keeps only players who played in the live partials', () => {
    const stats = toScoredFromPartials(
      3,
      {
        roundId: 7,
        version: 2,
        updatedAt: '',
        matches: [],
        players: [
          { playerId: 1, played: true, points: 4.2, scouts: { G: 1 } },
          { playerId: 2, played: false, points: 0, scouts: {} },
        ],
      },
      board
    );
    expect(Object.keys(stats.atletas)).toEqual(['1']);
    expect(stats.atletas['1'].pontuacao).toBe(4.2);
  });

  it('keeps the player photo in the saved round scores', () => {
    const photoUrl = 'https://x/pedro.png';
    const withPhoto = { ...board, players: [{ ...board.players[0], photoUrl }] };
    const scores = [
      {
        playerId: 1,
        nickname: 'Pedro',
        position: 'ATA' as const,
        club,
        played: true,
        points: 4.2,
        scouts: { G: 1 },
      },
    ];
    expect(toScoredFromRound(3, scores, withPhoto).atletas['1'].foto).toBe(photoUrl);
    expect(toScoredFromRound(3, scores, null).atletas['1'].foto).toBe('');
  });

  it('builds a running average in the player history', () => {
    const history = toPlayerHistory(1, [
      { roundNumber: 2, played: true, points: 4, priceBeforeCents: 1000, priceAfterCents: 1100, variationCents: 100 },
      { roundNumber: 1, played: true, points: 8, priceBeforeCents: 900, priceAfterCents: 1000, variationCents: 100 },
    ]);
    expect(history.map((round) => round.media)).toEqual([8, 6]);
    expect(history[1].preco).toBe(11);
  });
  it('ranks highlights by how many lineups picked each player', () => {
    const starters = toTopPlayers(board, 'starters');
    expect(starters).toHaveLength(1);
    expect(starters[0].escalacoes).toBe(30);
    expect(starters[0].Atleta.preco_editorial).toBe(12.5);
    expect(starters[0].posicao_abreviacao).toBe('ata');
    expect(toTopPlayers(board, 'captains')[0].escalacoes).toBe(12);
    expect(toTopPlayers(board, 'reserves')).toHaveLength(0);
  });
});
