import { apiErrorCode, isNetworkError } from '@/lib/http';

const MESSAGES: Record<string, string> = {
  team_missing: 'Crie seu time antes de entrar em ligas.',
  email_not_verified: 'Confirme seu e-mail para criar ligas e aceitar convites.',
  invalid_league_name: 'O nome da liga precisa ter de 3 a 50 caracteres.',
  invalid_league_description: 'A descrição pode ter até 200 caracteres.',
  not_league_owner: 'Só o presidente da liga pode fazer isso.',
  owner_cannot_leave: 'O presidente não sai da liga. Transfira a presidência ou apague a liga.',
  league_started: 'A liga já começou.',
  league_too_small: 'A liga precisa de pelo menos 2 times para começar.',
  league_rounds_exceed_season: 'Não há rodadas suficientes na temporada para todas as fases da liga.',
  invalid_league_legs: 'Escolha turno único ou turno e returno.',
  league_not_knockout: 'Essa liga não é de mata-mata.',
  league_closed_to_requests: 'Essa liga só aceita convites.',
  already_member: 'Você já está nessa liga.',
  request_pending: 'Você já pediu para entrar nessa liga.',
  request_not_pending: 'Esse pedido já foi respondido.',
  already_league_owner: 'Esse membro já é o presidente.',
  invitation_pending: 'Já existe um convite pendente para essa pessoa.',
  invitee_not_found: 'Não encontramos ninguém com esse @apelido ou e-mail.',
  validation_failed: 'Confira os campos e tente de novo.',
};

export function leagueErrorMessage(error: unknown): string {
  if (isNetworkError(error)) return 'Sem conexão com o Fantasy BR. Verifique a internet.';
  const code = apiErrorCode(error);
  return (code && MESSAGES[code]) ?? 'Algo deu errado. Tente de novo em instantes.';
}

export const formatPoints = (points: number | null | undefined) =>
  points == null
    ? '-'
    : Number(points).toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

export const FORMAT_LABEL = {
  CLASSIC: 'Clássica',
  HEAD_TO_HEAD: 'Pontos corridos',
  KNOCKOUT: 'Mata-mata',
} as const;

const STAGE_LABEL: Record<string, string> = {
  FINAL: 'Final',
  SEMIFINAL: 'Semifinal',
  QUARTERFINAL: 'Quartas de final',
  ROUND_OF_16: 'Oitavas de final',
  ROUND_OF_32: '16 avos de final',
};

export const stageLabel = (name: string) =>
  STAGE_LABEL[name] ?? `Fase ${name.replace('ROUND_', '')}`;
