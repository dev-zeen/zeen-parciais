import { useCallback } from 'react';

import { MaintenanceMarket } from '@/components/contexts/utils/MaintenanceMarket';
import { Loading } from '@/components/structure/Loading';
import { MARKET_STATUS_NAME } from '@/constants/Market';
import useMarketStatus from '@/hooks/useMarketStatus';
import useMyClub from '@/hooks/useMyClub';
import { SignInRequired, useAuth } from '@/src/features/auth';
import { ProfileScreen } from '@/src/features/profile';

export default function ProfileTab() {
  const { isAuthenticated, user, signOut } = useAuth();
  const { marketStatus } = useMarketStatus();
  const {
    myClub,
    isLoadingMyClub,
    onRefetchMyClub,
    isRefetchingMyClub,
    isLoadingHistory,
    onRefetchHistoricMyClub,
    isRefetchingHistoricMyClub,
  } = useMyClub();

  const onRefresh = useCallback(async () => {
    await Promise.all([onRefetchMyClub?.(), onRefetchHistoricMyClub?.()]);
  }, [onRefetchHistoricMyClub, onRefetchMyClub]);

  if (!isAuthenticated) {
    return <SignInRequired reason="Entre para ver seu histórico, patrimônio e pontuação." />;
  }
  if (marketStatus?.status_mercado === MARKET_STATUS_NAME.EM_MANUTENCAO) {
    return <MaintenanceMarket />;
  }
  if (isLoadingHistory || isLoadingMyClub) {
    return <Loading />;
  }

  return (
    <ProfileScreen
      user={user}
      teamName={myClub?.time.nome}
      refreshing={!!isRefetchingMyClub || !!isRefetchingHistoricMyClub}
      onRefresh={onRefresh}
      onSignOut={signOut}
    />
  );
}
