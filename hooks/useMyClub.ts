import { useMemo } from 'react';

import useMarketStatus from '@/hooks/useMarketStatus';
import { useGetHistoricMyClub, useGetMatchSubstitutions, useGetMyClub } from '@/queries/club.query';
import { onGetEffectiveCaptain } from '@/utils/partials';

const useMyClub = () => {
  const { allowRequest, isMarketClose } = useMarketStatus();

  const {
    data: historyClub,
    isLoading: isLoadingHistory,
    refetch: onRefetchHistoricMyClub,
    isRefetching: isRefetchingHistoricMyClub,
  } = useGetHistoricMyClub(!!allowRequest);

  const {
    data: myClub,
    isLoading: isLoadingMyClub,
    refetch: onRefetchMyClub,
    isRefetching: isRefetchingMyClub,
  } = useGetMyClub(!!allowRequest);

  const { data: substitutions } = useGetMatchSubstitutions({
    id: isMarketClose ? myClub?.time?.time_id : undefined,
    live: !!isMarketClose,
  });

  // Com a rodada em andamento, o vice herda a braçadeira se o capitão não jogar.
  const defaultCapitainClub = useMemo(() => {
    if (!myClub) return undefined;
    const captainId = isMarketClose
      ? onGetEffectiveCaptain(myClub.capitao_id, substitutions, myClub.vice_capitao_id)
      : myClub.capitao_id;
    return [...(myClub.atletas ?? []), ...(myClub.reservas ?? [])].find(
      (item) => item.atleta_id === captainId
    );
  }, [isMarketClose, myClub, substitutions]);

  return {
    myClub: useMemo(() => myClub, [myClub]),
    isLoadingMyClub: useMemo(() => isLoadingMyClub, [isLoadingMyClub]),
    onRefetchMyClub: useMemo(
      () => (!allowRequest ? null : onRefetchMyClub),
      [allowRequest, onRefetchMyClub]
    ),
    isRefetchingMyClub: useMemo(() => isRefetchingMyClub, [isRefetchingMyClub]),
    captain: defaultCapitainClub,

    historyClub: useMemo(() => historyClub, [historyClub]),
    isLoadingHistory: useMemo(() => isLoadingHistory, [isLoadingHistory]),
    onRefetchHistoricMyClub: useMemo(
      () => (!allowRequest ? null : onRefetchHistoricMyClub),
      [allowRequest, onRefetchHistoricMyClub]
    ),
    isRefetchingHistoricMyClub: useMemo(
      () => isRefetchingHistoricMyClub,
      [isRefetchingHistoricMyClub]
    ),
  };
};

export default useMyClub;
