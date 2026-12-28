import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { type ComponentRef, useCallback, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { Logo } from '@/components/structure/Logo';
import { AppText } from '@/components/ui/AppText';
import { FormError } from '@/components/ui/FormError';
import { Pressable } from '@/components/ui/Pressable';
import { Columns } from '@/components/structure/Columns';
import { useResponsive, useWindowControlsInset } from '@/hooks/useResponsive';
import { contentWidth } from '@/styles/tokens';
import { useTokens } from '@/hooks/useTokens';

import { AuthScrollContext, type RevealTarget } from '../context/AuthScroll';
import { useAuth } from '../hooks/useAuth';
import { useSocialSignIn, type ProviderCredential } from '../hooks/useSocialSignIn';
import type { AuthSession, LoginResult, SocialProvider } from '../types';
import { authErrorMessage } from '../utils/errorMessages';
import { CodeForm } from './CodeForm';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { LoginForm } from './LoginForm';
import { NewPasswordForm } from './NewPasswordForm';
import { RegisterForm, type Registered } from './RegisterForm';
import { SocialButtons } from './SocialButtons';

type Notice = { tone: 'successText' | 'infoText'; text: string };

type Mode =
  | { name: 'login'; email?: string; notice?: Notice }
  | { name: 'register'; credential?: ProviderCredential }
  | { name: 'forgot' }
  | { name: 'password'; challengeId: string }
  | { name: 'code'; challengeId: string };

const FEATURES: { icon: AppIconName; label: string }[] = [
  { icon: 'pitch', label: 'Escale seu time' },
  { icon: 'round-live', label: 'Parciais ao vivo' },
  { icon: 'league', label: 'Ligas e mata-mata' },
];

const PROVIDER_NAME: Record<SocialProvider, string> = { apple: 'Apple', google: 'Google' };

function header(mode: Exclude<Mode, { name: 'login' }>): { title: string; description: string } {
  switch (mode.name) {
    case 'register':
      return mode.credential
        ? {
            title: 'Complete o cadastro',
            description: `Já preenchemos o que veio da sua conta ${PROVIDER_NAME[mode.credential.provider]}. Falta pouco.`,
          }
        : {
            title: 'Criar conta',
            description: 'Leva menos de um minuto. Depois é só montar o seu time.',
          };
    case 'forgot':
      return {
        title: 'Recuperar senha',
        description:
          'Digite o e-mail da conta. Vamos enviar um código para você criar uma senha nova.',
      };
    case 'password':
      return {
        title: 'Crie a sua senha',
        description:
          'Você entrou com a senha inicial. Por segurança, crie uma senha nova para continuar.',
      };
    case 'code':
      return {
        title: 'Verificação de segurança',
        description: 'Abra o seu app autenticador e digite o código de 6 dígitos do Fantasy BR.',
      };
  }
}

export function AuthScreen({ reason }: { reason?: string }) {
  const { colors, spacing, radius, minTouch } = useTokens();
  const insets = useSafeAreaInsets();
  const { isWide } = useResponsive();
  const windowControls = useWindowControlsInset();
  const { signIn } = useAuth();
  const social = useSocialSignIn();
  const [mode, setMode] = useState<Mode>({ name: 'login' });
  const [socialBusy, setSocialBusy] = useState<SocialProvider | null>(null);
  const [socialError, setSocialError] = useState<string | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const reveal = useCallback((target: RevealTarget | null) => {
    const view = scroll.current;
    const content = view?.getInnerViewRef?.();
    if (!target || !view || !content) return;
    target.measureLayout(
      content as Parameters<RevealTarget['measureLayout']>[0],
      (_x, y) => view.scrollTo({ y: Math.max(0, y - 96), animated: true }),
      () => undefined
    );
  }, []);
  const scrollContext = useMemo(() => ({ reveal }), [reveal]);

  const go = (next: Mode) => {
    setMode(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const finish = (session: AuthSession) => signIn(session);

  const handleLogin = async (result: LoginResult) => {
    if (result.step === 'PASSWORD_CHANGE')
      go({ name: 'password', challengeId: result.challengeId });
    else if (result.step === 'MFA') go({ name: 'code', challengeId: result.challengeId });
    else await finish(result.session);
  };

  const handleRegistered = ({ email, provider }: Registered) =>
    go({
      name: 'login',
      email: provider ? undefined : email,
      notice: {
        tone: 'successText',
        text: provider
          ? `Conta criada! Toque em "Continuar com ${PROVIDER_NAME[provider]}" para entrar.`
          : 'Conta criada! Para o primeiro acesso, use a sua data de nascimento só com números (DDMMAAAA) como senha.',
      },
    });

  const handleSocial = async (provider: SocialProvider) => {
    if (socialBusy) return;
    setSocialError(null);
    if (provider === 'apple' && !social.appleAvailable) {
      setSocialError(
        Platform.OS === 'ios'
          ? 'O login com Apple não está disponível neste aparelho. Use o Google ou o e-mail.'
          : 'O login com Apple só funciona no iPhone. Use o Google ou o e-mail.'
      );
      return;
    }
    if (provider === 'google' && !social.googleAvailable) {
      setSocialError('O login com Google ainda não está disponível nesta versão. Use o e-mail.');
      return;
    }
    setSocialBusy(provider);
    try {
      const result = await social.signInWith(provider);
      if (result.kind === 'signedIn') await finish(result.session);
      if (result.kind === 'needsProfile') go({ name: 'register', credential: result.credential });
    } catch (failure) {
      setSocialError(authErrorMessage(failure));
    } finally {
      setSocialBusy(null);
    }
  };

  const toLogin = () => go({ name: 'login' });

  return (
    <AuthScrollContext.Provider value={scrollContext}>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.background }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          ref={scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            // Tela larga: conteúdo no meio, em vez de esticado do topo ao rodapé
            justifyContent: isWide ? 'center' : 'flex-start',
            paddingLeft: insets.left + spacing.lg,
            paddingRight: insets.right + spacing.lg,
            paddingTop: insets.top + windowControls + spacing.md,
            paddingBottom: insets.bottom + spacing.lg,
            gap: spacing.lg,
          }}>
          <View
            style={[
              { gap: spacing.lg },
              isWide
                ? mode.name === 'login'
                  ? contentWidth.wide
                  : contentWidth.form
                : styles.fill,
            ]}>
            {mode.name === 'login' ? (
              <>
                <Columns
                  centered
                  gap={spacing.lg}
                  aside={
                    <>
                      {mode.notice ? (
                        <View
                          accessibilityLiveRegion="polite"
                          style={[
                            styles.notice,
                            {
                              gap: spacing.sm,
                              padding: spacing.md,
                              borderRadius: radius.lg,
                              backgroundColor:
                                mode.notice.tone === 'successText'
                                  ? colors.successSubtle
                                  : colors.infoSubtle,
                            },
                          ]}>
                          <Feather
                            name="check-circle"
                            size={20}
                            color={
                              mode.notice.tone === 'successText'
                                ? colors.successText
                                : colors.infoText
                            }
                          />
                          <AppText
                            variant="body"
                            color={mode.notice.tone === 'successText' ? 'successText' : 'infoText'}
                            style={{ flex: 1 }}>
                            {mode.notice.text}
                          </AppText>
                        </View>
                      ) : null}
                      <View style={{ gap: spacing.sm }}>
                        <SocialButtons busy={socialBusy} onPress={handleSocial} />
                        <FormError message={socialError} />
                      </View>
                      <View style={[styles.row, { gap: spacing.sm }]}>
                        <View style={[styles.line, { backgroundColor: colors.border }]} />
                        <AppText variant="label" color="textSecondary">
                          ou entre com e-mail
                        </AppText>
                        <View style={[styles.line, { backgroundColor: colors.border }]} />
                      </View>
                      <LoginForm
                        key={mode.email ?? 'login'}
                        initialEmail={mode.email}
                        onResult={handleLogin}
                        onForgotPassword={() => go({ name: 'forgot' })}
                      />
                      <View
                        style={[
                          styles.footer,
                          {
                            gap: spacing.xs,
                            paddingTop: spacing.md,
                            borderTopColor: colors.border,
                            marginTop: 'auto',
                          },
                        ]}>
                        <View style={styles.row}>
                          <AppText variant="body" color="textSecondary">
                            Ainda não tem conta?{' '}
                          </AppText>
                          <TextLink label="Criar conta" onPress={() => go({ name: 'register' })} />
                        </View>
                        <Pressable
                          onPress={() => router.replace('/(tabs)/rodada')}
                          accessibilityRole="button"
                          accessibilityHint="Abre a aba Rodada, que não precisa de login"
                          hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
                          style={({ pressed }) => [
                            styles.row,
                            {
                              minHeight: minTouch - 12,
                              gap: spacing.xxs,
                              opacity: pressed ? 0.6 : 1,
                            },
                          ]}>
                          <AppText variant="body" color="textSecondary">
                            Ver a rodada sem entrar
                          </AppText>
                          <Feather name="chevron-right" size={18} color={colors.textSecondary} />
                        </Pressable>
                      </View>
                    </>
                  }>
                  <View
                    style={[
                      styles.hero,
                      {
                        gap: spacing.sm,
                        padding: spacing.lg,
                        borderRadius: radius.lg,
                        backgroundColor: colors.hero,
                      },
                    ]}>
                    <Logo variant="with-name" size={34} onHero />
                    <AppText variant="body" color="onHero" align="center">
                      {reason ??
                        'Monte o seu time, acompanhe as parciais ao vivo e dispute as ligas com os amigos.'}
                    </AppText>
                    <View style={[styles.features, { gap: spacing.xs }]}>
                      {FEATURES.map((feature) => (
                        <View
                          key={feature.label}
                          style={[
                            styles.row,
                            {
                              gap: spacing.xxs,
                              paddingHorizontal: spacing.sm,
                              paddingVertical: spacing.xxs,
                              borderRadius: radius.full,
                              backgroundColor: colors.heroChip,
                            },
                          ]}>
                          <AppIcon name={feature.icon} size={16} color={colors.heroAccent} filled />
                          <AppText variant="label" weight="medium" color="onHero">
                            {feature.label}
                          </AppText>
                        </View>
                      ))}
                    </View>
                  </View>
                </Columns>
              </>
            ) : (
              <>
                <View style={{ gap: spacing.sm }}>
                  <Pressable
                    onPress={toLogin}
                    accessibilityRole="button"
                    accessibilityLabel="Voltar para o login"
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={({ pressed }) => [
                      styles.row,
                      {
                        alignSelf: 'flex-start',
                        minHeight: minTouch,
                        gap: spacing.xxs,
                        opacity: pressed ? 0.6 : 1,
                      },
                    ]}>
                    <Feather name="chevron-left" size={20} color={colors.primaryText} />
                    <AppText variant="body" weight="medium" color="primaryText">
                      Voltar
                    </AppText>
                  </Pressable>
                  <AppText variant="heading" weight="bold" accessibilityRole="header">
                    {header(mode).title}
                  </AppText>
                  <AppText variant="body" color="textSecondary">
                    {header(mode).description}
                  </AppText>
                </View>

                {mode.name === 'register' ? (
                  <RegisterForm credential={mode.credential} onRegistered={handleRegistered} />
                ) : null}
                {mode.name === 'forgot' ? (
                  <ForgotPasswordForm
                    onDone={(email) =>
                      go({
                        name: 'login',
                        email,
                        notice: {
                          tone: 'successText',
                          text: 'Senha trocada! Entre com a senha nova.',
                        },
                      })
                    }
                  />
                ) : null}
                {mode.name === 'password' ? (
                  <NewPasswordForm challengeId={mode.challengeId} onResult={handleLogin} />
                ) : null}
                {mode.name === 'code' ? (
                  <CodeForm challengeId={mode.challengeId} onSession={finish} />
                ) : null}

                {mode.name === 'register' ? (
                  <View style={[styles.row, { marginTop: 'auto' }]}>
                    <AppText variant="body" color="textSecondary">
                      Já tem conta?{' '}
                    </AppText>
                    <TextLink label="Entrar" onPress={toLogin} />
                  </View>
                ) : null}
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AuthScrollContext.Provider>
  );
}

function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  const { minTouch } = useTokens();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      style={({ pressed }) => [
        styles.row,
        { minHeight: minTouch - 12, opacity: pressed ? 0.6 : 1 },
      ]}>
      <AppText variant="body" weight="medium" color="primaryText">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flexGrow: 1 },
  hero: { alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  features: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  notice: { flexDirection: 'row', alignItems: 'flex-start' },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
  footer: { alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth },
});
