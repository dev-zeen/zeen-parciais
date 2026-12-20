import { LINEUPS_DEFAULT_OBJECT } from '@/constants/Formations';
import type { FullClubInfo, MyClubDetails, Substitutions, TeamHistoryRound } from '@/models/Club';
import type { FullPlayer } from '@/models/Stats';
import { POSITION_ID, STATUS_ID } from '@/constants/FantasyIds';
import type { FantasyMarketBoard } from '@/features/game';
import type { SaveTeamPayload } from '@/utils/team';

import type {
  LineupPlayerView,
  LineupView,
  PublicTeamView,
  SaveLineupRequest,
  ScoredPlayerView,
  TeamRoundHistory,
  TeamRoundView,
  TeamView,
} from '../types';

const toMoney = (cents: number | null | undefined) => (cents ?? 0) / 100;

const FORMATION_ID: Record<string, number> = Object.fromEntries(
  Object.entries(LINEUPS_DEFAULT_OBJECT).map(([id, code]) => [code, Number(id)])
);

export const formationId = (code: string | null | undefined) => (code && FORMATION_ID[code]) || 4;

export const formationCode = (id: number) =>
  (LINEUPS_DEFAULT_OBJECT as Record<number, string>)[id] ?? '4-4-2';

type Stats = Map<number, FantasyMarketBoard['players'][number]>;

export function boardStats(board: FantasyMarketBoard | null | undefined): Stats {
  return new Map((board?.players ?? []).map((player) => [player.id, player]));
}

export function toFullPlayer(
  player: LineupPlayerView,
  round: number,
  stats: Stats,
  points?: number
): FullPlayer {
  const form = stats.get(player.id);
  return {
    atleta_id: player.id,
    apelido: player.nickname,
    apelido_abreviado: player.nickname,
    entrou_em_campo: points !== undefined,
    nome: player.name,
    foto: player.photoUrl ?? '',
    posicao_id: POSITION_ID[player.position],
    clube_id: player.club.id,
    jogos_num: form?.games ?? 0,
    media_num: Number(form?.averagePoints ?? 0),
    pontos_num: points ?? Number(form?.lastPoints ?? 0),
    preco_num: toMoney(player.priceCents),
    rodada_id: round,
    slug: player.nickname.toLowerCase(),
    status_id: STATUS_ID[player.status],
    variacao_num: toMoney(form?.lastVariationCents),
  };
}

function details(
  team: { id: number; name: string; coachName: string | null },
  formation: string
): MyClubDetails {
  return {
    temporada_inicial: 0,
    cor_fundo_escudo: '',
    cor_camisa: '',
    cor_borda_escudo: '',
    foto_perfil: '',
    nome_cartola: team.coachName ?? '',
    globo_id: '',
    nome: team.name,
    url_escudo_svg: '',
    url_escudo_png: '',
    url_camisa_svg: '',
    url_camisa_png: '',
    slug: String(team.id),
    cor_secundaria_estampa_escudo: '',
    cor_primaria_estampa_camisa: '',
    cor_secundaria_estampa_camisa: '',
    cor_primaria_estampa_escudo: '',
    rodada_time_id: 0,
    facebook_id: 0,
    tipo_escudo: 0,
    time_id: team.id,
    tipo_adorno: 0,
    esquema_id: formationId(formation),
    tipo_estampa_camisa: 0,
    tipo_estampa_escudo: 0,
    patrocinador1_id: 0,
    clube_id: 0,
    tipo_camisa: 0,
    patrocinador2_id: 0,
    assinante: false,
    simplificado: false,
    cadastro_completo: true,
    lgpd_removido: false,
    lgpd_quarentena: false,
  };
}

const EMPTY_RANKING = {
  anterior: { mes: 0, posicao: 0, ranking_id: 0 },
  atual: { mes: 0, posicao: 0, ranking_id: 0 },
  melhor_ranking_id: 0,
};

export function toMyClub(
  team: TeamView,
  lineup: LineupView | null,
  history: TeamRoundHistory[],
  board: FantasyMarketBoard | null,
  currentRound: number
): FullClubInfo {
  const stats = boardStats(board);
  const round = lineup?.roundNumber ?? currentRound;
  const reserveIds = new Set(lineup?.reserveIds ?? []);
  const players = (lineup?.players ?? []).map((player) => toFullPlayer(player, round, stats));
  const processed = history.filter((entry) => entry.processed);
  const last = processed.at(-1);
  return {
    atletas: players.filter((player) => !reserveIds.has(player.atleta_id)),
    reservas: players.filter((player) => reserveIds.has(player.atleta_id)),
    capitao_id: lineup?.captainId ?? 0,
    vice_capitao_id: lineup?.viceCaptainId ?? null,
    reserva_luxo_id: lineup?.luxuryReserveId ?? null,
    esquema_id: formationId(lineup?.formation),
    patrimonio: toMoney(team.equityCents),
    pontos: last?.points ?? 0,
    pontos_campeonato: processed.reduce((sum, entry) => sum + Number(entry.points), 0),
    ranking: EMPTY_RANKING,
    rodada_atual: round,
    time: details(team, lineup?.formation ?? '4-4-2'),
    valor_time: toMoney(lineup?.costCents),
    variacao_patrimonio: toMoney(last?.equityVariationCents),
    variacao_pontos: 0,
  };
}

export function toRoundClub(
  team: PublicTeamView | TeamView,
  roundView: TeamRoundView,
  board: FantasyMarketBoard | null
): FullClubInfo {
  const stats = boardStats(board);
  const round = roundView.round.number;
  const toPlayer = (entry: ScoredPlayerView) =>
    toFullPlayer(entry.player, round, stats, entry.played ? Number(entry.points) : undefined);
  const history =
    'rounds' in team ? team.rounds.find((entry) => entry.roundNumber === round) : undefined;
  return {
    atletas: roundView.players.filter((entry) => !entry.reserve).map(toPlayer),
    reservas: roundView.players.filter((entry) => entry.reserve).map(toPlayer),
    capitao_id: roundView.armbandPlayerId ?? roundView.captainId,
    vice_capitao_id: roundView.viceCaptainId,
    reserva_luxo_id: roundView.luxuryReserveId ?? null,
    esquema_id: formationId(roundView.formation),
    patrimonio: toMoney('equityCents' in team ? team.equityCents : history?.equityAfterCents),
    pontos: Number(roundView.points),
    pontos_campeonato: 'totalPoints' in team ? Number(team.totalPoints) : 0,
    ranking: EMPTY_RANKING,
    rodada_atual: round,
    time: details(team, roundView.formation),
    valor_time: 0,
    variacao_patrimonio: toMoney(history?.equityVariationCents),
    variacao_pontos: 0,
  };
}

export function toSubstitutions(
  roundView: TeamRoundView,
  board: FantasyMarketBoard | null
): Substitutions[] {
  const stats = boardStats(board);
  const round = roundView.round.number;
  const entered = roundView.players.filter((entry) => entry.reserve && entry.counted);
  const left = roundView.players.filter((entry) => !entry.reserve && !entry.counted);
  return entered.flatMap((entry) => {
    const index = left.findIndex((starter) => starter.player.position === entry.player.position);
    if (index < 0) return [];
    const [out] = left.splice(index, 1);
    return [
      {
        entrou: toFullPlayer(entry.player, round, stats, Number(entry.points)),
        saiu: toFullPlayer(out.player, round, stats),
        posicao_id: POSITION_ID[entry.player.position],
      },
    ];
  });
}

export function toTeamHistory(history: TeamRoundHistory[]): TeamHistoryRound[] {
  return history
    .filter((entry) => entry.processed)
    .map((entry) => ({
      rodada_id: entry.roundNumber,
      pontos: Number(entry.points),
      patrimonio: toMoney(entry.equityAfterCents),
    }));
}

export function defaultViceCaptain(
  payload: SaveTeamPayload,
  prices: Map<number, number>,
  positions: Map<number, number>
) {
  const candidates = payload.atletas.filter(
    (id): id is number => !!id && id !== payload.capitao && positions.get(id) !== POSITION_ID.TEC
  );
  return candidates.sort((a, b) => (prices.get(b) ?? 0) - (prices.get(a) ?? 0))[0] ?? 0;
}

export function toSaveLineupRequest(
  payload: SaveTeamPayload,
  viceCaptainId: number
): SaveLineupRequest {
  return {
    formation: formationCode(payload.esquema),
    playerIds: payload.atletas.filter((id): id is number => !!id),
    reserveIds: Object.values(payload.reservas).filter((id) => !!id),
    captainId: payload.capitao,
    viceCaptainId,
    luxuryReserveId: payload.reserva_luxo_id ?? null,
  };
}
