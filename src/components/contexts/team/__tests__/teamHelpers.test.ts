import { describe, expect, it, jest } from '@jest/globals';

import type { FullPlayer, PlayerStats } from '@/models/Stats';

import { withLiveStats } from '../_team.helpers';

jest.mock('@/components/ui/AppAlert', () => ({ appAlert: jest.fn() }));

const player = {
  atleta_id: 29,
  apelido: 'Jacob Murrell',
  clube_id: 44,
  foto: 'https://x/murrell.png',
  entrou_em_campo: false,
} as FullPlayer;

const stats = {
  atletas: {
    29: {
      id: '29',
      apelido: 'Antigo',
      clube_id: 4,
      foto: '',
      posicao_id: 5,
      pontuacao: 7.5,
      scout: { G: 1 },
      entrou_em_campo: true,
    },
  },
} as unknown as PlayerStats;

describe('withLiveStats', () => {
  it('adds the live score and keeps club, photo and name from the lineup', () => {
    expect(withLiveStats(player, stats)).toMatchObject({
      apelido: 'Jacob Murrell',
      clube_id: 44,
      foto: 'https://x/murrell.png',
      pontuacao: 7.5,
      entrou_em_campo: true,
    });
  });

  it('returns the player unchanged without a live score', () => {
    expect(withLiveStats({ ...player, atleta_id: 31 }, stats)).toEqual({ ...player, atleta_id: 31 });
  });
});
