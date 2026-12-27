import { POSITION_ID, STATUS_ID } from '@/constants/FantasyIds';
import type { Club, IClub } from '@/models/Club';
import type { Market, MarketStatus } from '@/models/Market';
import type { Match, Matches } from '@/models/Matches';
import type { Appreciations, PlayerHistoryStats, PlayerStatus, TopPlayer } from '@/models/Player';
import type { FullPlayer, IPlayerStats, IPositions, PlayerStats } from '@/models/Stats';

import type {
  FantasyClub,
  FantasyLivePartials,
  FantasyMarketBoard,
  FantasyMarketPlayer,
  FantasyMarketStatusView,
  FantasyMatch,
  FantasyPhase,
  FantasyPlayerRound,
  FantasyPlayerScore,
  FantasyValuationPreview,
} from '../types';

export const POSITIONS: IPositions = {
  '1': { id: 1, nome: 'Goleiro', abreviacao: 'gol' },
  '2': { id: 2, nome: 'Lateral', abreviacao: 'lat' },
  '3': { id: 3, nome: 'Zagueiro', abreviacao: 'zag' },
  '4': { id: 4, nome: 'Meia', abreviacao: 'mei' },
  '5': { id: 5, nome: 'Atacante', abreviacao: 'ata' },
  '6': { id: 6, nome: 'Técnico', abreviacao: 'tec' },
};

export const PLAYER_STATUSES: PlayerStatus = {
  '2': { id: 2, nome: 'Dúvida' },
  '3': { id: 3, nome: 'Suspenso' },
  '5': { id: 5, nome: 'Contundido' },
  '6': { id: 6, nome: 'Nulo' },
  '7': { id: 7, nome: 'Provável' },
};

const PHASE_STATUS: Record<FantasyPhase, MarketStatus['status_mercado']> = {
  MARKET_OPEN: 1,
  LIVE: 2,
  REVIEW: 2,
  WAITING_NEXT_ROUND: 3,
  PRE_SEASON: 3,
  MAINTENANCE: 4,
  SEASON_ENDED: 6,
};

const toMoney = (cents: number | null | undefined) => (cents ?? 0) / 100;

const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export function toClub(club: FantasyClub): Club {
  const shield = club.shieldUrl ?? '';
  return {
    id: club.id,
    nome: club.name,
    abreviacao: club.shortName,
    slug: slugify(club.name),
    apelido: club.name,
    nome_fantasia: club.name,
    escudos: { '60x60': shield, '45x45': shield, '30x30': shield },
  };
}

export function toClubMap(clubs: FantasyClub[]): IClub {
  return Object.fromEntries(clubs.map((club) => [String(club.id), toClub(club)]));
}

function closing(iso: string | null) {
  if (!iso) return { dia: 0, mes: 0, ano: 0, hora: 0, minuto: 0, timestamp: 0 };
  const date = new Date(iso);
  return {
    dia: date.getDate(),
    mes: date.getMonth() + 1,
    ano: date.getFullYear(),
    hora: date.getHours(),
    minuto: date.getMinutes(),
    timestamp: Math.floor(date.getTime() / 1000),
  };
}

export function toMarketStatus(view: FantasyMarketStatusView): MarketStatus {
  const limits = { criacao: 0, participacao: 0 };
  return {
    rodada_atual: view.round?.number ?? 0,
    status_mercado: PHASE_STATUS[view.phase],
    esquema_default_id: 3,
    cartoleta_inicial: toMoney(view.season.initialBudgetCents),
    max_ligas_free: 0,
    max_ligas_pro: 0,
    max_ligas_matamata_free: 0,
    max_criar_ligas_matamata_free: 0,
    max_ligas_matamata_pro: 0,
    max_ligas_patrocinadas_free: 0,
    max_ligas_patrocinadas_pro_num: 0,
    max_atletas_favoritos_free: 0,
    max_atletas_favoritos_pro: 0,
    game_over: view.phase === 'SEASON_ENDED',
    temporada: view.season.year,
    campeonato: view.season.championship,
    reativar: false,
    exibe_sorteio_pro: false,
    fechamento: closing(view.marketClosesAt),
    limites_competicao: {},
    limites_competicoes: { pontos_corridos: { free: limits, pro: limits } },
    times_escalados: view.lineupsCount ?? 0,
    mercado_pos_rodada: false,
    novo_mes_ranking: false,
    degustacao_gatomestre: false,
    bola_rolando: view.phase === 'LIVE',
    nome_rodada: view.round ? `Rodada ${view.round.number}` : '',
    rodada_final: 38,
  };
}

export function toMarket(board: FantasyMarketBoard): Market {
  const atletas: FullPlayer[] = board.players.map((player) => ({
    atleta_id: player.id,
    apelido: player.nickname,
    apelido_abreviado: player.nickname,
    entrou_em_campo: player.games > 0,
    nome: player.name,
    foto: player.photoUrl ?? '',
    posicao_id: POSITION_ID[player.position],
    clube_id: player.clubId,
    jogos_num: player.games,
    media_num: Number(player.averagePoints) || 0,
    pontos_num: Number(player.lastPoints) || 0,
    preco_num: toMoney(player.priceCents),
    rodada_id: board.round.number,
    slug: slugify(player.nickname),
    status_id: STATUS_ID[player.status],
    variacao_num: toMoney(player.lastVariationCents),
  }));
  return { atletas, clubes: toClubMap(board.clubs), posicoes: POSITIONS, status: PLAYER_STATUSES };
}

const pad = (value: number) => String(value).padStart(2, '0');

function localDateTime(iso: string) {
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}:00`;
}

const TRANSMISSION: Record<FantasyMatch['status'], Match['status_transmissao_tr']> = {
  SCHEDULED: 'CRIADA',
  POSTPONED: 'CRIADA',
  LIVE: 'EM_ANDAMENTO',
  FINISHED: 'ENCERRADA',
};

export function toMatches(round: number, matches: FantasyMatch[]): Matches {
  const clubs = matches.flatMap((match) => [match.home, match.away]);
  return {
    rodada: round,
    clubes: toClubMap(clubs),
    partidas: matches.map((match) => ({
      aproveitamento_mandante: [],
      aproveitamento_visitante: [],
      campeonato_id: 0,
      clube_casa_id: match.home.id,
      clube_casa_posicao: 0,
      clube_visitante_id: match.away.id,
      clube_visitante_posicao: 0,
      local: '',
      partida_data: localDateTime(match.kickoffAt),
      partida_id: match.id,
      placar_oficial_mandante: match.homeScore,
      placar_oficial_visitante: match.awayScore,
      status_transmissao_tr: TRANSMISSION[match.status],
      timestamp: Math.floor(new Date(match.kickoffAt).getTime() / 1000),
      transmissao: { label: '', url: '' },
      valida: match.counts && match.status !== 'POSTPONED',
    })),
  };
}

export function toScoredFromRound(
  round: number,
  scores: FantasyPlayerScore[],
  board: FantasyMarketBoard | null
): PlayerStats {
  const photos = new Map(board?.players.map((player) => [player.id, player.photoUrl]));
  const atletas: IPlayerStats = {};
  scores
    .filter((score) => score.played)
    .forEach((score) => {
      atletas[String(score.playerId)] = {
        id: String(score.playerId),
        apelido: score.nickname,
        foto: photos.get(score.playerId) ?? '',
        pontuacao: Number(score.points) || 0,
        posicao_id: POSITION_ID[score.position],
        clube_id: score.club.id,
        scout: score.scouts,
        entrou_em_campo: true,
      };
    });
  return {
    atletas,
    clubes: toClubMap(scores.map((score) => score.club)),
    posicoes: POSITIONS,
    rodada: round,
    total_atletas: Object.keys(atletas).length,
  };
}

export function toScoredFromPartials(
  round: number,
  partials: FantasyLivePartials,
  board: FantasyMarketBoard
): PlayerStats {
  const byId = new Map(board.players.map((player) => [player.id, player]));
  const atletas: IPlayerStats = {};
  partials.players
    .filter((score) => score.played)
    .forEach((score) => {
      const player = byId.get(score.playerId);
      if (!player) return;
      atletas[String(score.playerId)] = {
        id: String(score.playerId),
        apelido: player.nickname,
        foto: player.photoUrl ?? '',
        pontuacao: Number(score.points) || 0,
        posicao_id: POSITION_ID[player.position],
        clube_id: player.clubId,
        scout: score.scouts,
        entrou_em_campo: true,
      };
    });
  return {
    atletas,
    clubes: toClubMap(board.clubs),
    posicoes: POSITIONS,
    rodada: round,
    total_atletas: Object.keys(atletas).length,
  };
}

export function toAppreciations(
  preview: FantasyValuationPreview,
  board: FantasyMarketBoard
): Appreciations {
  const positionById = new Map(
    board.players.map((player) => [player.id, POSITION_ID[player.position]])
  );
  const atletas: Appreciations['atletas'] = {};
  preview.players.forEach((entry) => {
    const position = positionById.get(entry.playerId);
    if (position)
      atletas[String(entry.playerId)] = {
        posicao_id: position,
        variacao_num: toMoney(entry.deltaCents),
      };
  });
  return { atletas };
}

export function toPlayerHistory(
  playerId: number,
  rounds: FantasyPlayerRound[]
): PlayerHistoryStats {
  let total = 0;
  let games = 0;
  return [...rounds]
    .sort((a, b) => a.roundNumber - b.roundNumber)
    .map((round) => {
      if (round.played && round.points != null) {
        total += Number(round.points);
        games += 1;
      }
      return {
        atleta_id: playerId,
        rodada_id: round.roundNumber,
        pontos: round.played ? Number(round.points ?? 0) : null,
        preco: round.priceAfterCents == null ? null : toMoney(round.priceAfterCents),
        variacao: round.variationCents == null ? null : toMoney(round.variationCents),
        media: games > 0 ? Math.round((total / games) * 100) / 100 : null,
      };
    });
}

export type HighlightKind = 'starters' | 'captains' | 'reserves';

const HIGHLIGHT_COUNT: Record<HighlightKind, (player: FantasyMarketPlayer) => number> = {
  starters: (player) => player.selections,
  captains: (player) => player.captainSelections,
  reserves: (player) => player.reserveSelections,
};

export function toTopPlayers(board: FantasyMarketBoard, kind: HighlightKind): TopPlayer[] {
  const count = HIGHLIGHT_COUNT[kind];
  const clubs = new Map(board.clubs.map((club) => [club.id, club]));
  return board.players
    .filter((player) => count(player) > 0 && clubs.has(player.clubId))
    .sort((a, b) => count(b) - count(a))
    .map((player) => {
      const club = clubs.get(player.clubId)!;
      const position = POSITIONS[String(POSITION_ID[player.position])];
      return {
        posicao: position.nome,
        posicao_abreviacao: position.abreviacao,
        clube: club.shortName,
        clube_nome: club.name,
        escudo_clube: club.shieldUrl ?? '',
        Atleta: {
          nome: player.name,
          apelido: player.nickname,
          apelido_abreviado: player.nickname,
          foto: player.photoUrl ?? '',
          atleta_id: player.id,
          preco_editorial: player.priceCents / 100,
        },
        clube_id: player.clubId,
        escalacoes: count(player),
      };
    });
}
