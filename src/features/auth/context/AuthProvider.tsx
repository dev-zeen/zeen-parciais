import { useQueryClient } from '@tanstack/react-query';
import { ReactNode, createContext, useCallback, useEffect, useMemo, useState } from 'react';

import { apiErrorCode, isNetworkError, onSessionEnded, tokenStore } from '@/src/lib/http';
import useTeamLineupStore from '@/store/useTeamLineupStore';

import { authApi } from '../api/authApi';
import type { AuthSession, AuthStatus, AuthUser } from '../types';

export type AuthContextValue = {
  status: AuthStatus;
  isAuthenticated: boolean;
  user: AuthUser | null;
  signIn: (session: AuthSession) => Promise<void>;
  signOut: () => Promise<void>;
  reloadUser: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const resetLineup = useTeamLineupStore((state) => state.reset);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);

  const forget = useCallback(() => {
    setStatus('signedOut');
    setUser(null);
    resetLineup();
    queryClient.removeQueries({ queryKey: ['me'] });
  }, [queryClient, resetLineup]);

  const reloadUser = useCallback(async () => {
    try {
      setUser(await authApi.me());
      setStatus('signedIn');
    } catch (error) {
      if (isNetworkError(error)) {
        setStatus('signedIn');
        return;
      }
      if (apiErrorCode(error) || (error as { response?: unknown }).response) {
        await tokenStore.clear();
        forget();
      }
    }
  }, [forget]);

  useEffect(() => {
    tokenStore.get().then((tokens) => {
      if (tokens) reloadUser();
      else setStatus('signedOut');
    });
  }, [reloadUser]);

  useEffect(() => onSessionEnded(forget), [forget]);

  const signIn = useCallback(async (session: AuthSession) => {
    await tokenStore.set({ accessToken: session.accessToken, refreshToken: session.refreshToken });
    setUser(session.user);
    setStatus('signedIn');
  }, []);

  const signOut = useCallback(async () => {
    const tokens = await tokenStore.get();
    if (tokens) await authApi.logout(tokens.refreshToken).catch(() => undefined);
    await tokenStore.clear();
    forget();
  }, [forget]);

  const value = useMemo(
    () => ({ status, isAuthenticated: status === 'signedIn', user, signIn, signOut, reloadUser }),
    [status, user, signIn, signOut, reloadUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
