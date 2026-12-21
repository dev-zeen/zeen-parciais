import { Feather } from '@expo/vector-icons';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

import { useLeagueBracket, useLeagueRanking, useLeagueStandings } from '../hooks/useLeagues';
import type { League } from '../types';

type Podium = { name: string; detail: string }[];

function usePodium(league: League): Podium {
  const headToHead = league.format === 'HEAD_TO_HEAD';
  const knockout = league.format === 'KNOCKOUT';
  const standings = useLeagueStandings(league.id, headToHead);
  const ranking = useLeagueRanking(league.id);
  const bracket = useLeagueBracket(league.id, knockout);
  if (knockout) {
    const final = bracket.data?.stages.at(-1)?.matches[0];
    const champion = bracket.data?.champion;
    if (!champion) return [];
    const runnerUp = final && final.home?.seed === champion.seed ? final.away : final?.home;
    return [
      { name: champion.teamName ?? '—', detail: 'Campeão' },
      ...(runnerUp ? [{ name: runnerUp.teamName ?? '—', detail: 'Vice' }] : []),
    ];
  }
  if (headToHead) {
    return (standings.data ?? []).slice(0, 3).map((row) => ({
      name: row.teamName,
      detail: `${row.points} pts · ${row.wins} vitórias`,
    }));
  }
  return (ranking.data ?? []).slice(0, 3).map((row) => ({
    name: row.teamName,
    detail: `${Number(row.points).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} pts`,
  }));
}

export function LeagueFinishedCard({ league }: { league: League }) {
  const { colors, radius, spacing } = useTokens();
  const podium = usePodium(league);
  const [first, ...rest] = podium;

  return (
    <View
      accessibilityRole="summary"
      style={{
        backgroundColor: colors.hero,
        borderRadius: radius.lg,
        padding: spacing.md,
        gap: spacing.sm,
      }}>
      <View style={{ alignItems: 'center', gap: spacing.xxs }}>
        <Feather name="award" size={28} color={colors.heroAccent} />
        <AppText variant="label" weight="medium" color="heroAccent">
          {league.finishedRound
            ? `Liga encerrada na rodada ${league.finishedRound}`
            : 'Liga encerrada'}
        </AppText>
        <AppText variant="heading" weight="bold" color="onHero" style={{ textAlign: 'center' }}>
          {first ? first.name : 'Campeão a confirmar'}
        </AppText>
        {first ? (
          <AppText color="onHeroMuted">
            {league.format === 'KNOCKOUT' ? 'Campeão da copa' : first.detail}
          </AppText>
        ) : null}
      </View>
      {rest.length > 0 ? (
        <View style={{ gap: spacing.xxs }}>
          {rest.map((item, index) => (
            <View
              key={`${item.name}-${index}`}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                padding: spacing.xs,
                borderRadius: radius.md,
                backgroundColor: colors.heroChip,
              }}>
              <AppText weight="medium" color="onHero">
                {league.format === 'KNOCKOUT' ? 'Vice' : `${index + 2}º`} {item.name}
              </AppText>
              {league.format === 'KNOCKOUT' ? null : (
                <AppText color="onHeroMuted">{item.detail}</AppText>
              )}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
