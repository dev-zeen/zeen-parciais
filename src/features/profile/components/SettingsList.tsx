import { Feather } from '@expo/vector-icons';
import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { useTourStore } from '@/features/onboarding';
import { router } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { Linking, StyleSheet, Switch, View } from 'react-native';

import { appAlert } from '@/components/ui/AppAlert';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Pressable } from '@/components/ui/Pressable';
import { useTheme } from '@/contexts/Theme.context';
import { useTokens } from '@/hooks/useTokens';
import { requestReminderPermission } from '@/lib/marketReminders';
import useSettingsStore from '@/store/useSettingsStore';

const THEMES = [
  { mode: 'light', label: 'Claro', icon: 'sun' },
  { mode: 'dark', label: 'Escuro', icon: 'moon' },
  { mode: 'auto', label: 'Sistema', icon: 'smartphone' },
] as const;

function Row({
  icon,
  title,
  subtitle,
  right,
  tone = 'textPrimary',
  onPress,
  accessibilityLabel = title,
}: {
  icon: AppIconName;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  tone?: 'textPrimary' | 'dangerText';
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const { colors, radius, spacing, minTouch } = useTokens();
  const content = (
    <View
      style={[
        styles.row,
        { gap: spacing.sm, minHeight: minTouch + spacing.sm, paddingVertical: spacing.xs },
      ]}>
      <View
        style={[
          styles.icon,
          { backgroundColor: colors.surfaceSecondary, borderRadius: radius.md },
        ]}>
        <AppIcon name={icon} size={18} color={colors[tone]} />
      </View>
      <View style={styles.flex}>
        <AppText variant="body" weight="medium" color={tone}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      {content}
    </Pressable>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  const { colors, radius, spacing } = useTokens();
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText
        variant="caption"
        weight="medium"
        color="textSecondary"
        accessibilityRole="header"
        style={{ paddingHorizontal: spacing.xxs, letterSpacing: 0.6 }}>
        {title.toUpperCase()}
      </AppText>
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          paddingHorizontal: spacing.md,
        }}>
        {children}
      </View>
    </View>
  );
}

type SettingsListProps = {
  email: string;
  emailVerified: boolean;
  leagues: { classic: number; knockout: number };
  onSignOut: () => void;
  onConfirmEmail: () => void;
};

export function SettingsList({
  email,
  emailVerified,
  leagues,
  onSignOut,
  onConfirmEmail,
}: SettingsListProps) {
  const { colors, radius, spacing, minTouch } = useTokens();
  const { themeMode, setThemeMode } = useTheme();
  const marketReminders = useSettingsStore((state) => state.marketReminders);
  const setMarketReminders = useSettingsStore((state) => state.setMarketReminders);

  const onToggleReminders = useCallback(
    async (value: boolean) => {
      if (!value) {
        setMarketReminders(false);
        return;
      }
      const granted = await requestReminderPermission();
      setMarketReminders(granted);
      if (!granted) {
        appAlert(
          'Notificações desativadas',
          'Permita as notificações do app nos ajustes do aparelho para receber os lembretes.',
          [
            { text: 'Agora não', style: 'cancel' },
            { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
          ]
        );
      }
    },
    [setMarketReminders]
  );

  const divider = (
    <View
      style={[styles.divider, { backgroundColor: colors.border, marginLeft: 36 + spacing.sm }]}
    />
  );
  const chevron = <Feather name="chevron-right" size={20} color={colors.textSecondary} />;
  const totalLeagues = leagues.classic + leagues.knockout;

  return (
    <View style={{ gap: spacing.lg }}>
      <Group title="Conta e segurança">
        <Row
          icon="mail"
          title="E-mail"
          subtitle={email}
          right={
            emailVerified ? (
              <Badge label="Confirmado" tone="success" />
            ) : (
              <View style={[styles.row, { gap: spacing.xxs }]}>
                <Badge label="Não confirmado" tone="warning" />
                {chevron}
              </View>
            )
          }
          onPress={emailVerified ? undefined : onConfirmEmail}
          accessibilityLabel={
            emailVerified ? undefined : 'E-mail não confirmado. Enviar código de confirmação'
          }
        />
        {divider}
        <Row
          icon="lock"
          title="Trocar senha"
          subtitle="Desconecta os outros aparelhos"
          right={chevron}
          onPress={() => router.push('/(tabs)/profile/password')}
        />
      </Group>

      <Group title="Jogo">
        <Row
          icon="my-leagues"
          title="Minhas ligas"
          subtitle={
            totalLeagues === 0
              ? 'Você ainda não participa de ligas'
              : `${leagues.classic} de pontos · ${leagues.knockout} mata-mata`
          }
          right={chevron}
          onPress={() => router.push('/(tabs)/leagues')}
        />
        {divider}
        <Row
          icon="help-circle"
          title="Como funciona a pontuação"
          subtitle="Quanto vale cada lance, capitão e reservas"
          right={chevron}
          onPress={() => router.push('/pontuacao')}
        />
        {divider}
        <Row
          icon="compass"
          title="Rever o tutorial"
          subtitle="Um passeio rápido por todas as telas do app"
          right={chevron}
          onPress={() => useTourStore.getState().start()}
        />
      </Group>

      <Group title="Preferências">
        <View style={{ paddingVertical: spacing.sm, gap: spacing.xs }}>
          <AppText variant="body" weight="medium">
            Tema
          </AppText>
          <View
            accessibilityRole="radiogroup"
            style={[
              styles.segment,
              {
                backgroundColor: colors.surfaceSecondary,
                borderRadius: radius.md,
                padding: spacing.xxs,
              },
            ]}>
            {THEMES.map((option) => {
              const selected = themeMode === option.mode;
              return (
                <Pressable
                  key={option.mode}
                  onPress={() => setThemeMode(option.mode)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Tema ${option.label}`}
                  style={[
                    styles.segmentItem,
                    {
                      minHeight: minTouch - spacing.xs,
                      borderRadius: radius.md,
                      gap: spacing.xxs,
                      backgroundColor: selected ? colors.surface : 'transparent',
                    },
                  ]}>
                  <Feather
                    name={option.icon}
                    size={16}
                    color={selected ? colors.primaryText : colors.textSecondary}
                  />
                  <AppText
                    variant="label"
                    weight={selected ? 'bold' : 'medium'}
                    color={selected ? 'primaryText' : 'textSecondary'}>
                    {option.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
        {divider}
        <Row
          icon="bell"
          title="Lembrete de fechamento"
          subtitle="Aviso 24h, 2h e 30min antes do mercado fechar"
          right={
            <Switch
              value={!!marketReminders}
              onValueChange={onToggleReminders}
              trackColor={{ true: colors.primary }}
              accessibilityLabel="Lembrete de fechamento do mercado"
            />
          }
        />
      </Group>

      <Group title="Sessão e privacidade">
        <Row icon="log-out" title="Sair da conta" right={chevron} onPress={onSignOut} />
        {divider}
        <Row
          icon="trash-2"
          title="Excluir conta"
          subtitle="Apaga seus dados e o seu time"
          tone="dangerText"
          right={chevron}
          onPress={() => router.push('/(tabs)/profile/delete-account')}
        />
      </Group>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  divider: { height: StyleSheet.hairlineWidth },
  segment: { flexDirection: 'row' },
  segmentItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
});
