/**
 * Classificação do campeonato montada a partir das partidas da nossa API.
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
  /** Últimos 5 jogos, do mais antigo ao mais recente */
  form: Form[];
  /** Nome do clube na fonte, para quando a rodada não traz o clube */
  name?: string;
};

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
  // Resultados por clube para os últimos 5 jogos: [momento do jogo, resultado]
  const results = new Map<number, [number, Form][]>();
  const addResult = (clubId: number, at: number, result: Form) =>
    results.set(clubId, [...(results.get(clubId) ?? []), [at, result]]);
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

      // Jogo ainda em andamento soma na tabela ao vivo, mas não vira resultado.
      const finished = round !== current || match.status_transmissao_tr === 'ENCERRADA';
      if (finished) {
        const at = match.timestamp ?? round.rodada;
        const homeResult: Form = homeGoals > awayGoals ? 'v' : homeGoals < awayGoals ? 'd' : 'e';
        const awayResult: Form = homeResult === 'v' ? 'd' : homeResult === 'd' ? 'v' : 'e';
        addResult(match.clube_casa_id, at, homeResult);
        addResult(match.clube_visitante_id, at, awayResult);
      }
    }
  }

  // A API própria não manda o aproveitamento: sai dos placares somados.
  for (const row of rows.values()) {
    if (row.form.length > 0) continue;
    row.form = (results.get(row.clubId) ?? [])
      .sort((a, b) => a[0] - b[0])
      .slice(-5)
      .map(([, result]) => result);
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
  // sem ela, pontos, vitórias, saldo e gols pró. A API própria não manda a posição
  // oficial (vem 0), então a colocação é a ordem da tabela.
  return list
    .sort(
      (a, b) =>
        (a.position || 99) - (b.position || 99) ||
        b.points - a.points ||
        b.wins - a.wins ||
        b.goalDiff - a.goalDiff ||
        b.goalsFor - a.goalsFor
    )
    .map((row, index) => ({ ...row, position: index + 1 }));
}
