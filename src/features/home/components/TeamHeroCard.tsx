import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { useTokens } from '@/hooks/useTokens';

import type { OverviewStat } from '../hooks/useTeamOverview';
import { formatMoney, formatPoints, initialsOf } from '../utils/format';

type TeamHeroCardProps = {
  name: string;
  subtitle: string;
  stats: OverviewStat[];
  rank?: number | null;
};

export function TeamHeroCard({ name, subtitle, stats, rank }: TeamHeroCardProps) {
  const { colors, radius, spacing } = useTokens();
  const headline = stats[1];
  const secondary = [stats[0], stats[2]].filter(Boolean);
  if (!headline) return null;

  return (
    <Pressable
      onPress={() => router.push('/(tabs)/team')}
      accessibilityRole="button"
      accessibilityLabel={`${name}. Abrir o time`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.hero,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.md,
        },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.row, { gap: spacing.sm }]}>
        <View
          style={[styles.crest, { backgroundColor: colors.heroAccent, borderRadius: radius.md }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants">
          <AppText variant="heading" weight="bold" color="surface">
            {initialsOf(name)}
          </AppText>
        </View>
        <View style={styles.flex}>
          <AppText variant="heading" weight="bold" color="onHero" numberOfLines={1}>
            {name}
          </AppText>
          <AppText variant="label" color="onHeroMuted" numberOfLines={1}>
            {subtitle}
          </AppText>
        </View>
        <Feather name="chevron-right" size={20} color={colors.onHeroMuted} />
      </View>

      <View style={[styles.row, styles.headline]}>
        <View
          accessible
          accessibilityLabel={`${headline.label}: ${formatPoints(headline.value)} pontos`}>
          <AppText variant="caption" weight="medium" color="onHeroMuted">
            {headline.label.toUpperCase()}
          </AppText>
          <View style={[styles.row, { gap: spacing.xxs, alignItems: 'baseline' }]}>
            <AppText variant="display" weight="bold" color="onHero">
              {formatPoints(headline.value)}
            </AppText>
            <AppText variant="label" weight="medium" color="onHeroMuted">
              pts
            </AppText>
          </View>
        </View>
        {rank ? (
          <View
            style={[
              styles.rank,
              {
                backgroundColor: colors.heroChip,
                borderRadius: radius.md,
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xs,
              },
            ]}
            accessible
            accessibilityLabel={`Posição no ranking geral: ${rank}º`}>
            <AppText variant="caption" weight="medium" color="onHeroMuted">
              RANKING
            </AppText>
            <AppText variant="title" weight="bold" color="onHero">
              {rank.toLocaleString('pt-BR')}º
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={[styles.stats, { borderTopColor: colors.heroChip, paddingTop: spacing.sm }]}>
        {secondary.map((stat, index) => (
          <View
            key={stat.label}
            accessible
            accessibilityLabel={`${stat.label}: ${stat.money ? formatMoney(stat.value) : `${formatPoints(stat.value)} pontos`}`}
            style={[
              styles.stat,
              index > 0 && {
                borderLeftWidth: StyleSheet.hairlineWidth,
                borderLeftColor: colors.heroChip,
                paddingLeft: spacing.sm,
              },
            ]}>
            <AppText variant="caption" weight="medium" color="onHeroMuted" numberOfLines={1}>
              {stat.label.toUpperCase()}
            </AppText>
            <View style={[styles.row, { gap: spacing.xs }]}>
              <AppText variant="body" weight="bold" color="onHero" numberOfLines={1}>
                {stat.money ? formatMoney(stat.value) : formatPoints(stat.value)}
              </AppText>
              {stat.variation !== 0 ? (
                <View style={styles.variation}>
                  <Feather
                    name={stat.variation > 0 ? 'trending-up' : 'trending-down'}
                    size={12}
                    color={stat.variation > 0 ? colors.positive : colors.negative}
                  />
                  <AppText
                    variant="caption"
                    weight="bold"
                    color={stat.variation > 0 ? colors.positive : colors.negative}>
                    {formatPoints(Math.abs(stat.variation))}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {},
  pressed: { opacity: 0.9 },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  crest: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  stat: { flex: 1, gap: 2 },
  headline: { justifyContent: 'space-between', alignItems: 'flex-end' },
  rank: { alignItems: 'flex-end' },
  variation: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
