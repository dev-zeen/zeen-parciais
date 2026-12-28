import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { useTokens } from '@/hooks/useTokens';

import type { LeagueFormat, LeagueSummary } from '../types';
import { FORMAT_LABEL } from '../utils/leagueErrors';

export const FORMAT_ICON: Record<LeagueFormat, AppIconName> = {
  CLASSIC: 'ranking',
  HEAD_TO_HEAD: 'versus',
  KNOCKOUT: 'bracket',
};

const formatPoints = (league: LeagueSummary) =>
  league.myPoints === null
    ? null
    : league.format === 'HEAD_TO_HEAD'
      ? `${league.myPoints} pts`
      : `${league.myPoints.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} pts`;

type LeagueCardProps = { league: LeagueSummary; onPress: () => void };

export function LeagueCard({ league, onPress }: LeagueCardProps) {
  const { colors, radius, spacing } = useTokens();
  const teams = `${league.memberCount} ${league.memberCount === 1 ? 'time' : 'times'}`;
  const points = formatPoints(league);
  const status = league.champion
    ? 'Campeão'
    : league.finished
      ? 'Encerrada'
      : league.started || league.format === 'CLASSIC'
        ? null
        : 'Não começou';
  const details = [teams, league.owner ? 'Presidente' : null, status].filter(Boolean).join(' · ');
  const standing = league.myPosition
    ? `, você está em ${league.myPosition}º${points ? ` com ${points}` : ''}`
    : '';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Liga ${league.name}, ${FORMAT_LABEL[league.format]}, ${details}${standing}`}
      style={({ pressed }) => [
        styles.row,
        {
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xs,
          gap: spacing.sm,
          backgroundColor: pressed ? colors.surfaceSecondary : 'transparent',
        },
      ]}>
      <View
        style={[styles.icon, { backgroundColor: colors.primarySubtle, borderRadius: radius.md }]}>
        <AppIcon
          name={league.champion ? 'award' : FORMAT_ICON[league.format]}
          size={20}
          color={colors.primaryText}
          filled
        />
      </View>
      <View style={styles.flex}>
        <AppText variant="body" weight="medium" numberOfLines={1}>
          {league.name}
        </AppText>
        <AppText variant="label" color="textSecondary" numberOfLines={1}>
          {details}
        </AppText>
      </View>
      {league.myPosition ? (
        <View style={styles.standing}>
          <AppText variant="title" weight="medium">
            {league.myPosition}º
          </AppText>
          {points ? (
            <AppText variant="caption" color="textSecondary">
              {points}
            </AppText>
          ) : null}
        </View>
      ) : null}
      <Feather name="chevron-right" size={18} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 64 },
  icon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: 2 },
  standing: { alignItems: 'flex-end' },
});
