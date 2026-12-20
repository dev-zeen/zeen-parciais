import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { useTokens } from '@/hooks/useTokens';

import { initialsOf } from '../utils/format';

type DashboardHeaderProps = {
  firstName: string | null;
  teamName: string;
  coach?: string | null;
};

export function DashboardHeader({ firstName, teamName, coach }: DashboardHeaderProps) {
  const { colors, radius, spacing, minTouch } = useTokens();

  return (
    <View style={[styles.row, { gap: spacing.sm }]}>
      <View style={styles.flex}>
        <AppText variant="display" weight="bold" accessibilityRole="header" numberOfLines={1}>
          {firstName ? `Olá, ${firstName}` : 'Olá'}
        </AppText>
        <AppText variant="body" color="textSecondary" numberOfLines={1}>
          {coach ? `${teamName} · ${coach}` : teamName}
        </AppText>
      </View>
      <Pressable
        onPress={() => router.push('/(tabs)/team')}
        accessibilityRole="button"
        accessibilityLabel={`${teamName}. Abrir o time`}
        hitSlop={8}
        style={({ pressed }) => [
          styles.crest,
          {
            width: minTouch + spacing.xxs,
            height: minTouch + spacing.xxs,
            borderRadius: radius.md,
            backgroundColor: colors.heroAccent,
            opacity: pressed ? 0.7 : 1,
          },
        ]}>
        <AppText variant="title" weight="medium" color="surface">
          {initialsOf(teamName)}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  crest: { alignItems: 'center', justifyContent: 'center' },
});
