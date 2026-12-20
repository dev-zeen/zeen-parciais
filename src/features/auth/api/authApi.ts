import { fantasyApi } from '@/lib/http';

import type {
  AuthSession,
  AuthUser,
  FavoriteClubs,
  LoginResult,
  Registered,
  Registration,
  SignupProfile,
  SocialLoginResult,
  SocialProvider,
} from '../types';

const PUBLIC = { skipAuth: true } as const;

export const authApi = {
  async login(email: string, password: string): Promise<LoginResult> {
    const { data } = await fantasyApi.post<LoginResult>(
      '/v1/app/auth/login',
      { email, password },
      PUBLIC
    );
    return data;
  },
  async verifyLoginCode(challengeId: string, code: string): Promise<AuthSession> {
    const { data } = await fantasyApi.post<AuthSession>(
      '/v1/app/auth/login/code',
      { challengeId, code },
      PUBLIC
    );
    return data;
  },
  async setInitialPassword(challengeId: string, newPassword: string): Promise<LoginResult> {
    const { data } = await fantasyApi.post<LoginResult>(
      '/v1/app/auth/login/password',
      { challengeId, newPassword },
      PUBLIC
    );
    return data;
  },
  async register(registration: Registration): Promise<Registered> {
    const { data } = await fantasyApi.post<Registered>(
      '/v1/app/auth/register',
      registration,
      PUBLIC
    );
    return data;
  },
  async socialLogin(
    provider: SocialProvider,
    idToken: string,
    profile?: SignupProfile
  ): Promise<SocialLoginResult> {
    const { data } = await fantasyApi.post<SocialLoginResult>(
      `/v1/app/auth/${provider}`,
      { idToken, profile },
      PUBLIC
    );
    return data;
  },
  async logout(refreshToken: string): Promise<void> {
    await fantasyApi.post('/v1/app/auth/logout', { refreshToken }, PUBLIC);
  },
  async requestPasswordReset(email: string): Promise<void> {
    await fantasyApi.post('/v1/app/auth/password-reset', { email }, PUBLIC);
  },
  async confirmPasswordReset(email: string, code: string, newPassword: string): Promise<void> {
    await fantasyApi.post(
      '/v1/app/auth/password-reset/confirm',
      { email, code, newPassword },
      PUBLIC
    );
  },
  async changePassword(currentPassword: string, newPassword: string): Promise<AuthSession> {
    const { data } = await fantasyApi.put<AuthSession>('/v1/app/me/password', {
      currentPassword,
      newPassword,
    });
    return data;
  },
  async deleteAccount(password: string): Promise<void> {
    await fantasyApi.delete('/v1/app/me', { data: { password } });
  },
  async sendEmailVerification(): Promise<void> {
    await fantasyApi.post('/v1/app/me/email-verification');
  },
  async confirmEmail(code: string): Promise<void> {
    await fantasyApi.post('/v1/app/me/email-verification/confirm', { code });
  },
  async me(): Promise<AuthUser & { emailVerifiedAt: string | null }> {
    const { data } = await fantasyApi.get<AuthUser & { emailVerifiedAt: string | null }>(
      '/v1/app/me'
    );
    return { ...data, emailVerified: !!data.emailVerifiedAt };
  },
  async favoriteClubs(): Promise<FavoriteClubs> {
    const { data } = await fantasyApi.get<FavoriteClubs>('/v1/clubs/favorites', PUBLIC);
    return data;
  },
  async termsVersion(): Promise<string> {
    const { data } = await fantasyApi.get<{ version: string }>('/v1/terms', PUBLIC);
    return data.version;
  },
};
