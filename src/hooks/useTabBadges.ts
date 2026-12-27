import { useMemo } from 'react';

import { onGetEqualLineups } from '@/components/contexts/team/_team.helpers';
import { MARKET_STATUS_NAME } from '@/constants/Market';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useGetMyClub } from '@/queries/club.query';
import { useAccountPendings } from '@/features/auth';
import { useMyInvitations } from '@/features/leagues';
import useTeamLineupStore from '@/store/useTeamLineupStore';

/**
 * Estado dos badges da barra de abas. Reaproveita consultas que as telas já fazem,
 * então não gera requisições novas além das que o Início dispara.
 */
export function useTabBadges() {
  const { allowRequest, isMarketClose, isSeasonOver, isBallRolling, marketStatus } =
    useMarketStatus();

  const { data: myClub } = useGetMyClub(allowRequest);
  const { data: invites } = useMyInvitations(!!allowRequest);

  const lineup = useTeamLineupStore((state) => state.lineup);
  const captain = useTeamLineupStore((state) => state.captain);

  // Só existe escalação em edição depois que a aba Time foi aberta.
  const hasUnsavedLineup = useMemo(() => {
    if (!lineup || !myClub || isMarketClose || isSeasonOver) return false;
    return myClub.capitao_id !== captain || !onGetEqualLineups(lineup, myClub);
  }, [lineup, myClub, captain, isMarketClose, isSeasonOver]);

  const invitesCount = (invites ?? []).filter((invite) => invite.status === 'PENDING').length;

  // O ponto só aparece quando o Perfil mostra o aviso; em manutenção, a aba não mostra a conta.
  const isMaintenance = marketStatus?.status_mercado === MARKET_STATUS_NAME.EM_MANUTENCAO;
  const hasAccountPending = useAccountPendings().length > 0 && !isMaintenance;

  return { hasUnsavedLineup, invitesCount, isBallRolling, hasAccountPending };
}
