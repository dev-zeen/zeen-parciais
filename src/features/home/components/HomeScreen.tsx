import { RefreshControl, ScrollView, View } from 'react-native';

import { AlertsCard } from '@/components/contexts/home/AlertsCard';
import { PlayerHighlightsCarousel } from '@/components/contexts/home/PlayerHighlightsCarousel';
import { CaptainCard } from '@/components/contexts/utils/CaptainCard';
import { InvitesAlert } from '@/components/contexts/utils/InvitesAlert';
import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { Columns } from '@/components/structure/Columns';
import { contentWidth } from '@/styles/tokens';
import { useTokens } from '@/hooks/useTokens';
import type { FullClubInfo } from '@/models/Club';

import { useRoundPhase } from '../hooks/useRoundPhase';
import { useTeamOverview } from '../hooks/useTeamOverview';
import { DashboardHeader } from './DashboardHeader';
import { LeaguesSummaryCard } from './LeaguesSummaryCard';
import { LineupCard } from './LineupCard';
import { MarketClosedCard } from './MarketClosedCard';
import { PlayersPerformanceCard } from './PlayersPerformanceCard';
import { QuickLinks } from './QuickLinks';
import { RoundHero } from './RoundHero';
import { ScoreHistoryCard } from './ScoreHistoryCard';
import { SeasonSummaryCard } from './SeasonSummaryCard';

type HomeScreenProps = {
  team: FullClubInfo;
  firstName: string | null;
  seasonLabel: string;
  isSeasonOver: boolean;
  refreshing: boolean;
  onRefresh: () => void;
};

/**
 * A Início muda com o ciclo da rodada (status do mercado + status real das partidas):
 * - mercado aberto e antes dos jogos: preparação (patrimônio, saldo, escalação, alertas);
 * - jogos começados: parciais (pontos, patrimônio projetado, desempenho dos atletas);
 * - jogos encerrados: resultado parcial final até a consolidação.
 * Fora do mercado aberto, o card de mercado fechado sempre aparece; sem escalação na rodada,
 * o aviso de que o time não foi escalado também.
 */
export function HomeScreen({
  team,
  firstName,
  seasonLabel,
  isSeasonOver,
  refreshing,
  onRefresh,
}: HomeScreenProps) {
  const { colors, spacing } = useTokens();
  const tabBarSpacing = useTabBarSpacing();
  const overview = useTeamOverview();
  const { phase, progress, matches } = useRoundPhase();
  const players = team.atletas ?? [];
  const escalated = players.length > 0;
  const preparing = phase === 'open' || phase === 'pre';
  const following = !isSeasonOver && !!phase && !preparing;

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScrollView
        style={{ backgroundColor: colors.background }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl onRefresh={onRefresh} refreshing={refreshing} />}
        contentContainerStyle={{
          ...contentWidth.wide,
          paddingHorizontal: spacing.md,
          paddingTop: spacing.md,
          paddingBottom: tabBarSpacing.contentBottom,
          gap: spacing.lg,
        }}>
        <DashboardHeader
          firstName={firstName}
          teamName={team.time.nome}
          coach={team.time.nome_cartola}
        />

        <InvitesAlert />

        <Columns
          gap={spacing.lg}
          aside={
            <>
              {!isSeasonOver ? <LeaguesSummaryCard roundInProgress={following} /> : null}
              {preparing && escalated ? <CaptainCard /> : null}
              <QuickLinks />
              {overview.playedRounds > 0 ? (
                <ScoreHistoryCard
                  points={overview.chart.points}
                  labels={overview.chart.labels}
                  playedRounds={overview.playedRounds}
                />
              ) : null}
              {!isSeasonOver ? <PlayerHighlightsCarousel /> : null}
            </>
          }>
          {isSeasonOver ? (
            <SeasonSummaryCard />
          ) : phase ? (
            <View style={{ gap: spacing.sm }}>
              <RoundHero
                team={team}
                overview={overview}
                competition={seasonLabel}
                phase={phase}
                progress={progress}
              />
              {phase !== 'open' ? <MarketClosedCard phase={phase} progress={progress} /> : null}
              {preparing || !escalated ? <LineupCard team={team} /> : null}
              {preparing && escalated ? (
                <AlertsCard players={players} hasNoCaptain={!team.capitao_id} />
              ) : null}
            </View>
          ) : null}
          {following && escalated ? (
            <PlayersPerformanceCard
              live={overview.live}
              matches={matches}
              ended={phase === 'finished' || phase === 'updating'}
            />
          ) : null}
        </Columns>
      </ScrollView>
    </SafeAreaViewContainer>
  );
}
