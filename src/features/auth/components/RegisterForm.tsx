import { useRef, useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { FormError } from '@/components/ui/FormError';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { useTokens } from '@/hooks/useTokens';

import { authApi } from '../api/authApi';
import { useAuthScroll } from '../context/AuthScroll';
import { useProfileForm } from '../hooks/useProfileForm';
import type { ProviderCredential } from '../hooks/useSocialSignIn';
import type { SocialProvider } from '../types';
import { forgetAppleProfile } from '../utils/appleProfile';
import { authErrorMessage } from '../utils/errorMessages';
import { ProfileFields } from './ProfileFields';

export type Registered = { email: string; provider: SocialProvider | null };

type RegisterFormProps = {
  credential?: ProviderCredential;
  onRegistered: (registered: Registered) => void;
};

export function RegisterForm({ credential, onRegistered }: RegisterFormProps) {
  const { spacing } = useTokens();
  const { reveal } = useAuthScroll();
  const profile = useProfileForm({ fullName: credential?.fullName, email: credential?.email });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);

  const submit = async () => {
    if (submitting.current) return;
    const { registration, firstError } = profile.validate();
    if (!registration) {
      if (firstError) reveal(profile.target(firstError));
      return;
    }
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      if (credential) {
        const { email, ...details } = registration;
        await authApi.socialLogin(credential.provider, credential.idToken, details);
        if (credential.provider === 'apple') await forgetAppleProfile();
        onRegistered({ email, provider: credential.provider });
      } else {
        const result = await authApi.register(registration);
        onRegistered({ email: result.email, provider: null });
      }
    } catch (failure) {
      setError(authErrorMessage(failure));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: spacing.lg }}>
      <ProfileFields form={profile} emailLocked={!!credential?.email} />
      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" color="textSecondary">
          <AppText variant="label" color="dangerText">
            *
          </AppText>{' '}
          Campos obrigatórios. Você não escolhe senha agora: no primeiro acesso, entre com a data de
          nascimento só com números (DDMMAAAA) e crie a sua senha.
        </AppText>
        <FormError message={error} />
        <PrimaryAction title="Criar minha conta" icon="user-plus" onPress={submit} busy={busy} />
      </View>
    </View>
  );
}
