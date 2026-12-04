import { useCallback, useMemo } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { ListReservePlayers } from '@/components/contexts/team/ListReservePlayers';
import { SoccerField } from '@/components/contexts/team/SoccerField';
import { onGetFillLineupDefaultPlayers } from '@/components/contexts/team/_team.helpers';
import { Loading } from '@/components/structure/Loading';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useTokens } from '@/hooks/useTokens';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { FullClubInfo } from '@/models/Club';
import { CupMatch } from '@/models/Leagues';
import { PlayerStats } from '@/models/Stats';
import { useGetMatchSubstitutions } from '@/queries/club.query';
import { useGetScoredPlayers } from '@/queries/stats.query';
import { onGetEffectiveCaptain } from '@/utils/partials';

type CupMatchTeamDetailsProps = {
  match: CupMatch;
  team: FullClubInfo;
  playerStats: PlayerStats;
};

export function CupMatchTeamDetails({ match, team, playerStats }: CupMatchTeamDetailsProps) {
  const { spacing } = useTokens();
  const tabBarSpacing = useTabBarSpacing();

  const { marketStatus, isMarketClose, isSeasonOver } = useMarketStatus();

  const { refetch: onRefetchStats } = useGetScoredPlayers(isMarketClose);

  const {
    data: substitutions,
    isLoading: isInitialLoadingSubstitutions,
    refetch: onRefetchSubstitutions,
  } = useGetMatchSubstitutions({
    id: team?.time.time_id,
    round: match.rodada_id,
  });

  const currentRound = useMemo(() => {
    if (!marketStatus) return 0;
    return isMarketClose || isSeasonOver
      ? marketStatus.rodada_atual
      : marketStatus.rodada_atual - 1;
  }, [isMarketClose, isSeasonOver, marketStatus]);

  const lineup = useMemo(() => {
    if (team && team.atletas && team.reservas)
      return onGetFillLineupDefaultPlayers({
        lineupStart: team.atletas,
        reserves: team.reservas,
        formationId:
          isMarketClose && currentRound === match.rodada_id
            ? team.time.esquema_id
            : (team.esquema_id ?? 1),
        playerStats,
        isMarketClose,
      });
  }, [currentRound, isMarketClose, match.rodada_id, playerStats, team]);

  const onRefetch = useCallback(
    () => Promise.all([onRefetchStats(), onRefetchSubstitutions()]),
    [onRefetchStats, onRefetchSubstitutions]
  );

  const { refreshing, onRefresh } = usePullToRefresh(onRefetch);

  if (isInitialLoadingSubstitutions || !lineup) {
    return <Loading />;
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: spacing.md,
        paddingTop: spacing.xs,
        paddingBottom: tabBarSpacing.contentBottom,
      }}
      refreshControl={<RefreshControl onRefresh={onRefresh} refreshing={refreshing} />}>
      <View style={{ gap: spacing.sm }}>
        <SoccerField
          lineup={lineup}
          substitutions={substitutions}
          captain={onGetEffectiveCaptain(team.capitao_id, substitutions)}
          round={match.rodada_id}
          isViewOnly
          onOpenMarket={() => {}}
        />
        <ListReservePlayers
          lineup={lineup}
          luxuryReserve={team.reserva_luxo_id}
          captain={onGetEffectiveCaptain(team.capitao_id, substitutions)}
          substitutions={substitutions}
          round={match.rodada_id}
          isViewOnly
          onOpenMarket={() => {}}
        />
      </View>
    </ScrollView>
  );
}
