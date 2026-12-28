import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Pressable } from '@/components/ui/Pressable';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useTokens } from '@/hooks/useTokens';
import {
  FORMAT_LABEL,
  useLeagueRanking,
  useMyLeagues,
  type LeagueSummary,
} from '@/features/leagues';

import { featuredLeague, leagueGaps } from '../utils/dashboard';
import { formatPoints } from '../utils/format';

const OTHERS_SHOWN = 2;

const openLeague = (id: number) =>
  router.push({ pathname: '/leagues/league/[id]', params: { id: String(id) } });

const leaguePoints = (league: LeagueSummary) =>
  league.myPoints === null
    ? null
    : league.format === 'HEAD_TO_HEAD'
      ? String(league.myPoints)
      : formatPoints(league.myPoints);

function FeaturedLeague({ league }: { league: LeagueSummary }) {
  const { colors, radius, spacing } = useTokens();
  const withGaps = league.format === 'CLASSIC' && league.myPosition !== null && !league.finished;
  const ranking = useLeagueRanking(withGaps ? league.id : 0);
  const gaps =
    withGaps && ranking.data && league.myPosition && league.myPoints !== null
      ? leagueGaps(ranking.data, league.myPosition, league.myPoints)
      : null;
  const points = leaguePoints(league);
  const teams = `${league.memberCount} ${league.memberCount === 1 ? 'time' : 'times'}`;
  const status = league.champion
    ? 'Campeão'
    : league.finished
      ? 'Encerrada'
      : !league.started && league.format !== 'CLASSIC'
        ? 'Ainda não começou'
        : null;
  const gapLines = [
    gaps?.above
      ? {
          icon: 'arrow-up' as const,
          text: `${formatPoints(gaps.above.points)} pts para o ${gaps.above.position}º`,
        }
      : null,
    gaps?.below
      ? {
          icon: 'arrow-down' as const,
          text: `${formatPoints(gaps.below.points)} pts à frente do ${gaps.below.position}º`,
        }
      : null,
  ].filter((line) => line !== null);

  return (
    <Pressable
      onPress={() => openLeague(league.id)}
      accessibilityRole="button"
      accessibilityLabel={[
        `Liga ${league.name}`,
        league.myPosition ? `você está em ${league.myPosition}º de ${league.memberCount}` : null,
        points ? `${points} pontos` : null,
        ...gapLines.map((line) => line.text),
      ]
        .filter(Boolean)
        .join(', ')}
      style={({ pressed }) => [
        { padding: spacing.md, gap: spacing.sm },
        pressed && { backgroundColor: colors.surfaceSecondary },
      ]}>
      <View style={[styles.row, { gap: spacing.sm }]}>
        <View
          style={[styles.icon, { backgroundColor: colors.primarySubtle, borderRadius: radius.md }]}>
          <AppIcon name="my-leagues" size={20} color={colors.primaryText} filled />
        </View>
        <View style={styles.flex}>
          <AppText variant="title" weight="medium" numberOfLines={1}>
            {league.name}
          </AppText>
          <AppText variant="label" color="textSecondary" numberOfLines={1}>
            {[FORMAT_LABEL[league.format], teams, status].filter(Boolean).join(' · ')}
          </AppText>
        </View>
        <Feather name="chevron-right" size={18} color={colors.textSecondary} />
      </View>

      {league.myPosition ? (
        <View style={[styles.row, styles.bottom, { gap: spacing.lg }]}>
          <View>
            <AppText variant="caption" weight="medium" color="textSecondary">
              POSIÇÃO
            </AppText>
            <View style={[styles.row, styles.baseline, { gap: spacing.xxs }]}>
              <AppText variant="display" weight="bold">
                {league.myPosition}º
              </AppText>
              <AppText variant="label" color="textSecondary">
                de {league.memberCount}
              </AppText>
            </View>
          </View>
          {points ? (
            <View>
              <AppText variant="caption" weight="medium" color="textSecondary">
                PONTOS
              </AppText>
              <AppText variant="heading" weight="bold">
                {points}
              </AppText>
            </View>
          ) : null}
        </View>
      ) : (
        <AppText variant="label" color="textSecondary">
          Sua posição aparece quando a liga tiver pontuação.
        </AppText>
      )}

      {gapLines.length > 0 ? (
        <View style={[styles.wrap, { gap: spacing.xs }]}>
          {gapLines.map((line) => (
            <View
              key={line.icon}
              style={[
                styles.row,
                {
                  gap: spacing.xxs,
                  backgroundColor: colors.surfaceSecondary,
                  borderRadius: radius.full,
                  paddingHorizontal: spacing.xs,
                  paddingVertical: spacing.xxs,
                },
              ]}>
              <Feather name={line.icon} size={12} color={colors.textSecondary} />
              <AppText variant="label" color="textSecondary">
                {line.text}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
}

/** `roundInProgress`: a classificação ainda não inclui a rodada em andamento. */
export function LeaguesSummaryCard({ roundInProgress }: { roundInProgress?: boolean }) {
  const { colors, radius, spacing, minTouch } = useTokens();
  const leagues = useMyLeagues(true);
  const all = leagues.data ?? [];
  const featured = featuredLeague(all);
  if (!featured) return null;
  const others = all.filter((league) => league.id !== featured.id).slice(0, OTHERS_SHOWN);

  return (
    <View style={{ gap: spacing.sm }}>
      <SectionHeader
        title="Suas ligas"
        subtitle={roundInProgress ? 'Classificação até a última rodada consolidada' : undefined}
        right={
          <Pressable
            onPress={() => router.push('/(tabs)/leagues')}
            accessibilityRole="button"
            accessibilityLabel="Ver todas as ligas"
            hitSlop={8}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
            <AppText variant="label" weight="medium" color="primaryText">
              {all.length > 1 ? `Ver todas (${all.length})` : 'Ver todas'}
            </AppText>
          </Pressable>
        }
      />
      <Card padding={0} style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
        <FeaturedLeague league={featured} />
        {others.map((league) => (
          <View key={league.id}>
            <View
              style={{
                height: StyleSheet.hairlineWidth,
                backgroundColor: colors.border,
                marginLeft: spacing.md,
              }}
            />
            <Pressable
              onPress={() => openLeague(league.id)}
              accessibilityRole="button"
              accessibilityLabel={`Liga ${league.name}${league.myPosition ? `, você está em ${league.myPosition}º de ${league.memberCount}` : ''}`}
              style={({ pressed }) => [
                styles.row,
                {
                  minHeight: minTouch + spacing.xs,
                  paddingHorizontal: spacing.md,
                  gap: spacing.sm,
                  backgroundColor: pressed ? colors.surfaceSecondary : 'transparent',
                },
              ]}>
              <AppText variant="body" weight="medium" numberOfLines={1} style={styles.flex}>
                {league.name}
              </AppText>
              <AppText
                variant="body"
                weight="medium"
                color={league.myPosition ? 'textPrimary' : 'textSecondary'}>
                {league.myPosition ? `${league.myPosition}º` : '—'}
              </AppText>
              <AppText variant="label" color="textSecondary">
                de {league.memberCount}
              </AppText>
              <Feather name="chevron-right" size={16} color={colors.textSecondary} />
            </Pressable>
          </View>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  baseline: { alignItems: 'baseline' },
  bottom: { alignItems: 'flex-end' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  flex: { flex: 1 },
  icon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
