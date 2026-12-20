import { RefreshControl, ScrollView, View } from 'react-native';

import { AlertsCard } from '@/components/contexts/home/AlertsCard';
import { PlayerHighlightsCarousel } from '@/components/contexts/home/PlayerHighlightsCarousel';
import { CaptainCard } from '@/components/contexts/utils/CaptainCard';
import { InvitesAlert } from '@/components/contexts/utils/InvitesAlert';
import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { AppText } from '@/components/ui/AppText';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StateView } from '@/components/ui/StateView';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useTokens } from '@/hooks/useTokens';
import type { FullClubInfo } from '@/models/Club';

import { useTeamOverview } from '../hooks/useTeamOverview';
import { QuickLinks } from './QuickLinks';
import { RoundCard } from './RoundCard';
import { ScoreHistoryCard } from './ScoreHistoryCard';
import { TeamHeroCard } from './TeamHeroCard';

type HomeScreenProps = {
  team: FullClubInfo;
  firstName: string | null;
  seasonLabel: string;
  isSeasonOver: boolean;
  refreshing: boolean;
  onRefresh: () => void;
};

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
  const { stats, chart, playedRounds } = useTeamOverview();
  const players = team.atletas ?? [];
  const escalated = players.length > 0;
  const coach = team.time.nome_cartola;

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScrollView
        style={{ backgroundColor: colors.bg }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl onRefresh={onRefresh} refreshing={refreshing} />}
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingTop: spacing.xs,
          paddingBottom: tabBarSpacing.contentBottom,
          gap: spacing.lg,
        }}>
        <View>
          <AppText variant="label" color="textMuted">
            {seasonLabel}
          </AppText>
          <AppText variant="display" weight="bold" accessibilityRole="header">
            {firstName ? `Olá, ${firstName}` : 'Olá'}
          </AppText>
        </View>

        <InvitesAlert />

        <TeamHeroCard
          name={team.time.nome}
          subtitle={coach ? `Técnico: ${coach}` : 'Toque para ver o seu time'}
          stats={stats}
        />

        {isSeasonOver ? (
          <StateView
            icon="flag"
            title="Temporada encerrada"
            message="O seu histórico por rodada continua na aba Time. Até a próxima temporada!"
          />
        ) : (
          <View style={{ gap: spacing.sm }}>
            <SectionHeader title="Rodada" />
            <RoundCard team={team} />
          </View>
        )}

        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Atalhos" />
          <QuickLinks />
        </View>

        {!isSeasonOver && escalated ? (
          <View style={{ gap: spacing.sm }}>
            <SectionHeader title="Seu time na rodada" />
            <CaptainCard />
            <AlertsCard players={players} hasNoCaptain={!team.capitao_id} />
          </View>
        ) : null}

        {playedRounds > 0 ? (
          <ScoreHistoryCard
            points={chart.points}
            labels={chart.labels}
            playedRounds={playedRounds}
          />
        ) : null}

        {!isSeasonOver ? <PlayerHighlightsCarousel /> : null}
      </ScrollView>
    </SafeAreaViewContainer>
  );
}
