import { Matches } from '@/models/Matches';
import { Player, PlayerStats } from '@/models/Stats';

export function onGetPartialScoreTeamByMatch(teamId: number, playerStats: PlayerStats) {
  if (playerStats) {
    const playersPlayedTeam = Object.entries(playerStats?.atletas)
      .map(([key, value]) => {
        return {
          ...value,
        };
      })
      .filter((item) => item.entrou_em_campo && item.clube_id === teamId);

    const totalScoreTeam = playersPlayedTeam.reduce(
      (sum, player) => sum + (player as Player)?.pontuacao,
      0
    );

    return totalScoreTeam;
  }
}

/**
 * Há pelo menos uma partida da rodada em andamento (status real vindo da API).
 * Antes do início, entre partidas e com todas encerradas, retorna false.
 */
export function hasMatchInProgress(matches?: Pick<Matches, 'partidas'> | null) {
  return (
    matches?.partidas?.some((match) => match.status_transmissao_tr === 'EM_ANDAMENTO') ?? false
  );
}
