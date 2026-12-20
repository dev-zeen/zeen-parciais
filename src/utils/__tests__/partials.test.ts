import { describe, expect, it } from '@jest/globals';

import { FullPlayer, PlayerStats } from '@/models/Stats';
import {
  onApplySubstitutionsToIds,
  onCalculatePartialScore,
  onGetEffectiveCaptain,
  onUpdateTeamWithSubstitutedPlayers,
} from '@/utils/partials';

const fp = (atleta_id: number) => ({ atleta_id }) as FullPlayer;
const stats = (points: Record<number, number>) =>
  ({
    atletas: Object.fromEntries(
      Object.entries(points).map(([id, pontuacao]) => [id, { pontuacao }])
    ),
  }) as unknown as PlayerStats;

describe('onCalculatePartialScore', () => {
  it('soma quem pontuou e dobra o capitão', () => {
    expect(onCalculatePartialScore([fp(1), fp(2), fp(3)], 2, stats({ 1: 4, 2: 10 }))).toBe(24);
  });

  it('é zero sem parciais', () => {
    expect(onCalculatePartialScore([fp(1)], 1, undefined)).toBe(0);
  });
});

describe('onUpdateTeamWithSubstitutedPlayers', () => {
  it('troca titular pelo reserva que entrou', () => {
    const club = { atletas: [fp(1), fp(2)], reservas: [fp(9)] } as never;
    const result = onUpdateTeamWithSubstitutedPlayers(club, [
      { entrou: fp(9), saiu: fp(2), posicao_id: 1 },
    ]);
    expect(result.playersUpdated.map((p) => p.atleta_id)).toEqual([1, 9]);
    expect(result.reservesUpdated.map((p) => p.atleta_id)).toEqual([2]);
  });
});

describe('onGetEffectiveCaptain', () => {
  it('passa a braçadeira para o vice quando o capitão não joga', () => {
    expect(onGetEffectiveCaptain(2, [{ entrou: fp(9), saiu: fp(2), posicao_id: 5 }], 4)).toBe(4);
  });

  it('ninguém dobra sem vice ou com o vice também fora', () => {
    expect(onGetEffectiveCaptain(2, [{ entrou: fp(9), saiu: fp(2), posicao_id: 5 }])).toBe(0);
    expect(
      onGetEffectiveCaptain(
        2,
        [
          { entrou: fp(9), saiu: fp(2), posicao_id: 5 },
          { entrou: fp(8), saiu: fp(4), posicao_id: 4 },
        ],
        4
      )
    ).toBe(0);
  });

  it('mantém o capitão quando ele não foi substituído', () => {
    expect(onGetEffectiveCaptain(2, [{ entrou: fp(9), saiu: fp(3), posicao_id: 5 }])).toBe(2);
    expect(onGetEffectiveCaptain(2, undefined)).toBe(2);
    expect(onGetEffectiveCaptain(undefined, [])).toBe(0);
  });
});

describe('onApplySubstitutionsToIds', () => {
  it('troca quem saiu por quem entrou e passa a braçadeira ao vice', () => {
    const result = onApplySubstitutionsToIds(
      [1, 2, 3],
      2,
      [{ entrou: fp(9), saiu: fp(2), posicao_id: 5 }],
      3
    );
    expect(result).toEqual({ athletes: [1, 9, 3], captain: 3 });
  });

  it('sem substituições mantém tudo', () => {
    expect(onApplySubstitutionsToIds([1, 2], 1, undefined)).toEqual({
      athletes: [1, 2],
      captain: 1,
    });
  });
});
