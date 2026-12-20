import { Feather } from '@expo/vector-icons';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AnimatedCard } from '@/components/structure/AnimatedCard';
import { Loading } from '@/components/structure/Loading';
import { LiveRefreshBar } from '@/components/contexts/utils/LiveRefreshBar';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { MARKET_STATUS_NAME } from '@/constants/Market';
import { useCountdown } from '@/hooks/useCountdown';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useTokens } from '@/hooks/useTokens';

const numberFormat = new Intl.NumberFormat('pt-BR');

const MARKET_STATUS_NAMED: Record<number, string> = {
  1: 'Mercado aberto',
  2: 'Mercado fechado',
  3: 'Mercado em atualização',
  4: 'Mercado em manutenção',
  6: 'Temporada encerrada',
};

export function MarketStatusCard() {
  const { colors, spacing } = useTokens();
  const { marketStatus, isBallRolling, isSeasonOver, currentRoundInfo } = useMarketStatus();

  const isOpen = marketStatus?.status_mercado === MARKET_STATUS_NAME.ABERTO;
  const countdown = useCountdown(isOpen ? currentRoundInfo?.fechamento.timestamp : undefined);

  const closingDate = useMemo(() => {
    if (!marketStatus) return undefined;
    const { dia, mes, ano, hora, minuto } = marketStatus.fechamento;
    return format(new Date(ano, mes - 1, dia, hora, minuto), "EEEE 'às' HH:mm", { locale: ptBR });
  }, [marketStatus]);

  if (!marketStatus) {
    return <Loading />;
  }

  const isFinalRound = currentRoundInfo?.numero === currentRoundInfo?.rodadaFinal;
  const roundName = currentRoundInfo?.nome || `Rodada ${marketStatus.rodada_atual}`;

  // Status desconhecido (a API pode criar outros) cai em "Mercado fechado".
  const statusLabel = isSeasonOver
    ? MARKET_STATUS_NAMED[MARKET_STATUS_NAME.FIM_DE_TEMPORADA]
    : marketStatus.status_mercado === MARKET_STATUS_NAME.FECHADO && isBallRolling
      ? 'Bola rolando'
      : (MARKET_STATUS_NAMED[marketStatus.status_mercado] ?? MARKET_STATUS_NAMED[2]);

  const dotColor = isSeasonOver
    ? colors.textMuted
    : isOpen
      ? colors.positiveFill
      : isBallRolling
        ? colors.negativeFill
        : colors.warningFill;

  const countdownTone = countdown.isLastHour
    ? 'negative'
    : countdown.isLastDay
      ? 'warning'
      : 'text';

  return (
    <AnimatedCard delay={100} variant="flat">
      <View style={{ gap: spacing.xs }}>
        <View style={styles.row}>
          <View style={styles.status}>
            <View style={[styles.dot, { backgroundColor: dotColor }]} />
            <AppText variant="body" weight="bold">
              {statusLabel}
            </AppText>
          </View>
          <View style={styles.status}>
            {isFinalRound && !isSeasonOver ? <Badge label="Rodada final" tone="brand" /> : null}
            <AppText variant="label" weight="medium" color="textMuted">
              {isSeasonOver ? `Temporada ${marketStatus.temporada}` : roundName}
            </AppText>
          </View>
        </View>

        {isSeasonOver ? (
          <View accessible accessibilityRole="alert" style={styles.status}>
            <Feather name="flag" size={16} color={colors.textMuted} />
            <AppText variant="label" color="textMuted" style={styles.flex}>
              A temporada {marketStatus.temporada} do Fantasy BR terminou após a{' '}
              {roundName.toLowerCase()}. Pontos, escalações e ligas mostram o resultado final; as
              parciais voltam quando o mercado da próxima temporada abrir.
            </AppText>
          </View>
        ) : null}

        {isOpen && countdown.label ? (
          <View
            accessible
            accessibilityLabel={`Mercado fecha em ${countdown.label}, ${closingDate}`}
            style={styles.row}>
            <View style={styles.status}>
              <Feather name="clock" size={16} color={colors[countdownTone]} />
              <AppText variant="title" weight="bold" color={countdownTone}>
                Fecha em {countdown.label}
              </AppText>
            </View>
            <AppText variant="label" color="textMuted">
              {closingDate}
            </AppText>
          </View>
        ) : null}

        {isBallRolling ? (
          <AppText variant="label" color="textMuted">
            Parciais atualizadas em tempo real
          </AppText>
        ) : null}

        {/* Progresso até a próxima atualização (parciais, partidas e tabela): com o mercado
            aberto ou com o mercado fechado e jogos em andamento */}
        {isOpen || (marketStatus.status_mercado === MARKET_STATUS_NAME.FECHADO && isBallRolling) ? (
          <LiveRefreshBar />
        ) : null}

        {marketStatus.times_escalados > 0 && !isSeasonOver ? (
          <AppText variant="label" color="textMuted">
            {numberFormat.format(marketStatus.times_escalados)} times escalados nesta rodada
          </AppText>
        ) : null}
      </View>
    </AnimatedCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flex: {
    flex: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
