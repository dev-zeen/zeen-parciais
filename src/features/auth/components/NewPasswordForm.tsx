import { type ComponentRef, useRef, useState } from 'react';
import { TextInput, View } from 'react-native';

import { FormError } from '@/components/ui/FormError';
import { PasswordField } from '@/components/ui/PasswordField';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { useTokens } from '@/hooks/useTokens';

import { authApi } from '../api/authApi';
import type { LoginResult } from '../types';
import { authErrorMessage } from '../utils/errorMessages';
import { passwordProblem } from '../utils/password';
import { PasswordRules } from './PasswordRules';

type NewPasswordFormProps = {
  challengeId: string;
  onResult: (result: LoginResult) => Promise<void> | void;
};

export function NewPasswordForm({ challengeId, onResult }: NewPasswordFormProps) {
  const { spacing } = useTokens();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirmation?: string }>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);
  const confirmationRef = useRef<ComponentRef<typeof TextInput>>(null);

  const submit = async () => {
    if (submitting.current) return;
    const next = {
      password: passwordProblem(password) ?? undefined,
      confirmation: confirmation === password ? undefined : 'As senhas não são iguais.',
    };
    setErrors(next);
    if (next.password || next.confirmation) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      await onResult(await authApi.setInitialPassword(challengeId, password));
    } catch (failure) {
      setError(authErrorMessage(failure));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: spacing.md }}>
      <PasswordField
        label="Nova senha"
        required
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => confirmationRef.current?.focus()}
        error={errors.password}
        autoFocus
      />
      <PasswordRules password={password} />
      <PasswordField
        ref={confirmationRef}
        label="Confirme a nova senha"
        required
        value={confirmation}
        onChangeText={setConfirmation}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
        error={errors.confirmation}
      />
      <FormError message={error} />
      <PrimaryAction title="Salvar e entrar" icon="lock" onPress={submit} busy={busy} />
    </View>
  );
}
