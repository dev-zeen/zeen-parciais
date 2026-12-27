import { useCallback, useMemo } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, View } from 'react-native';

import { PlayerInsights } from '@/components/contexts/team/PlayerInsights';
import { AppText } from '@/components/ui/AppText';
import { Positions } from '@/constants/Formations';
import { ENUM_STATUS_MARKET_PLAYER, OBJECT_STATUS_MARKET_PLAYER } from '@/constants/StatusPlayer';
import useMarketStatus from '@/hooks/useMarketStatus';
import { usePlayerInsights } from '@/hooks/usePlayerInsights';
import { useTokens } from '@/hooks/useTokens';
import { LineupPlayer } from '@/models/Formations';
import { FullPlayer } from '@/models/Stats';
import { useGetMarket } from '@/queries/market.query';
import { useGetPlayerHistory, useGetPositions } from '@/queries/players.query';
import { useGetScoredPlayers } from '@/queries/stats.query';
import useTeamLineupStore from '@/store/useTeamLineupStore';
import { haptics } from '@/utils/haptics';
import { buildRecentRounds, getLuxuryAction, seasonTotal } from '@/utils/playerSheet';

import { PlayerActions } from './PlayerActions';
import { PlayerPerformance } from './PlayerPerformance';
import { PlayerRole, PlayerSheetHeader } from './PlayerSheetHeader';
import { RecentRounds } from './RecentRounds';

type TeamPlayerCardProps = {
  player: LineupPlayer | FullPlayer;
  isReservePlayer: boolean;
  /** Time de outro cartoleiro ou mercado fechado: sem ações de escalação */
  isViewOnly?: boolean;
  onClose: () => void;
  /** Vende o jogador e abre o mercado na mesma posição */
  onReplace?: (player: LineupPlayer | FullPlayer) => void;
};

const UNAVAILABLE = new Set<number>([
  ENUM_STATUS_MARKET_PLAYER.SUSPENSO,
  ENUM_STATUS_MARKET_PLAYER.CONTUNDIDO,
  ENUM_STATUS_MARKET_PLAYER.NULO,
]);

/**
 * Ficha do jogador em três níveis: identificação (cabeçalho fixo), desempenho (rolagem) e
 * ações (rodapé fixo, só com a escalação editável).
 */
export function TeamPlayerCard({
  player,
  isReservePlayer,
  isViewOnly = false,
  onClose,
  onReplace,
}: TeamPlayerCardProps) {
  const { spacing } = useTokens();

  const captain = useTeamLineupStore((state) => state.captain);
  const updateCaptain = useTeamLineupStore((state) => state.updateCaptain);
  const viceCaptain = useTeamLineupStore((state) => state.viceCaptain);
  const updateViceCaptain = useTeamLineupStore((state) => state.updateViceCaptain);
  const luxuryReserve = useTeamLineupStore((state) => state.luxuryReserve);
  const updateLuxuryReserve = useTeamLineupStore((state) => state.updateLuxuryReserve);
  const reserves = useTeamLineupStore((state) => state.lineup?.reserves);
  const removePlayerFromLineup = useTeamLineupStore((state) => state.removePlayerFromLineup);

  const { data: positions } = useGetPositions();
  const { data: market } = useGetMarket();
  const { allowRequest, marketStatus, isLineupLocked, isMarketClose } = useMarketStatus();
  const { data: playerHistory, isLoading: isLoadingHistory } = useGetPlayerHistory(
    player.atleta_id,
    !!allowRequest
  );
  const { data: scored } = useGetScoredPlayers(isMarketClose);
  const { getInsight } = usePlayerInsights();

  const playerId = player.atleta_id;
  const canEdit = !isViewOnly && !isLineupLocked;
  const isCoach = player.posicao_id === Positions.TECNICO;
  const isCaptain = !isViewOnly && captain === playerId;
  const isViceCaptain = !isViewOnly && viceCaptain === playerId;
  const isLuxuryReserve = !isViewOnly && isReservePlayer && luxuryReserve === playerId;
  const canBeCaptain = canEdit && !isReservePlayer && !isCoach;

  const livePoints = isMarketClose ? (scored?.atletas?.[playerId]?.pontuacao ?? null) : null;
  const currentRound = marketStatus?.rodada_atual;

  const recentRounds = useMemo(
    () => buildRecentRounds(playerHistory, { currentRound, livePoints }),
    [playerHistory, currentRound, livePoints]
  );
  const totalPoints = useMemo(() => {
    const total = seasonTotal(playerHistory);
    const liveIsNew = recentRounds.some((item) => item.isLive);
    return liveIsNew && livePoints != null ? (total ?? 0) + livePoints : total;
  }, [playerHistory, recentRounds, livePoints]);

  const luxuryAction = getLuxuryAction({
    playerId,
    isReservePlayer: isReservePlayer && !isCoach,
    canEdit,
    luxuryReserve,
  });
  const currentLuxuryName = reserves?.find((item) => item.player?.atleta_id === luxuryReserve)
    ?.player?.apelido;

  const handleCaptain = useCallback(() => {
    haptics.selection();
    updateCaptain(playerId);
  }, [playerId, updateCaptain]);

  const handleViceCaptain = useCallback(() => {
    haptics.selection();
    updateViceCaptain(playerId);
  }, [playerId, updateViceCaptain]);

  const handleSetLuxury = useCallback(() => {
    haptics.success();
    updateLuxuryReserve(playerId);
    AccessibilityInfo.announceForAccessibility(
      `${player.apelido} é o seu reserva de luxo. Salve o time para confirmar.`
    );
  }, [player.apelido, playerId, updateLuxuryReserve]);

  const handleRemoveLuxury = useCallback(() => {
    haptics.selection();
    updateLuxuryReserve(0);
    AccessibilityInfo.announceForAccessibility(
      'Reserva de luxo removido. Salve o time para confirmar.'
    );
  }, [updateLuxuryReserve]);

  const handleSell = useCallback(() => {
    removePlayerFromLineup(player);
    onClose();
  }, [onClose, player, removePlayerFromLineup]);

  const insight = getInsight(player);
  const club = market?.clubes?.[player.clube_id] ?? scored?.clubes?.[player.clube_id];
  const fullName = 'nome' in player ? player.nome : undefined;

  const role: PlayerRole = isViewOnly
    ? isReservePlayer
      ? 'reserve'
      : null
    : isCaptain
      ? 'captain'
      : isViceCaptain
        ? 'vice'
        : isLuxuryReserve
          ? 'luxury'
          : isReservePlayer
            ? 'reserve'
            : 'starter';

  const status = OBJECT_STATUS_MARKET_PLAYER[player.status_id];
  const unavailableWarning =
    canEdit && !isReservePlayer && UNAVAILABLE.has(player.status_id) && status
      ? `${status.name}: não deve jogar a rodada. Vale trocar.`
      : undefined;

  const roundPoints = livePoints ?? player.pontos_num ?? null;

  return (
    <View style={styles.container}>
      <PlayerSheetHeader
        nickname={player.apelido}
        fullName={fullName}
        photoUrl={player.foto?.replace('FORMATO', '220x220')}
        positionName={positions?.[player.posicao_id]?.nome}
        clubName={club?.nome}
        clubShieldUrl={club?.escudos?.['60x60']}
        statusId={player.status_id}
        role={role}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingBottom: spacing.md,
          gap: spacing.md,
        }}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled>
        <PlayerPerformance
          roundPoints={roundPoints}
          isLive={isMarketClose && livePoints != null}
          price={player.preco_num ?? 0}
          variation={player.variacao_num ?? null}
          average={player.media_num ?? 0}
          games={player.jogos_num ?? 0}
          seasonPoints={totalPoints}
          minToValorize={insight.minToValorize}
        />

        <RecentRounds rounds={recentRounds} isLoading={isLoadingHistory && !!allowRequest} />

        <View style={{ gap: spacing.xs }}>
          <AppText variant="label" weight="medium" color="textSecondary">
            MAIS INFORMAÇÕES
          </AppText>
          <PlayerInsights insight={insight} clubName={club?.nome} />
        </View>
      </ScrollView>

      {canEdit ? (
        <PlayerActions
          isReservePlayer={isReservePlayer}
          canBeCaptain={canBeCaptain}
          isCaptain={isCaptain}
          isViceCaptain={isViceCaptain}
          luxuryAction={luxuryAction}
          currentLuxuryName={currentLuxuryName}
          unavailableWarning={unavailableWarning}
          onCaptain={handleCaptain}
          onViceCaptain={handleViceCaptain}
          onSetLuxury={handleSetLuxury}
          onRemoveLuxury={handleRemoveLuxury}
          onReplace={onReplace ? () => onReplace(player) : undefined}
          onSell={handleSell}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexShrink: 1,
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
});
