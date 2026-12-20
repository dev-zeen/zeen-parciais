import { Feather } from '@expo/vector-icons';
import { useTourStore } from '@/src/features/onboarding';
import { router } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { Linking, StyleSheet, Switch, View } from 'react-native';

import { appAlert } from '@/components/ui/AppAlert';
import { AppText } from '@/components/ui/AppText';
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
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
}) {
  const { colors, radius, spacing, minTouch } = useTokens();
  const content = (
    <View
      style={[
        styles.row,
        { gap: spacing.sm, minHeight: minTouch + spacing.sm, paddingVertical: spacing.xs },
      ]}>
      <View style={[styles.icon, { backgroundColor: colors.surfaceAlt, borderRadius: radius.md }]}>
        <Feather name={icon} size={18} color={colors.text} />
      </View>
      <View style={styles.flex}>
        <AppText variant="body" weight="bold">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textMuted">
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
      accessibilityLabel={title}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      {content}
    </Pressable>
  );
}

export function SettingsList({ leagues }: { leagues: { classic: number; knockout: number } }) {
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

  const divider = <View style={[styles.divider, { backgroundColor: colors.border }]} />;
  const chevron = <Feather name="chevron-right" size={20} color={colors.textMuted} />;
  const totalLeagues = leagues.classic + leagues.knockout;

  return (
    <View style={{ gap: spacing.lg }}>
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          paddingHorizontal: spacing.md,
        }}>
        <Row
          icon="award"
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
      </View>

      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.sm,
        }}>
        <AppText variant="body" weight="bold">
          Tema
        </AppText>
        <View
          accessibilityRole="radiogroup"
          style={[
            styles.segment,
            { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.xxs },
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
                    minHeight: minTouch,
                    borderRadius: radius.sm,
                    gap: spacing.xxs,
                    backgroundColor: selected ? colors.brand : 'transparent',
                  },
                ]}>
                <Feather
                  name={option.icon}
                  size={16}
                  color={selected ? colors.onBrand : colors.textMuted}
                />
                <AppText variant="label" weight="bold" color={selected ? 'onBrand' : 'textMuted'}>
                  {option.label}
                </AppText>
              </Pressable>
            );
          })}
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
              trackColor={{ true: colors.accentFill }}
              accessibilityLabel="Lembrete de fechamento do mercado"
            />
          }
        />
      </View>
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
