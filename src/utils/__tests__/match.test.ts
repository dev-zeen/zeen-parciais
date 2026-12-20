import { describe, expect, it } from '@jest/globals';

import { hasMatchInProgress } from '@/utils/match';

type Status = 'CRIADA' | 'EM_ANDAMENTO' | 'ENCERRADA';
const round = (...statuses: Status[]) => ({
  partidas: statuses.map((status) => ({ status_transmissao_tr: status })) as never,
});

describe('hasMatchInProgress', () => {
  it('rodada antes do início: sem jogos em andamento', () => {
    expect(hasMatchInProgress(round('CRIADA', 'CRIADA'))).toBe(false);
  });
  it('primeira partida iniciada', () => {
    expect(hasMatchInProgress(round('EM_ANDAMENTO', 'CRIADA'))).toBe(true);
  });
  it('uma finalizada e outra em andamento', () => {
    expect(hasMatchInProgress(round('ENCERRADA', 'EM_ANDAMENTO'))).toBe(true);
  });
  it('intervalo entre partidas', () => {
    expect(hasMatchInProgress(round('ENCERRADA', 'CRIADA'))).toBe(false);
  });
  it('todas finalizadas', () => {
    expect(hasMatchInProgress(round('ENCERRADA', 'ENCERRADA'))).toBe(false);
  });
  it('sem dados', () => {
    expect(hasMatchInProgress(undefined)).toBe(false);
    expect(hasMatchInProgress({ partidas: [] })).toBe(false);
  });
});
