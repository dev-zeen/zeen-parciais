import { router } from 'expo-router';
import { useCallback, useContext } from 'react';
import { RefreshControl, ScrollView } from 'react-native';

import { View } from '@/components/Themed';
import { AlertsCard } from '@/components/contexts/home/AlertsCard';
import { PlayerHighlightsCarousel } from '@/components/contexts/home/PlayerHighlightsCarousel';
import { SeasonRecap } from '@/components/contexts/home/SeasonRecap';
import { StatsOverviewCard } from '@/components/contexts/home/StatsOverviewCard';
import { TeamSummaryCard } from '@/components/contexts/home/TeamSummaryCard';
import { CaptainCard } from '@/components/contexts/utils/CaptainCard';
import { InvitesAlert } from '@/components/contexts/utils/InvitesAlert';
import { MaintenanceMarket } from '@/components/contexts/utils/MaintenanceMarket';
import { MarketStatusCard } from '@/components/contexts/utils/MarketStatusCard';
import { ErrorScreen } from '@/components/structure/ErrorScreen';
import { LoadingScreen } from '@/components/structure/LoadingScreen';
import { Login } from '@/components/structure/Login';
import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { LinkRow } from '@/components/ui/LinkRow';
import { MARKET_STATUS_NAME } from '@/constants/Market';
import { AuthContext } from '@/contexts/Auth.context';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useThemeColor } from '@/hooks/useThemeColor';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useGetMyClub } from '@/queries/club.query';
import { useGetPositions, useGetTopPlayers } from '@/queries/players.query';
import { useGetScoredPlayers } from '@/queries/stats.query';
import theme from '@/styles/theme';

export default () => {
  const colorTheme = useThemeColor();
  const tabBarSpacing = useTabBarSpacing();
  const { isAutheticated } = useContext(AuthContext);

  const {
    marketStatus,
    isLoadingMarketStatus,
    isErrorMarketStatus,
    onRefetchMarketStatus,
    isMarketClose,
    isSeasonOver,
    allowRequest,
  } = useMarketStatus();

  const {
    data: myClub,
    isLoading: isLoadingMyClub,
    refetch: onRefetchMyClub,
  } = useGetMyClub(allowRequest);

  const { refetch: onRefetchStats } = useGetScoredPlayers(isMarketClose);

  const { refetch: onRefetchTopPlayers } = useGetTopPlayers();

  const { isLoading: isLoadingPositions, refetch: onRefetchPositions } = useGetPositions();

  const onRefetch = useCallback(async () => {
    await Promise.all([
      myClub && onRefetchMyClub && onRefetchMyClub(),
      onRefetchMarketStatus(),
      onRefetchTopPlayers(),
      onRefetchPositions(),
      onRefetchStats(),
    ]);
  }, [
    myClub,
    onRefetchMarketStatus,
    onRefetchMyClub,
    onRefetchPositions,
    onRefetchStats,
    onRefetchTopPlayers,
  ]);
  const { refreshing: pullRefreshing, onRefresh: onPullRefresh } = usePullToRefresh(onRefetch);

  const isLoading = allowRequest
    ? isLoadingMarketStatus || isLoadingPositions || isLoadingMyClub
    : isLoadingMarketStatus || isLoadingPositions;

  // Mesmo padrão das demais abas protegidas (Time, Ligas, Perfil)
  if (!isAutheticated) {
    return <Login />;
  }

  if (marketStatus?.status_mercado === MARKET_STATUS_NAME.EM_MANUTENCAO) {
    return <MaintenanceMarket />;
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isErrorMarketStatus) {
    return (
      <ErrorScreen
        message="Não foi possível carregar os dados do mercado."
        onRetry={onRefetchMarketStatus}
      />
    );
  }

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl onRefresh={onPullRefresh} refreshing={pullRefreshing} />}
        contentContainerStyle={{ paddingBottom: tabBarSpacing.contentBottom }}
        className={`rounded-lg ${colorTheme === 'dark' ? 'bg-dark' : 'bg-light'}`}>
        <View
          className={`flex-1 rounded-lg ${colorTheme === 'dark' ? 'bg-dark' : 'bg-light'}`}
          style={{
            // Padrão das abas: 16 nas laterais, 8 no topo, 12 entre blocos
            gap: theme.Tokens.SPACING.sm,
            marginHorizontal: theme.Tokens.SPACING.md,
            paddingTop: theme.Tokens.SPACING.xs,
          }}>
          {/* Market Status Bar */}
          <MarketStatusCard />

          {/* Invites Alert */}
          <InvitesAlert />

          {/* Temporada encerrada: resumo do ano no lugar dos cards da rodada */}
          {myClub && marketStatus && isSeasonOver ? (
            <SeasonRecap
              team={myClub}
              season={marketStatus.temporada}
              initialPatrimony={marketStatus.cartoleta_inicial ?? 100}
            />
          ) : null}

          {myClub && !isSeasonOver ? (
            <>
              {/* Team Summary */}
              <TeamSummaryCard team={myClub} />

              {/* Stats Overview with Chart */}
              <StatsOverviewCard />

              {/* Captain Card - Only shows if captain exists */}
              <CaptainCard />

              {/* Alerts & Notices */}
              <AlertsCard players={myClub.atletas} hasNoCaptain={!myClub.capitao_id} />

              {/* Player Highlights Carousel */}
              <PlayerHighlightsCarousel />

              {/* Dicas e notícias: só um atalho discreto no fim da tela */}
              <LinkRow
                icon="file-text"
                title="Dicas e notícias"
                subtitle="Do Cartola e do Gato Mestre"
                onPress={() => router.push('/noticias')}
              />
            </>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaViewContainer>
  );
};
