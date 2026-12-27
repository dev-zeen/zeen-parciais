import { describe, expect, it } from '@jest/globals';


import { PlayerStats } from '@/models/Stats';

import { onGetPlayersPlayed } from '../_players.helper';

const stats = {
  atletas: {
    '1': { id: '1', apelido: 'Boyle', pontuacao: 2 },
    '2': { id: '2', apelido: 'Murrell', pontuacao: 8 },
  },
} as unknown as PlayerStats;

describe('onGetPlayersPlayed', () => {
  it('ordena pela pontuação e leva a valorização parcial de cada jogador', () => {
    const players = onGetPlayersPlayed(stats, {
      atletas: { '2': { posicao_id: 5, variacao_num: -0.4 } },
    });

    expect(players.map((player) => [player.apelido, player.valorization])).toEqual([
      ['Murrell', -0.4],
      ['Boyle', undefined],
    ]);
  });
});
