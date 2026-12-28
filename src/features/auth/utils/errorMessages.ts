import { apiErrorCode, isNetworkError } from '@/lib/http';

import { GoogleSignInError, googleSignInMessage } from './googleSignInError';

const MESSAGES: Record<string, string> = {
  invalid_credentials:
    'E-mail ou senha incorretos. Se ainda não tem conta, toque em "Criar conta".',
  invalid_code: 'Código inválido. Confira e tente de novo.',
  login_challenge_expired: 'O tempo para digitar o código acabou. Entre de novo.',
  account_blocked: 'Sua conta está bloqueada. Fale com o suporte.',
  account_deleted: 'Essa conta foi excluída.',
  admin_login_required: 'Contas de administrador entram pelo painel.',
  email_taken: 'Já existe uma conta com esse e-mail.',
  handle_taken: 'Esse apelido já está em uso.',
  team_name_taken: 'Já existe um time com esse nome. Escolha outro.',
  club_not_allowed: 'Escolha um clube brasileiro como time do coração.',
  underage: 'É preciso ter 18 anos ou mais para jogar.',
  terms_not_accepted: 'Aceite os termos de uso para continuar.',
  provider_not_configured: 'Esse login ainda não está disponível.',
  invalid_identity_token: 'Não deu para confirmar o login. Tente de novo.',
  email_required: 'Compartilhe o seu e-mail para criar a conta.',
  validation: 'Confira os campos e tente de novo.',
  password_reused: 'A nova senha precisa ser diferente da senha inicial.',
  invalid_cpf: 'CPF inválido. Confira os números.',
  cpf_taken: 'Já existe uma conta com esse CPF.',
  invalid_handle: 'Use de 3 a 21 letras, números, ponto ou _.',
  invalid_full_name: 'Digite o seu nome completo.',
  invalid_state: 'Escolha um estado válido.',
  code_expired: 'O código expirou. Peça um novo.',
  code_recently_sent: 'Aguarde um pouco antes de pedir outro código.',
  too_many_attempts: 'Muitas tentativas. Peça um novo código.',
  wrong_password: 'A senha atual não confere.',
  email_already_verified: 'Seu e-mail já está confirmado.',
};

export function authErrorMessage(error: unknown): string {
  if (error instanceof GoogleSignInError) return googleSignInMessage(error.code);
  if (isNetworkError(error)) return 'Sem conexão com o Fantasy BR. Verifique a internet.';
  const code = apiErrorCode(error);
  return (code && MESSAGES[code]) ?? 'Algo deu errado. Tente de novo em instantes.';
}
