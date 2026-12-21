import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ACCESS_KEY = 'fantasybr.access';
const REFRESH_KEY = 'fantasybr.refresh';

export type StoredTokens = { accessToken: string; refreshToken: string };

let cache: StoredTokens | null | undefined;

async function read(key: string): Promise<string | null> {
  if (Platform.OS === 'web') return globalThis.localStorage?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
}

async function write(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
}

async function remove(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const tokenStore = {
  async get(): Promise<StoredTokens | null> {
    if (cache !== undefined) return cache;
    const [accessToken, refreshToken] = await Promise.all([read(ACCESS_KEY), read(REFRESH_KEY)]);
    cache = accessToken && refreshToken ? { accessToken, refreshToken } : null;
    return cache;
  },
  async set(tokens: StoredTokens): Promise<void> {
    cache = tokens;
    await Promise.all([write(ACCESS_KEY, tokens.accessToken), write(REFRESH_KEY, tokens.refreshToken)]);
  },
  async clear(): Promise<void> {
    cache = null;
    await Promise.all([remove(ACCESS_KEY), remove(REFRESH_KEY)]);
  },
};
