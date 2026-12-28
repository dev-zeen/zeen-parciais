import { useCallback, useEffect, useState } from 'react';
import { Platform, TurboModuleRegistry } from 'react-native';

import { env } from '@/lib/env';
import { apiErrorCode } from '@/lib/http';

import { authApi } from '../api/authApi';
import { forgetAppleProfile, rememberAppleProfile } from '../utils/appleProfile';
import { GoogleSignInError } from '../utils/googleSignInError';
import type { AuthSession, SocialProvider } from '../types';

export type ProviderCredential = {
  provider: SocialProvider;
  idToken: string;
  fullName?: string;
  email?: string;
};

export type SocialResult =
  | { kind: 'signedIn'; session: AuthSession }
  | { kind: 'needsProfile'; credential: ProviderCredential }
  | { kind: 'cancelled' };

type AppleModule = typeof import('expo-apple-authentication');
type GoogleModule = typeof import('@react-native-google-signin/google-signin');

function loadApple(): AppleModule | null {
  try {
    return require('expo-apple-authentication') as AppleModule;
  } catch {
    return null;
  }
}

function loadGoogle(): GoogleModule | null {
  if (!env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID && !env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID) return null;
  try {
    // No Expo Go o módulo nativo não existe, e o Metro mostra o erro do require mesmo dentro do try.
    if (!TurboModuleRegistry.get('RNGoogleSignin')) return null;
    const module = require('@react-native-google-signin/google-signin') as GoogleModule;
    module.GoogleSignin.configure({
      iosClientId: env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
      webClientId: env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    });
    return module;
  } catch {
    return null;
  }
}

async function appleCredential(apple: AppleModule): Promise<ProviderCredential | null> {
  try {
    const credential = await apple.signInAsync({
      requestedScopes: [
        apple.AppleAuthenticationScope.FULL_NAME,
        apple.AppleAuthenticationScope.EMAIL,
      ],
    });
    if (!credential.identityToken) return null;
    const name = [credential.fullName?.givenName, credential.fullName?.familyName]
      .filter(Boolean)
      .join(' ');
    const profile = await rememberAppleProfile({
      fullName: name || undefined,
      email: credential.email ?? undefined,
    });
    return { provider: 'apple', idToken: credential.identityToken, ...profile };
  } catch (error) {
    if ((error as { code?: string }).code === 'ERR_REQUEST_CANCELED') return null;
    throw error;
  }
}

async function requestGoogleSignIn(google: GoogleModule) {
  try {
    if (Platform.OS === 'android') await google.GoogleSignin.hasPlayServices();
    return await google.GoogleSignin.signIn();
  } catch (error) {
    const code = (error as { code?: string }).code ?? 'desconhecido';
    if (code === google.statusCodes.SIGN_IN_CANCELLED) return null;
    throw new GoogleSignInError(code);
  }
}

async function googleCredential(google: GoogleModule): Promise<ProviderCredential | null> {
  const response = await requestGoogleSignIn(google);
  if (!response) return null;
  if (response.type !== 'success' || !response.data.idToken) return null;
  return {
    provider: 'google',
    idToken: response.data.idToken,
    fullName: response.data.user.name ?? undefined,
    email: response.data.user.email,
  };
}

export function useSocialSignIn() {
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [google] = useState(loadGoogle);

  useEffect(() => {
    const apple = Platform.OS === 'ios' ? loadApple() : null;
    apple
      ?.isAvailableAsync()
      .then(setAppleAvailable)
      .catch(() => setAppleAvailable(false));
  }, []);

  const signInWith = useCallback(
    async (provider: SocialProvider): Promise<SocialResult> => {
      const apple = provider === 'apple' ? loadApple() : null;
      const credential =
        provider === 'apple'
          ? apple && (await appleCredential(apple))
          : google && (await googleCredential(google));
      if (!credential) return { kind: 'cancelled' };
      try {
        const result = await authApi.socialLogin(provider, credential.idToken);
        if (result.step === 'DONE') {
          if (provider === 'apple') await forgetAppleProfile();
          return { kind: 'signedIn', session: result.session };
        }
        return { kind: 'needsProfile', credential };
      } catch (error) {
        if (apiErrorCode(error) === 'profile_required') return { kind: 'needsProfile', credential };
        throw error;
      }
    },
    [google]
  );

  return { appleAvailable, googleAvailable: google !== null, signInWith };
}
