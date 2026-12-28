export class GoogleSignInError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(`Google Sign-In falhou (código ${code})`);
    this.name = 'GoogleSignInError';
    this.code = code;
  }
}

const NETWORK_ERROR = '7';
// SHA-1 ou package do build sem cliente Android no Google Cloud (docs/login-social.md).
const DEVELOPER_ERROR = '10';
const PLAY_SERVICES_NOT_AVAILABLE = 'PLAY_SERVICES_NOT_AVAILABLE';

export function googleSignInMessage(code: string): string {
  switch (code) {
    case NETWORK_ERROR:
      return 'Sem conexão com o Google. Verifique a internet e tente de novo.';
    case DEVELOPER_ERROR:
      return 'O login com Google não está liberado para esta versão do app (código 10). Entre com o e-mail ou crie uma conta.';
    case PLAY_SERVICES_NOT_AVAILABLE:
      return 'Atualize o Google Play Services para entrar com o Google, ou use o e-mail.';
    default:
      return `O Google não concluiu o login (código ${code}). Tente de novo ou use o e-mail.`;
  }
}
