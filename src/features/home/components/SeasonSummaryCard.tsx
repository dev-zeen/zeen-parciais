import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Pressable } from '@/components/ui/Pressable';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StateView } from '@/components/ui/StateView';
import { useTokens } from '@/hooks/useTokens';
import type { LeagueSummary } from '@/features/leagues';

import { useSeasonSummary } from '../hooks/useSeasonSummary';
import { formatCount, formatMoney, formatPoints } from '../utils/format';

function leagueResult(league: LeagueSummary) {
  if (league.champion) return 'Campeão';
  if (league.myPosition) return `${league.myPosition}º de ${league.memberCount}`;
  return league.finished ? 'Encerrada' : 'Em andamento';
}

export function SeasonSummaryCard() {
  const { colors, radius, spacing } = useTokens();
  const summary = useSeasonSummary(true);
  const data = summary.data;

  if (!data) {
    return (
      <StateView
        icon="flag"
        title="Temporada encerrada"
        message="O seu histórico por rodada continua na aba Time. Até a próxima temporada!"
      />
    );
  }

  const season = [data.championshipName, data.year].filter(Boolean).join(' ');

  return (
    <View style={{ gap: spacing.sm }}>
      <SectionHeader title="Temporada encerrada" />
      <View
        style={{
          backgroundColor: colors.hero,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.xxs,
        }}>
        <AppText variant="label" weight="medium" color="heroAccent">
          {data.teamName} · {season}
        </AppText>
        <AppText variant="display" weight="bold" color="onHero">
          {formatPoints(Number(data.points))} pts
        </AppText>
        <AppText color="onHeroMuted">
          {data.position
            ? `${formatCount(data.position)}º de ${formatCount(data.totalTeams)} times no geral`
            : `${data.roundsPlayed} rodadas disputadas`}
        </AppText>
      </View>
      <View style={styles.row}>
        <Card style={[styles.flex, { gap: 2 }]}>
          <AppText variant="label" color="textSecondary">
            Melhor rodada
          </AppText>
          <AppText variant="title" weight="medium">
            {data.bestRoundNumber
              ? `R${data.bestRoundNumber} · ${formatPoints(Number(data.bestRoundPoints))}`
              : '-'}
          </AppText>
        </Card>
        <Card style={[styles.flex, { gap: 2 }]}>
          <AppText variant="label" color="textSecondary">
            Patrimônio final
          </AppText>
          <AppText variant="title" weight="medium">
            {formatMoney(data.equityCents / 100)}
          </AppText>
        </Card>
      </View>
      {data.leagues.length > 0 ? (
        <Card padding={0} style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
          {data.leagues.map((league, index) => (
            <Pressable
              key={league.id}
              accessibilityRole="button"
              accessibilityLabel={`${league.name}: ${leagueResult(league)}`}
              onPress={() =>
                router.push({ pathname: '/leagues/league/[id]', params: { id: String(league.id) } })
              }
              style={({ pressed }) => [
                styles.league,
                {
                  padding: spacing.sm,
                  borderTopWidth: index > 0 ? StyleSheet.hairlineWidth : 0,
                  borderTopColor: colors.border,
                  backgroundColor: pressed ? colors.surfaceSecondary : 'transparent',
                },
              ]}>
              <AppText weight="medium" style={styles.flex} numberOfLines={1}>
                {league.name}
              </AppText>
              <AppText
                weight={league.champion ? 'bold' : 'regular'}
                color={league.champion ? 'primaryText' : 'textSecondary'}>
                {leagueResult(league)}
              </AppText>
            </Pressable>
          ))}
        </Card>
      ) : null}
      <Card style={[styles.league, { gap: spacing.sm }]}>
        <Feather name="calendar" size={20} color={colors.textSecondary} />
        <AppText color="textSecondary" style={styles.flex}>
          O mercado fica fechado até a próxima temporada. O seu histórico continua na aba Time.
        </AppText>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  league: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
