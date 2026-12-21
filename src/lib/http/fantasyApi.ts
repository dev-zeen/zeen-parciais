import axios, { AxiosError, InternalAxiosRequestConfig, isAxiosError } from 'axios';
import Constants from 'expo-constants';

import { env } from '@/lib/env';

import { tokenStore, type StoredTokens } from './tokenStore';
import { apiErrorCode } from './apiError';

declare module 'axios' {
  interface AxiosRequestConfig {
    skipAuth?: boolean;
    _retried?: boolean;
  }
}

const UNAUTHORIZED = 401;
const REFRESH_PATH = '/v1/app/auth/refresh';
const APP_VERSION = Constants.expoConfig?.version ?? 'unknown';

type SessionListener = () => void;

const sessionEndedListeners = new Set<SessionListener>();
let refreshing: Promise<StoredTokens | null> | null = null;

export const fantasyApi = axios.create({
  baseURL: env.EXPO_PUBLIC_FANTASY_API_URL,
  timeout: 20000,
  adapter: 'fetch',
  headers: { 'X-App-Version': APP_VERSION },
});

export function onSessionEnded(listener: SessionListener): () => void {
  sessionEndedListeners.add(listener);
  return () => sessionEndedListeners.delete(listener);
}

async function endSession() {
  await tokenStore.clear();
  sessionEndedListeners.forEach((listener) => listener());
}

async function requestRefresh(refreshToken: string): Promise<StoredTokens | null> {
  try {
    const { data } = await axios.post<StoredTokens>(
      `${env.EXPO_PUBLIC_FANTASY_API_URL}${REFRESH_PATH}`,
      { refreshToken },
      { adapter: 'fetch', timeout: 20000, headers: { 'X-App-Version': APP_VERSION } }
    );
    const tokens = { accessToken: data.accessToken, refreshToken: data.refreshToken };
    await tokenStore.set(tokens);
    return tokens;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      await endSession();
      return null;
    }
    throw error;
  }
}

export async function refreshTokens(): Promise<StoredTokens | null> {
  const current = await tokenStore.get();
  if (!current) return null;
  refreshing ??= requestRefresh(current.refreshToken).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

fantasyApi.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  if (config.skipAuth) return config;
  if (refreshing) await refreshing.catch(() => null);
  const tokens = await tokenStore.get();
  if (tokens) config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  return config;
});

fantasyApi.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config;
    if (
      error.response?.status !== UNAUTHORIZED ||
      !config ||
      config.skipAuth ||
      config._retried ||
      !config.headers?.Authorization ||
      apiErrorCode(error) === 'invalid_credentials'
    ) {
      return Promise.reject(error);
    }
    config._retried = true;
    const tokens = await refreshTokens();
    if (!tokens) return Promise.reject(error);
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
    return fantasyApi(config);
  }
);
