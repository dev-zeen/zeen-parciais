import * as SecureStore from 'expo-secure-store';

const KEY = 'fantasy.apple.profile';

type AppleProfile = { fullName?: string; email?: string };

export async function rememberAppleProfile(profile: AppleProfile): Promise<AppleProfile> {
  if (profile.fullName || profile.email) {
    const saved = await recallAppleProfile();
    const merged = {
      fullName: profile.fullName ?? saved.fullName,
      email: profile.email ?? saved.email,
    };
    await SecureStore.setItemAsync(KEY, JSON.stringify(merged)).catch(() => undefined);
    return merged;
  }
  return recallAppleProfile();
}

export async function recallAppleProfile(): Promise<AppleProfile> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    return raw ? (JSON.parse(raw) as AppleProfile) : {};
  } catch {
    return {};
  }
}

export async function forgetAppleProfile(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY).catch(() => undefined);
}
