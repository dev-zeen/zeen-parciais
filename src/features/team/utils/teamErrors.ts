import { apiErrorCode, isNetworkError } from '@/lib/http';

const MESSAGES: Record<string, string> = {
  team_missing: 'Crie seu time antes de escalar.',
  market_closed: 'O mercado fechou. A escalação não pode mais mudar nesta rodada.',
  over_budget: 'A escalação custa mais do que o seu patrimônio.',
  formation_mismatch: 'Os jogadores não batem com o esquema escolhido.',
  invalid_formation: 'Esse esquema tático não existe.',
  lineup_size: 'Complete os 12 titulares antes de salvar.',
  duplicate_player: 'O mesmo jogador aparece duas vezes na escalação.',
  captain_coach: 'O técnico não pode ser capitão nem vice.',
  captain_not_in_lineup: 'O capitão e o vice precisam estar entre os titulares.',
  captain_vice_same: 'Escolha jogadores diferentes para capitão e vice.',
  player_not_in_round: 'Um dos jogadores não joga nesta rodada.',
  player_unavailable: 'Um dos jogadores não está disponível no mercado.',
  reserve_coach: 'O técnico não fica no banco.',
  reserve_count: 'O banco tem no máximo um reserva por posição.',
  reserve_position_taken: 'Já existe um reserva nessa posição.',
  luxury_reserve_not_on_bench: 'O reserva de luxo precisa ser um dos seus reservas.',
  reserve_too_expensive:
    'O reserva precisa custar no máximo o mesmo que o titular mais barato da posição.',
};

export function teamErrorMessage(error: unknown): string {
  if (isNetworkError(error)) return 'Sem conexão com o Fantasy BR. Verifique a internet.';
  const code = apiErrorCode(error);
  return (code && MESSAGES[code]) ?? 'Não foi possível salvar o time. Tente de novo.';
}
