import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { FormError } from '@/components/ui/FormError';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { TextField } from '@/components/ui/TextField';
import { useTokens } from '@/hooks/useTokens';

import { authApi } from '../api/authApi';
import type { AuthSession } from '../types';
import { authErrorMessage } from '../utils/errorMessages';

const CODE_LENGTH = 6;
const TOTP_PERIOD = 30;

const secondsLeft = () => TOTP_PERIOD - (Math.floor(Date.now() / 1000) % TOTP_PERIOD);

type CodeFormProps = { challengeId: string; onSession: (session: AuthSession) => Promise<void> };

export function CodeForm({ challengeId, onSession }: CodeFormProps) {
  const { spacing } = useTokens();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [left, setLeft] = useState(secondsLeft);
  const submitting = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => setLeft(secondsLeft()), 1000);
    return () => clearInterval(timer);
  }, []);

  const submit = async (value = code) => {
    if (submitting.current || value.length !== CODE_LENGTH) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      await onSession(await authApi.verifyLoginCode(challengeId, value));
    } catch (failure) {
      setError(authErrorMessage(failure));
      setCode('');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const change = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCode(digits);
    if (digits.length === CODE_LENGTH) submit(digits);
  };

  return (
    <View style={{ gap: spacing.md }}>
      <TextField
        label="Código de 6 dígitos"
        value={code}
        onChangeText={change}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={CODE_LENGTH}
        autoFocus
        placeholder="000000"
        style={{ letterSpacing: 12, textAlign: 'center' }}
      />
      <AppText variant="label" color="textSecondary" align="center" accessibilityLiveRegion="none">
        O código do app muda a cada 30 segundos. Este vale por mais {left} s.
      </AppText>
      <FormError message={error} />
      <PrimaryAction
        title="Verificar"
        icon="shield"
        onPress={() => submit()}
        busy={busy}
        disabled={code.length !== CODE_LENGTH}
      />
    </View>
  );
}
