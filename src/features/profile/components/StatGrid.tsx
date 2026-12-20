import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

import type { ProfileStat } from '../hooks/useProfileOverview';

export function StatGrid({ stats }: { stats: ProfileStat[] }) {
  const { colors, radius, spacing } = useTokens();

  return (
    <View style={[styles.grid, { gap: spacing.sm }]}>
      {stats.map((stat) => (
        <View
          key={stat.label}
          accessible
          accessibilityLabel={`${stat.label}: ${stat.value}${stat.caption ? `, ${stat.caption}` : ''}`}
          style={[
            styles.tile,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              padding: spacing.md,
              gap: spacing.xxs,
            },
          ]}>
          <AppText variant="caption" weight="medium" color="textMuted" numberOfLines={1}>
            {stat.label.toUpperCase()}
          </AppText>
          <AppText
            variant="heading"
            weight="bold"
            numberOfLines={1}
            adjustsFontSizeToFit
            color={
              stat.tone === 'positive' ? 'positive' : stat.tone === 'negative' ? 'negative' : 'text'
            }>
            {stat.value}
          </AppText>
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {stat.caption ?? ' '}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  tile: { flexBasis: '47%', flexGrow: 1 },
});
