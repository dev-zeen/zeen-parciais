/**
 * Classificação do campeonato montada a partir das partidas do Cartola.
 * A API não tem tabela pronta: somamos os placares das rodadas já jogadas e
 * ordenamos pela posição oficial que vem nas partidas da rodada atual. Funções puras.
 */
import type { Match, Matches } from '@/models/Matches';

export type Form = Match['aproveitamento_mandante'][number];

export type StandingRow = {
  clubId: number;
  /** Posição oficial (0 quando a API não informa) */
  position: number;
  points: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  /** Últimos 5 jogos, como a API devolve */
  form: Form[];
  /** Faixa informada pela fonte (ge); sem ela, vale `zoneOf(position)` */
  zone?: Zone;
  /** Nome do clube na fonte, para quando o Cartola não traz o clube */
  name?: string;
};

export type Zone =
  | 'libertadores'
  | 'pre-libertadores'
  | 'possivel-libertadores'
  | 'sul-americana'
  | 'rebaixamento';

/**
 * Faixas da tabela do Brasileirão 2026 (vagas para 2027), num lugar só.
 * As vagas mudam com os títulos da Copa do Brasil e da Libertadores e com
 * rebaixamentos: ajuste aqui quando a situação mudar.
 * Situação em 03/12/2026: G7 (Palmeiras campeão da Libertadores); o 8º vira
 * vaga se o Grêmio, finalista da Copa do Brasil, for rebaixado.
 * `until`: última posição da faixa; as faixas vêm em ordem.
 */
export const ZONES: { zone: Exclude<Zone, 'rebaixamento'>; until: number; label: string }[] = [
  { zone: 'libertadores', until: 5, label: 'Libertadores' },
  { zone: 'pre-libertadores', until: 7, label: 'Pré-Libertadores' },
  { zone: 'possivel-libertadores', until: 8, label: 'Pode virar Libertadores' },
  { zone: 'sul-americana', until: 13, label: 'Sul-Americana' },
];

/** Últimas posições, que caem para a Série B */
export const RELEGATED = 4;

/** Faixa da posição numa liga de `total` clubes (20 no Brasileirão). */
export function zoneOf(position: number, total = 20): Zone | undefined {
  if (position <= 0) return undefined;
  if (position > total - RELEGATED) return 'rebaixamento';
  return ZONES.find((item) => position <= item.until)?.zone;
}

const score = (value: unknown): number | undefined => {
  if (value === null || value === undefined || value === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const emptyRow = (clubId: number): StandingRow => ({
  clubId,
  position: 0,
  points: 0,
  played: 0,
  wins: 0,
  draws: 0,
  losses: 0,
  goalsFor: 0,
  goalsAgainst: 0,
  goalDiff: 0,
  form: [],
});

const isScored = (match: Match) =>
  score(match.placar_oficial_mandante) !== undefined &&
  score(match.placar_oficial_visitante) !== undefined;

/** true quando algum jogo da rodada atual já tem placar (em andamento ou encerrado). */
export const hasLiveScores = (current?: Matches) => !!current?.partidas?.some(isScored);

/**
 * `played`: rodadas já encerradas (placares somados). `current`: partidas da rodada
 * atual, de onde saem a posição oficial e os últimos 5 jogos de cada clube.
 * Jogos sem placar (adiados ou não iniciados) não contam; uma partida repetida em
 * duas rodadas (remarcada) conta uma vez só.
 * Quando a rodada atual já tem placares, eles entram na soma e a tabela é
 * reordenada por pontos (a posição oficial da API é a de antes da rodada).
 */
export function buildStandings(played: Matches[], current?: Matches): StandingRow[] {
  const live = hasLiveScores(current);
  const rows = new Map<number, StandingRow>();
  const rowOf = (clubId: number) => {
    let row = rows.get(clubId);
    if (!row) {
      row = emptyRow(clubId);
      rows.set(clubId, row);
    }
    return row;
  };

  for (const match of current?.partidas ?? []) {
    const home = rowOf(match.clube_casa_id);
    const away = rowOf(match.clube_visitante_id);
    home.position = match.clube_casa_posicao || 0;
    away.position = match.clube_visitante_posicao || 0;
    home.form = match.aproveitamento_mandante ?? [];
    away.form = match.aproveitamento_visitante ?? [];
  }

  const counted = new Set<number>();
  const rounds = live && current ? [...played, current] : played;
  for (const round of rounds) {
    for (const match of round.partidas ?? []) {
      const homeGoals = score(match.placar_oficial_mandante);
      const awayGoals = score(match.placar_oficial_visitante);
      if (homeGoals === undefined || awayGoals === undefined) continue;
      if (counted.has(match.partida_id)) continue;
      counted.add(match.partida_id);

      const home = rowOf(match.clube_casa_id);
      const away = rowOf(match.clube_visitante_id);
      home.played += 1;
      away.played += 1;
      home.goalsFor += homeGoals;
      home.goalsAgainst += awayGoals;
      away.goalsFor += awayGoals;
      away.goalsAgainst += homeGoals;

      if (homeGoals > awayGoals) {
        home.wins += 1;
        away.losses += 1;
      } else if (homeGoals < awayGoals) {
        away.wins += 1;
        home.losses += 1;
      } else {
        home.draws += 1;
        away.draws += 1;
      }
    }
  }

  const list = [...rows.values()].map((row) => ({
    ...row,
    points: row.wins * 3 + row.draws,
    goalDiff: row.goalsFor - row.goalsAgainst,
  }));

  if (live) {
    // Ao vivo: critérios da CBF (pontos, vitórias, saldo, gols pró) e, no empate,
    // a posição de antes da rodada. A posição passa a ser a da tabela ao vivo.
    return list
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.wins - a.wins ||
          b.goalDiff - a.goalDiff ||
          b.goalsFor - a.goalsFor ||
          (a.position || 99) - (b.position || 99)
      )
      .map((row, index) => ({ ...row, position: index + 1 }));
  }

  // Posição oficial primeiro (já aplica os critérios de desempate da CBF);
  // sem ela, pontos, vitórias, saldo e gols pró.
  return list.sort(
    (a, b) =>
      (a.position || 99) - (b.position || 99) ||
      b.points - a.points ||
      b.wins - a.wins ||
      b.goalDiff - a.goalDiff ||
      b.goalsFor - a.goalsFor
  );
}
