import { accountPendings } from '../utils/accountPendings';
import { useAuth } from './useAuth';

/** Fonte única das pendências da conta: usada pelo ponto da aba Perfil e pelos avisos da tela. */
export function useAccountPendings() {
  const { user } = useAuth();
  return accountPendings(user);
}
