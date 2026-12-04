/**
 * Resumo da temporada encerrada (tela de Início no `game_over`). Funções puras.
 */
import type { RankingLevel, TeamHistoryRound } from '@/models/Club';
import type {
  NationalChampion,
  NationalChampions,
  SeasonAverageRound,
  SeasonRankingMonth,
} from '@/models/Season';

/** Rodada que fecha o primeiro turno do Brasileirão */
const FIRST_HALF_LAST_ROUND = 19;

export type SeasonRecapRound = {
  round: number;
  points: number;
  /** Média geral de todos os times na rodada; undefined se a API não trouxe */
  generalPoints?: number;
  aboveAverage: boolean;
};

export type SeasonRecap = {
  rounds: SeasonRecapRound[];
  /** Rodadas com média geral para comparar */
  roundsCompared: number;
  roundsAboveAverage: number;
  /** Maior sequência de rodadas seguidas acima da média geral */
  longestAboveStreak: number;
  /** Média de pontos por rodada (só rodadas pontuadas) */
  average: number;
  /** Média geral por rodada de todos os times */
  generalAverage?: number;
  firstHalfPoints: number;
  secondHalfPoints: number;
  finalPatrimony?: number;
  generalFinalPatrimony?: number;
};

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function buildSeasonRecap(
  history?: TeamHistoryRound[],
  averages?: SeasonAverageRound[] | null
): SeasonRecap {
  const sorted = [...(history ?? [])].sort((a, b) => a.rodada_id - b.rodada_id);
  const averageByRound = new Map((averages ?? []).map((item) => [item.rodada_id, item]));

  const rounds = sorted.map((item): SeasonRecapRound => {
    const generalPoints = averageByRound.get(item.rodada_id)?.pontos;
    const points = item.pontos ?? 0;
    return {
      round: item.rodada_id,
      points,
      generalPoints,
      aboveAverage: generalPoints !== undefined && points > generalPoints,
    };
  });

  const compared = rounds.filter((item) => item.generalPoints !== undefined);
  let longestAboveStreak = 0;
  let streak = 0;
  compared.forEach((item) => {
    streak = item.aboveAverage ? streak + 1 : 0;
    longestAboveStreak = Math.max(longestAboveStreak, streak);
  });

  const scored = rounds.filter((item) => item.points !== 0);
  const sortedAverages = [...(averages ?? [])].sort((a, b) => a.rodada_id - b.rodada_id);

  return {
    rounds,
    roundsCompared: compared.length,
    roundsAboveAverage: compared.filter((item) => item.aboveAverage).length,
    longestAboveStreak,
    average: scored.length ? sum(scored.map((item) => item.points)) / scored.length : 0,
    generalAverage: sortedAverages.length
      ? sum(sortedAverages.map((item) => item.pontos)) / sortedAverages.length
      : undefined,
    firstHalfPoints: sum(
      rounds.filter((item) => item.round <= FIRST_HALF_LAST_ROUND).map((item) => item.points)
    ),
    secondHalfPoints: sum(
      rounds.filter((item) => item.round > FIRST_HALF_LAST_ROUND).map((item) => item.points)
    ),
    finalPatrimony: sorted.at(-1)?.patrimonio,
    generalFinalPatrimony: sortedAverages.at(-1)?.patrimonio,
  };
}

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export type SeasonLevelMonth = {
  month: number;
  monthLabel: string;
  position: number;
  level?: RankingLevel;
};

/** Nível de cada mês, em ordem; mês desconhecido ou sem nível na tabela fica sem `level`. */
export function buildSeasonLevels(
  months?: SeasonRankingMonth[] | null,
  levels?: RankingLevel[]
): SeasonLevelMonth[] {
  return [...(months ?? [])]
    .filter((item) => item.mes >= 1 && item.mes <= 12)
    .sort((a, b) => a.mes - b.mes)
    .map((item) => ({
      month: item.mes,
      monthLabel: MONTHS[item.mes - 1],
      position: item.posicao,
      level: levels?.find((level) => level.ranking_id === item.ranking_id),
    }));
}

/** Melhor mês: maior nível; no empate, a melhor posição. */
export function bestSeasonLevel(months: SeasonLevelMonth[]) {
  return months.reduce<SeasonLevelMonth | undefined>((best, item) => {
    if (!item.level) return best;
    if (!best?.level) return item;
    if (item.level.ranking_id !== best.level.ranking_id) {
      return item.level.ranking_id > best.level.ranking_id ? item : best;
    }
    return item.position < best.position ? item : best;
  }, undefined);
}

/** Ordem de exibição das ligas do Cartola; as demais vêm depois, na ordem da API. */
const CHAMPION_ORDER = ['nacional', 'pro', 'patrimonio'];

export function listNationalChampions(
  champions?: NationalChampions | null
): (NationalChampion & { key: string })[] {
  const entries = Object.entries(champions ?? {}).filter(
    (entry): entry is [string, NationalChampion] => !!entry[1]?.nome
  );
  const rank = (key: string) => {
    const index = CHAMPION_ORDER.indexOf(key);
    return index === -1 ? CHAMPION_ORDER.length : index;
  };
  return entries
    .map(([key, champion]) => ({ ...champion, key }))
    .sort((a, b) => rank(a.key) - rank(b.key));
}
