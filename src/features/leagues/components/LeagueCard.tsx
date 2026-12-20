import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Pressable } from '@/components/ui/Pressable';
import { useTokens } from '@/hooks/useTokens';

import type { LeagueFormat, LeagueSummary } from '../types';
import { FORMAT_LABEL } from '../utils/leagueErrors';

export const FORMAT_ICON: Record<LeagueFormat, keyof typeof Feather.glyphMap> = {
  CLASSIC: 'award',
  HEAD_TO_HEAD: 'repeat',
  KNOCKOUT: 'git-merge',
};

type LeagueCardProps = { league: LeagueSummary; onPress: () => void };

export function LeagueCard({ league, onPress }: LeagueCardProps) {
  const { colors, radius, spacing } = useTokens();
  const teams = `${league.memberCount} ${league.memberCount === 1 ? 'time' : 'times'}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Liga ${league.name}, ${FORMAT_LABEL[league.format]}, ${teams}${league.owner ? ', você é o presidente' : ''}`}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: spacing.sm,
          gap: spacing.sm,
          opacity: pressed ? 0.8 : 1,
        },
      ]}>
      <View
        style={[styles.icon, { backgroundColor: colors.brandContainer, borderRadius: radius.md }]}>
        <Feather name={FORMAT_ICON[league.format]} size={20} color={colors.brandText} />
      </View>
      <View style={styles.flex}>
        <AppText variant="title" weight="bold" numberOfLines={1}>
          {league.name}
        </AppText>
        <AppText variant="label" color="textMuted" numberOfLines={1}>
          {FORMAT_LABEL[league.format]} · {teams}
          {league.started ? '' : ' · não começou'}
        </AppText>
      </View>
      {league.owner ? <Badge label="Presidente" tone="accent" /> : null}
      <Feather name="chevron-right" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 72 },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: 2 },
});
