import { describe, expect, it } from '@jest/globals';

import { clubName } from '@/utils/clubName';

describe('clubName', () => {
  it('usa o nome da lista pela sigla', () => {
    expect(clubName({ abreviacao: 'FLA', slug: 'flamengo' })).toBe('Flamengo');
    expect(clubName({ abreviacao: 'SAO', slug: 'sao-paulo' })).toBe('São Paulo');
  });

  it('fora da lista, formata o slug', () => {
    expect(clubName({ abreviacao: 'XYZ', slug: 'ponte-preta' })).toBe('Ponte Preta');
  });

  it('sem slug, cai na sigla', () => {
    expect(clubName({ abreviacao: 'XYZ', slug: '' })).toBe('XYZ');
    expect(clubName(undefined)).toBe('?');
  });
});
