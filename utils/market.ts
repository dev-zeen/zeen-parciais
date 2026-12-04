import { MARKET_STATUS_NAME } from '@/constants/Market';

type IsLineupLockedParams = {
  /** `status_mercado` da API; undefined enquanto o status carrega */
  status?: number;
  /** Fechamento do mercado em segundos (formato da API do Cartola) */
  closingTimestamp?: number;
  nowMs: number;
};

/**
 * Escalação bloqueada para edição: o mercado não está aberto ou o prazo de fechamento
 * já passou. O status da API pode levar alguns instantes para virar depois do prazo, e
 * nesse intervalo a API já recusa o salvamento.
 */
export function isLineupLocked({ status, closingTimestamp, nowMs }: IsLineupLockedParams) {
  if (status !== MARKET_STATUS_NAME.ABERTO) return true;
  if (!closingTimestamp) return false;
  return nowMs >= closingTimestamp * 1000;
}

type IsSeasonOverParams = {
  /** `status_mercado` da API */
  status?: number;
  /** `game_over` da API */
  gameOver?: boolean;
};

/**
 * Temporada encerrada: a API marca `status_mercado` 6 (fim de temporada) e `game_over`.
 * Nesse estado não há rodada em andamento, `/atletas/pontuados` volta vazio (204) e o
 * mercado só reabre na próxima temporada.
 */
export function isSeasonOver({ status, gameOver }: IsSeasonOverParams) {
  return status === MARKET_STATUS_NAME.FIM_DE_TEMPORADA || !!gameOver;
}

/** Mesmo ciclo das parciais e da barra de atualização. */
export const MARKET_STATUS_REFETCH_MS = 1000 * 30;
/** Depois do horário de fechamento a API pode levar alguns segundos para virar. */
export const AFTER_CLOSING_RETRY_MS = 1000 * 5;
/** Temporada encerrada: nada muda por semanas; basta conferir de vez em quando. */
export const SEASON_OVER_REFETCH_MS = 1000 * 60 * 10;

/**
 * Intervalo da próxima busca do status do mercado. Com o mercado aberto, busca no
 * horário de fechamento (se vier antes do próximo ciclo de 30 s) e repete a cada 5 s
 * até a API mostrar o mercado fechado, para o app aberto trocar na hora para o fluxo
 * de rodada ao vivo.
 */
export function marketStatusRefetchInterval({
  status,
  closingTimestamp,
  nowMs,
}: IsLineupLockedParams) {
  if (status === MARKET_STATUS_NAME.FIM_DE_TEMPORADA) return SEASON_OVER_REFETCH_MS;
  if (status !== MARKET_STATUS_NAME.ABERTO || !closingTimestamp) return MARKET_STATUS_REFETCH_MS;
  const untilClosing = closingTimestamp * 1000 - nowMs;
  if (untilClosing <= 0) return AFTER_CLOSING_RETRY_MS;
  return Math.min(MARKET_STATUS_REFETCH_MS, untilClosing);
}
