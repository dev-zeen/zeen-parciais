import { describe, expect, it } from '@jest/globals';

import { MARKET_STATUS_NAME } from '@/constants/Market';
import {
  AFTER_CLOSING_RETRY_MS,
  MARKET_STATUS_REFETCH_MS,
  isLineupLocked,
  marketStatusRefetchInterval,
} from '@/utils/market';

const CLOSING = 1_700_000_000; // segundos

describe('isLineupLocked', () => {
  it('libera com o mercado aberto antes do fechamento', () => {
    expect(
      isLineupLocked({
        status: MARKET_STATUS_NAME.ABERTO,
        closingTimestamp: CLOSING,
        nowMs: CLOSING * 1000 - 1,
      })
    ).toBe(false);
  });

  it('bloqueia quando o prazo passou, mesmo com o status ainda aberto', () => {
    expect(
      isLineupLocked({
        status: MARKET_STATUS_NAME.ABERTO,
        closingTimestamp: CLOSING,
        nowMs: CLOSING * 1000,
      })
    ).toBe(true);
  });

  it('bloqueia com o mercado fechado, em atualização ou em manutenção', () => {
    for (const status of [
      MARKET_STATUS_NAME.FECHADO,
      MARKET_STATUS_NAME.EM_ATUALIZACAO,
      MARKET_STATUS_NAME.EM_MANUTENCAO,
    ]) {
      expect(isLineupLocked({ status, closingTimestamp: CLOSING, nowMs: 0 })).toBe(true);
    }
  });

  it('bloqueia enquanto o status não carregou', () => {
    expect(isLineupLocked({ status: undefined, nowMs: 0 })).toBe(true);
  });

  it('libera com o mercado aberto e sem prazo informado', () => {
    expect(isLineupLocked({ status: MARKET_STATUS_NAME.ABERTO, nowMs: 0 })).toBe(false);
  });
});

describe('marketStatusRefetchInterval', () => {
  const open = MARKET_STATUS_NAME.ABERTO;

  it('busca a cada 30 s longe do fechamento', () => {
    const nowMs = CLOSING * 1000 - 60 * 60 * 1000;
    expect(marketStatusRefetchInterval({ status: open, closingTimestamp: CLOSING, nowMs })).toBe(
      MARKET_STATUS_REFETCH_MS
    );
  });

  it('busca exatamente no horário de fechamento', () => {
    const nowMs = CLOSING * 1000 - 12_000;
    expect(marketStatusRefetchInterval({ status: open, closingTimestamp: CLOSING, nowMs })).toBe(
      12_000
    );
  });

  it('depois do fechamento, insiste a cada 5 s até a API fechar o mercado', () => {
    const nowMs = CLOSING * 1000 + 1;
    expect(marketStatusRefetchInterval({ status: open, closingTimestamp: CLOSING, nowMs })).toBe(
      AFTER_CLOSING_RETRY_MS
    );
  });

  it('mercado fechado segue o ciclo de 30 s', () => {
    expect(
      marketStatusRefetchInterval({
        status: MARKET_STATUS_NAME.FECHADO,
        closingTimestamp: CLOSING,
        nowMs: CLOSING * 1000 + 1,
      })
    ).toBe(MARKET_STATUS_REFETCH_MS);
  });
});
