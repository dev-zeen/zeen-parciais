import { describe, expect, it } from '@jest/globals';

import type { LineupPlayerView, LineupView, TeamRoundView, TeamView } from '../../types';
import {
  defaultViceCaptain,
  formationCode,
  formationId,
  toMyClub,
  toSaveLineupRequest,
  toSubstitutions,
  toTeamHistory,
} from '../legacyTeam';

const club = { id: 10, name: 'Flamengo', shortName: 'FLA', shieldUrl: null };
const player = (
  id: number,
  position: LineupPlayerView['position'],
  priceCents = 500
): LineupPlayerView => ({
  id,
  name: `Atleta ${id}`,
  nickname: `A${id}`,
  position,
  status: 'PROVAVEL',
  priceCents,
  photoUrl: null,
  club,
});

const team: TeamView = {
  id: 3,
  name: 'Zeen FC',
  balanceCents: 1600,
  equityCents: 10400,
  seasonYear: 2027,
  coachName: 'Clizio',
  crest: null,
  nameChangesLeft: 1,
};

describe('legacyTeam', () => {
  it('maps formations both ways', () => {
    expect(formationId('4-3-3')).toBe(3);
    expect(formationId(undefined)).toBe(4);
    expect(formationCode(7)).toBe('5-4-1');
  });

  it('splits starters and reserves and keeps captain and vice', () => {
    const lineup: LineupView = {
      roundId: 7,
      roundNumber: 2,
      formation: '4-3-3',
      captainId: 1,
      viceCaptainId: 2,
      costCents: 8800,
      balanceCents: 1600,
      equityCents: 10400,
      savedAt: '',
      players: [player(1, 'ATA'), player(2, 'MEI'), player(3, 'ATA')],
      reserveIds: [3],
      riskyPlayerIds: [],
      luxuryReserveId: 3,
    };
    const club = toMyClub(team, lineup, [], null, 2);
    expect(club.atletas?.map((item) => item.atleta_id)).toEqual([1, 2]);
    expect(club.reservas?.map((item) => item.atleta_id)).toEqual([3]);
    expect(club.capitao_id).toBe(1);
    expect(club.vice_capitao_id).toBe(2);
    expect(club.reserva_luxo_id).toBe(3);
    expect(club.esquema_id).toBe(3);
    expect(club.patrimonio).toBe(104);
    expect(club.valor_time).toBe(88);
    expect(club.time.nome).toBe('Zeen FC');
  });

  it('builds the save request and picks the priciest starter as default vice', () => {
    const payload = { atletas: [1, 2, 9, undefined], reservas: { '5': 3 }, esquema: 3, capitao: 1 };
    const vice = defaultViceCaptain(
      payload,
      new Map([
        [1, 900],
        [2, 700],
        [9, 1200],
      ]),
      new Map([[9, 6]])
    );
    expect(vice).toBe(2);
    expect(toSaveLineupRequest(payload, vice)).toEqual({
      formation: '4-3-3',
      playerIds: [1, 2, 9],
      reserveIds: [3],
      captainId: 1,
      viceCaptainId: 2,
      luxuryReserveId: null,
    });
    expect(toSaveLineupRequest({ ...payload, reserva_luxo_id: 3 }, vice).luxuryReserveId).toBe(3);
  });

  it('pairs counted reserves with starters of the same position who did not count', () => {
    const view: TeamRoundView = {
      round: { id: 7, number: 2, marketStatus: 'CLOSED', marketClosesAt: null },
      formation: '4-3-3',
      captainId: 1,
      viceCaptainId: 2,
      armbandPlayerId: 1,
      points: 30,
      processed: false,
      luxuryReserveId: null,
      players: [
        {
          player: player(1, 'ATA'),
          played: false,
          scouts: {},
          points: 0,
          reserve: false,
          counted: false,
        },
        {
          player: player(3, 'ATA'),
          played: true,
          scouts: {},
          points: 5,
          reserve: true,
          counted: true,
        },
        {
          player: player(4, 'MEI'),
          played: true,
          scouts: {},
          points: 2,
          reserve: true,
          counted: false,
        },
      ],
    };
    const subs = toSubstitutions(view, null);
    expect(subs).toHaveLength(1);
    expect(subs[0].entrou.atleta_id).toBe(3);
    expect(subs[0].saiu.atleta_id).toBe(1);
  });

  it('keeps only processed rounds in the history', () => {
    expect(
      toTeamHistory([
        {
          roundNumber: 1,
          processed: true,
          points: 40,
          overallRank: 1,
          equityBeforeCents: 10000,
          equityAfterCents: 10500,
          equityVariationCents: 500,
        },
        {
          roundNumber: 2,
          processed: false,
          points: 0,
          overallRank: null,
          equityBeforeCents: 10500,
          equityAfterCents: 10500,
          equityVariationCents: 0,
        },
      ])
    ).toEqual([{ rodada_id: 1, pontos: 40, patrimonio: 105 }]);
  });
});
