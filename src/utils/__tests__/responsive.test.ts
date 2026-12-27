import { describe, expect, it } from '@jest/globals';

import { chunkRows, responsiveLayout } from '../responsive';

describe('responsiveLayout', () => {
  it('celular em pé: uma coluna', () => {
    expect(responsiveLayout(402, 874)).toEqual({ isWide: false, isShort: false });
  });

  it('celular deitado: duas colunas e pouca altura', () => {
    expect(responsiveLayout(750, 402)).toEqual({ isWide: true, isShort: true });
  });

  it('iPad inteiro: duas colunas; janela estreita: uma', () => {
    expect(responsiveLayout(834, 1210)).toEqual({ isWide: true, isShort: false });
    expect(responsiveLayout(375, 1210)).toEqual({ isWide: false, isShort: false });
  });
});

describe('chunkRows', () => {
  it('agrupa mantendo a ordem e deixa a última linha incompleta', () => {
    expect(chunkRows([1, 2, 3], 2)).toEqual([[1, 2], [3]]);
    expect(chunkRows([1, 2], 1)).toEqual([[1], [2]]);
    expect(chunkRows([], 2)).toEqual([]);
  });
});
