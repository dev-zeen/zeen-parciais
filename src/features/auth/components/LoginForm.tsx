import { type ComponentRef, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { FormError } from '@/components/ui/FormError';
import { PasswordField } from '@/components/ui/PasswordField';
import { Pressable } from '@/components/ui/Pressable';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { TextField } from '@/components/ui/TextField';
import { useTokens } from '@/hooks/useTokens';

import { authApi } from '../api/authApi';
import type { LoginResult } from '../types';
import { authErrorMessage } from '../utils/errorMessages';
import { isValidEmail } from '../utils/masks';

type LoginFormProps = {
  initialEmail?: string;
  onResult: (result: LoginResult) => Promise<void> | void;
  onForgotPassword: () => void;
};

export function LoginForm({ initialEmail = '', onResult, onForgotPassword }: LoginFormProps) {
  const { spacing, minTouch } = useTokens();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const submit = async () => {
    if (submitting.current) return;
    const next = {
      email: isValidEmail(email) ? undefined : 'Digite um e-mail válido.',
      password: password ? undefined : 'Digite a sua senha.',
    };
    setErrors(next);
    if (next.email || next.password) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      await onResult(await authApi.login(email.trim(), password));
    } catch (failure) {
      setError(authErrorMessage(failure));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: spacing.md }}>
      <TextField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="username"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        error={errors.email}
      />
      <View>
        <PasswordField
          ref={passwordRef}
          label="Senha"
          value={password}
          onChangeText={setPassword}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
          error={errors.password}
        />
        <Pressable
          onPress={onForgotPassword}
          accessibilityRole="button"
          hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
          style={({ pressed }) => [
            styles.forgot,
            { minHeight: minTouch - 12, marginTop: spacing.xxs, opacity: pressed ? 0.6 : 1 },
          ]}>
          <AppText variant="body" weight="medium" color="primaryText">
            Esqueci minha senha
          </AppText>
        </Pressable>
      </View>
      <FormError message={error} />
      <PrimaryAction title="Entrar" icon="log-in" onPress={submit} busy={busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  forgot: { alignSelf: 'flex-end', justifyContent: 'center' },
});
