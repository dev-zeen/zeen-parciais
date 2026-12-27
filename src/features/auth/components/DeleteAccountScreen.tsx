import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { ScreenHeader } from '@/components/structure/ScreenHeader';
import { appAlert } from '@/components/ui/AppAlert';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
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

const CONSEQUENCES = [
  'Seu time sai dos rankings e das ligas.',
  'Seus dados pessoais são apagados.',
  'Não dá para desfazer nem recuperar a conta.',
];

export function DeleteAccountScreen() {
  const { spacing } = useTokens();
  const { contentBottom } = useTabBarSpacing();
  const { signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await authApi.deleteAccount(password);
      await signOut();
    } catch (failure) {
      setError(
        apiErrorCode(failure) === 'invalid_credentials'
          ? 'A senha não confere.'
          : authErrorMessage(failure)
      );
      setBusy(false);
    }
  };

  const confirm = () => {
    if (!password) {
      setError('Digite a sua senha para confirmar.');
      return;
    }
    appAlert('Excluir a conta?', 'Essa ação é definitiva e não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: remove },
    ]);
  };

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScreenHeader title="Excluir conta" />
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
          <Card style={{ gap: spacing.xs }}>
            <AppText variant="body" weight="medium">
              O que acontece ao excluir
            </AppText>
            {CONSEQUENCES.map((line) => (
              <AppText key={line} color="textSecondary">
                • {line}
              </AppText>
            ))}
          </Card>
          <PasswordField
            label="Sua senha"
            value={password}
            onChangeText={setPassword}
            autoComplete="current-password"
            textContentType="password"
          />
          <FormError message={error} />
          <View>
            <PrimaryAction
              title="Excluir minha conta"
              tone="neutral"
              busy={busy}
              onPress={confirm}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaViewContainer>
  );
}
