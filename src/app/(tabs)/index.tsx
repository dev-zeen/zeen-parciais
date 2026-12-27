import { useCallback } from 'react';

import { MaintenanceMarket } from '@/components/contexts/utils/MaintenanceMarket';
import { ErrorScreen } from '@/components/structure/ErrorScreen';
import { LoadingScreen } from '@/components/structure/LoadingScreen';
import { SignInRequired, useAuth } from '@/features/auth';
import { HomeScreen } from '@/features/home';
import { CreateTeamScreen, isTeamMissing } from '@/features/team';
import { MARKET_STATUS_NAME } from '@/constants/Market';
import useMarketStatus from '@/hooks/useMarketStatus';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useGetMyClub } from '@/queries/club.query';
import { useGetPositions, useGetTopPlayers } from '@/queries/players.query';
import { useGetScoredPlayers } from '@/queries/stats.query';

export default () => {
  const { isAuthenticated: isAutheticated, user } = useAuth();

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
    error: myClubError,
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
    return <SignInRequired />;
  }

  if (marketStatus?.status_mercado === MARKET_STATUS_NAME.EM_MANUTENCAO) {
    return <MaintenanceMarket />;
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isTeamMissing(myClubError)) {
    return <CreateTeamScreen />;
  }

  if (isErrorMarketStatus) {
    return (
      <ErrorScreen
        message="Não foi possível carregar os dados do mercado."
        onRetry={onRefetchMarketStatus}
      />
    );
  }

  if (!myClub) {
    return myClubError ? (
      <ErrorScreen message="Não foi possível carregar o seu time." onRetry={onRefetchMyClub} />
    ) : (
      <LoadingScreen />
    );
  }

  return (
    <HomeScreen
      team={myClub}
      firstName={user?.fullName.split(' ')[0] ?? null}
      seasonLabel={`${marketStatus?.campeonato ?? 'Temporada'} ${marketStatus?.temporada ?? ''}`.trim()}
      isSeasonOver={isSeasonOver}
      refreshing={pullRefreshing}
      onRefresh={onPullRefresh}
    />
  );
};
