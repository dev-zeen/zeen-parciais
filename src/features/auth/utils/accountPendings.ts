import type { AuthUser } from '../types';

export type AccountPending = 'EMAIL_UNVERIFIED';

/** O que falta na conta. Cada pendência nova entra aqui e precisa de um aviso no Perfil. */
export function accountPendings(user: AuthUser | null): AccountPending[] {
  if (!user) return [];
  return user.emailVerified ? [] : ['EMAIL_UNVERIFIED'];
}
