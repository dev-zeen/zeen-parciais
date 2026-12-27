import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { ScreenHeader } from '@/components/structure/ScreenHeader';
import { appAlert } from '@/components/ui/AppAlert';
import { AppText } from '@/components/ui/AppText';
import { FormError } from '@/components/ui/FormError';
import { PasswordField } from '@/components/ui/PasswordField';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { contentWidth } from '@/styles/tokens';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useTokens } from '@/hooks/useTokens';
import { apiErrorCode } from '@/lib/http';

import { authApi } from '../api/authApi';
import { useAuth } from '../hooks/useAuth';
import { authErrorMessage } from '../utils/errorMessages';
import { passwordProblem } from '../utils/password';

export function ChangePasswordScreen() {
  const { spacing } = useTokens();
  const { contentBottom } = useTabBarSpacing();
  const { signIn } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const problem = !current
      ? 'Digite a sua senha atual.'
      : (passwordProblem(next) ??
        (next !== confirmation
          ? 'As senhas não são iguais.'
          : next === current
            ? 'A nova senha precisa ser diferente da atual.'
            : null));
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signIn(await authApi.changePassword(current, next));
      appAlert('Senha alterada', 'Os outros aparelhos foram desconectados da sua conta.', [
        { text: 'Ok', onPress: () => router.back() },
      ]);
    } catch (failure) {
      setError(
        apiErrorCode(failure) === 'invalid_credentials'
          ? 'A senha atual não confere.'
          : authErrorMessage(failure)
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScreenHeader title="Trocar senha" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            ...contentWidth.form,
            padding: spacing.md,
            paddingBottom: contentBottom,
            gap: spacing.md,
          }}>
          <AppText color="textSecondary">
            Ao trocar a senha, os outros aparelhos saem da sua conta.
          </AppText>
          <PasswordField
            label="Senha atual"
            value={current}
            onChangeText={setCurrent}
            autoComplete="current-password"
            textContentType="password"
          />
          <PasswordField
            label="Nova senha"
            hint="De 8 a 72 caracteres"
            value={next}
            onChangeText={setNext}
            autoComplete="new-password"
            textContentType="newPassword"
          />
          <PasswordField
            label="Repita a nova senha"
            value={confirmation}
            onChangeText={setConfirmation}
            autoComplete="new-password"
            textContentType="newPassword"
            onSubmitEditing={submit}
          />
          <FormError message={error} />
          <View>
            <PrimaryAction title="Salvar nova senha" busy={busy} onPress={submit} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaViewContainer>
  );
}
