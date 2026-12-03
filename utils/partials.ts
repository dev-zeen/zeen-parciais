import { FullClubInfo, Substitutions } from '@/models/Club';
import { FullPlayer, Player, PlayerStats } from '@/models/Stats';

type ClubsWithRoundPartial = {
  club: string;
  partial: number;
  captain: Player;
  players: (false | Player)[];
};

type Club = {
  atletas: number[];
  capitao: string;
};

export type ClubsByLeagueUtils = Record<string, Club>;

export function onGetClubsLeagueWithPartial(
  clubs: ClubsByLeagueUtils,
  stats: PlayerStats
): ClubsWithRoundPartial[] {
  const result: ClubsWithRoundPartial[] = Object.entries(clubs).map(([clubKey, item]) => {
    const players = item.atletas.map((playerId: number) => stats.atletas[playerId]).filter(Boolean);

    return {
      club: clubKey,
      partial: players.reduce((sum, player) => sum + (player as Player)?.pontuacao, 0),
      captain: stats.atletas[item.capitao],
      players,
    };
  });

  return result;
}

export function onCalculatePartialScore(
  players: FullPlayer[],
  captainId: number,
  playersPlayingNow?: PlayerStats
): number {
  const clubAtletas = players || [];
  const playerStats = playersPlayingNow?.atletas || {};

  const points = clubAtletas.reduce((acc, { atleta_id }) => {
    const playerPlayingNow = playerStats[atleta_id];

    if (playerPlayingNow) {
      return acc + playerPlayingNow.pontuacao;
    }

    return acc;
  }, 0);

  const captain = playerStats[captainId];
  const captainPoints = captain?.pontuacao || 0;
  const totalPoints = points + captainPoints * 0.5;

  return totalPoints;
}

export function onGetPlayersHaveAlreadyPlayed(players: FullPlayer[], stats: PlayerStats) {
  const count = players.reduce((acc, current) => {
    if (stats.atletas[current.atleta_id]) {
      acc += 1;
    }
    return acc;
  }, 0);

  return count;
}

/**
 * Capitão efetivo da rodada. No Cartola, quem entra no lugar do capitão (reserva comum ou
 * reserva de luxo) herda a braçadeira e o multiplicador. A API mantém o capitao_id original
 * e informa a troca só em /time/substituicoes, então o app resolve aqui.
 */
export function onGetEffectiveCaptain(
  captainId: number | null | undefined,
  replaces?: Substitutions[]
): number {
  let captain = captainId ?? 0;
  if (!captain || !replaces?.length) return captain;
  // Encadeia por segurança, mas cada jogador sai no máximo uma vez.
  for (let i = 0; i < replaces.length; i += 1) {
    const replace = replaces.find((item) => item.saiu?.atleta_id === captain);
    if (!replace?.entrou?.atleta_id || replace.entrou.atleta_id === captain) break;
    captain = replace.entrou.atleta_id;
  }
  return captain;
}

/**
 * Escalação por ids (ligas e Copa) com as substituições aplicadas: quem saiu dá lugar a quem
 * entrou, e o capitão passa a ser quem o substituiu.
 */
export function onApplySubstitutionsToIds(
  athletes: number[],
  captainId: number | null | undefined,
  replaces?: Substitutions[]
): { athletes: number[]; captain: number } {
  const swap = new Map(
    (replaces ?? []).map((item) => [item.saiu?.atleta_id, item.entrou?.atleta_id] as const)
  );
  return {
    athletes: athletes.map((id) => swap.get(id) ?? id),
    captain: onGetEffectiveCaptain(captainId, replaces),
  };
}

export function onUpdateTeamWithSubstitutedPlayers(club: FullClubInfo, replaces?: Substitutions[]) {
  let playersUpdated = [...(club.atletas ?? [])];
  let reservesUpdated = [...(club.reservas ?? [])];

  if (replaces) {
    replaces.forEach((replace) => {
      const playerJoined = replace.entrou;
      const playerOut = replace.saiu;

      playersUpdated = playersUpdated.map((item) =>
        item.atleta_id === playerOut.atleta_id ? playerJoined : item
      );

      reservesUpdated = reservesUpdated.map((item) =>
        item.atleta_id === playerJoined.atleta_id ? playerOut : item
      );
    });
  }

  return {
    playersUpdated,
    reservesUpdated,
  };
}

export const onGetCurrentCountPlayerIsPlayedByTeam = (
  players: FullPlayer[],
  playerStats: PlayerStats
) => {
  const playersPlayed = players
    .map((player) => playerStats.atletas[player.atleta_id])
    .filter((item) => item?.entrou_em_campo ?? false);

  return playersPlayed.length;
};
