import { Feather } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { FormError } from '@/components/ui/FormError';
import { PasswordField } from '@/components/ui/PasswordField';
import { Pressable } from '@/components/ui/Pressable';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { TextField } from '@/components/ui/TextField';
import { useTokens } from '@/hooks/useTokens';

import { authApi } from '../api/authApi';
import { authErrorMessage } from '../utils/errorMessages';
import { isValidEmail } from '../utils/masks';
import { passwordProblem } from '../utils/password';
import { PasswordRules } from './PasswordRules';

export function ForgotPasswordForm({ onDone }: { onDone: (email: string) => void }) {
  const { colors, radius, spacing, minTouch } = useTokens();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirmation?: string;
  }>({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);

  const run = async (action: () => Promise<void>) => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (failure) {
      setError(authErrorMessage(failure));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const request = () => {
    if (!isValidEmail(email)) {
      setErrors({ email: 'Digite um e-mail válido.' });
      return;
    }
    setErrors({});
    run(async () => {
      await authApi.requestPasswordReset(email.trim());
      setSent(true);
    });
  };

  const confirm = () => {
    const next = {
      password: passwordProblem(password) ?? undefined,
      confirmation: confirmation === password ? undefined : 'As senhas não são iguais.',
    };
    setErrors(next);
    if (code.length !== 6 || next.password || next.confirmation) return;
    run(async () => {
      await authApi.confirmPasswordReset(email.trim(), code, password);
      onDone(email.trim());
    });
  };

  if (!sent) {
    return (
      <View style={{ gap: spacing.md }}>
        <TextField
          label="E-mail da conta"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="send"
          onSubmitEditing={request}
          error={errors.email}
          autoFocus
        />
        <FormError message={error} />
        <PrimaryAction title="Enviar código" icon="mail" busy={busy} onPress={request} />
      </View>
    );
  }

  return (
    <View style={{ gap: spacing.md }}>
      <View
        style={{
          flexDirection: 'row',
          gap: spacing.sm,
          padding: spacing.md,
          borderRadius: radius.lg,
          backgroundColor: colors.infoSubtle,
        }}
        accessibilityLiveRegion="polite">
        <Feather name="mail" size={20} color={colors.infoText} />
        <AppText variant="body" color="infoText" style={{ flex: 1 }}>
          Se houver uma conta com {email.trim()}, enviamos um código de 6 dígitos. Confira também a
          caixa de spam.
        </AppText>
      </View>
      <TextField
        label="Código"
        required
        value={code}
        onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
        placeholder="000000"
        style={{ letterSpacing: 8 }}
      />
      <PasswordField
        label="Nova senha"
        required
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
        error={errors.password}
      />
      <PasswordRules password={password} />
      <PasswordField
        label="Confirme a nova senha"
        required
        value={confirmation}
        onChangeText={setConfirmation}
        autoComplete="new-password"
        textContentType="newPassword"
        error={errors.confirmation}
      />
      <FormError message={error} />
      <PrimaryAction
        title="Trocar senha"
        icon="lock"
        busy={busy}
        disabled={code.length !== 6}
        onPress={confirm}
      />
      <Pressable
        onPress={request}
        disabled={busy}
        accessibilityRole="button"
        style={({ pressed }) => ({
          alignSelf: 'center',
          minHeight: minTouch,
          justifyContent: 'center',
          opacity: pressed ? 0.6 : 1,
        })}>
        <AppText variant="body" weight="medium" color="primaryText">
          Enviar outro código
        </AppText>
      </Pressable>
    </View>
  );
}
