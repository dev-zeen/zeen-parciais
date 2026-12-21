import { Feather } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { FormError } from '@/components/ui/FormError';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { Pressable } from '@/components/ui/Pressable';
import { TextField } from '@/components/ui/TextField';
import { useTokens } from '@/hooks/useTokens';

import { authApi } from '../api/authApi';
import { useAuth } from '../hooks/useAuth';
import { authErrorMessage } from '../utils/errorMessages';

const CODE_LENGTH = 6;
const RESEND_COOLDOWN = 60;

type EmailVerificationCardProps = { reason?: string };

export function EmailVerificationCard({ reason }: EmailVerificationCardProps) {
  const { user, reloadUser } = useAuth();
  const { colors, spacing, radius, minTouch } = useTokens();
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const submitting = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  if (!user || user.emailVerified) return null;

  const send = async () => {
    if (sending || cooldown > 0) return;
    setSending(true);
    setError(null);
    try {
      await authApi.sendEmailVerification();
      setSent(true);
      setCode('');
      setCooldown(RESEND_COOLDOWN);
    } catch (failure) {
      setError(authErrorMessage(failure));
    } finally {
      setSending(false);
    }
  };

  const confirm = async (value = code) => {
    if (submitting.current || value.length !== CODE_LENGTH) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      await authApi.confirmEmail(value);
      await reloadUser();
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
    if (digits.length === CODE_LENGTH) confirm(digits);
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: spacing.md,
          gap: spacing.md,
        },
      ]}>
      <View style={[styles.header, { gap: spacing.sm }]}>
        <View
          style={[
            styles.icon,
            { backgroundColor: colors.surfaceSecondary, borderRadius: radius.full },
          ]}>
          <Feather name="mail" size={18} color={colors.textPrimary} />
        </View>
        <View style={styles.flex}>
          <AppText variant="body" weight="medium">
            Confirme seu e-mail
          </AppText>
          <AppText variant="label" color="textSecondary">
            {sent
              ? `Enviamos um código de 6 dígitos para ${user.email}. Ele vale por 15 minutos.`
              : (reason ?? 'Com o e-mail confirmado você pode criar ligas e aceitar convites.')}
          </AppText>
        </View>
      </View>

      {sent ? (
        <>
          <TextField
            label="Código de 6 dígitos"
            value={code}
            onChangeText={change}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={CODE_LENGTH}
            placeholder="000000"
            style={{ letterSpacing: 12, textAlign: 'center' }}
          />
          <FormError message={error} />
          <PrimaryAction
            title="Confirmar e-mail"
            icon="check"
            onPress={() => confirm()}
            busy={busy}
            disabled={code.length !== CODE_LENGTH}
          />
          <Pressable
            onPress={send}
            disabled={sending || cooldown > 0}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.link,
              { minHeight: minTouch, opacity: pressed ? 0.6 : 1 },
            ]}>
            <AppText
              variant="label"
              weight="medium"
              color={cooldown > 0 ? 'textSecondary' : 'primaryText'}>
              {cooldown > 0 ? `Reenviar código em ${cooldown} s` : 'Reenviar código'}
            </AppText>
          </Pressable>
        </>
      ) : (
        <>
          <FormError message={error} />
          <PrimaryAction title="Enviar código" icon="send" onPress={send} busy={sending} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth },
  header: { flexDirection: 'row', alignItems: 'flex-start' },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  link: { alignItems: 'center', justifyContent: 'center' },
});
