import { Feather } from '@expo/vector-icons';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LiveRefreshBar } from '@/components/contexts/utils/LiveRefreshBar';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { Pressable } from '@/components/ui/Pressable';
import { LINEUPS_DEFAULT_OBJECT } from '@/constants/Formations';
import { MARKET_STATUS_NAME } from '@/constants/Market';
import { useCountdown } from '@/hooks/useCountdown';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useTokens } from '@/hooks/useTokens';
import type { FullClubInfo } from '@/models/Club';
import type { Palette } from '@/styles/tokens';

import { formatCount, formatMoney } from '../utils/format';

type Phase = 'open' | 'live' | 'closed' | 'updating';

const PHASE: Record<Phase, { label: string; tone: keyof Palette }> = {
  open: { label: 'Mercado aberto', tone: 'positiveFill' },
  live: { label: 'Bola rolando', tone: 'negativeFill' },
  closed: { label: 'Mercado fechado', tone: 'warningFill' },
  updating: { label: 'Mercado em atualização', tone: 'warningFill' },
};

export function RoundCard({ team }: { team: FullClubInfo }) {
  const { colors, radius, spacing } = useTokens();
  const { marketStatus, isBallRolling, currentRoundInfo } = useMarketStatus();
  const isOpen = marketStatus?.status_mercado === MARKET_STATUS_NAME.ABERTO;
  const countdown = useCountdown(isOpen ? currentRoundInfo?.fechamento.timestamp : undefined);
  if (!marketStatus) return null;

  const phase: Phase = isOpen
    ? 'open'
    : isBallRolling
      ? 'live'
      : marketStatus.status_mercado === MARKET_STATUS_NAME.EM_ATUALIZACAO
        ? 'updating'
        : 'closed';
  const closesAt = currentRoundInfo?.fechamento.data;
  const closingLabel = closesAt
    ? format(closesAt, "EEEE', 'dd/MM 'às' HH:mm", { locale: ptBR })
    : null;
  const players = team.atletas ?? [];
  const escalated = players.length > 0;
  const captain = players.find((player) => player.atleta_id === team.capitao_id);
  const formation = (LINEUPS_DEFAULT_OBJECT as Record<number, string>)[team.esquema_id ?? 4];
  const countdownTone: keyof Palette = countdown.isLastHour
    ? 'negative'
    : countdown.isLastDay
      ? 'warning'
      : 'text';

  return (
    <Card padding={spacing.md} style={{ gap: spacing.md, borderRadius: radius.lg }}>
      <View style={styles.row}>
        <View>
          <AppText variant="caption" weight="bold" color="textMuted">
            {(currentRoundInfo?.nome || `Rodada ${marketStatus.rodada_atual}`).toUpperCase()}
          </AppText>
          <View style={[styles.row, { gap: spacing.xs, justifyContent: 'flex-start' }]}>
            <View style={[styles.dot, { backgroundColor: colors[PHASE[phase].tone] }]} />
            <AppText variant="title" weight="bold">
              {PHASE[phase].label}
            </AppText>
          </View>
        </View>
        {isOpen && countdown.label ? (
          <View style={styles.end} accessible accessibilityLabel={`Fecha em ${countdown.label}`}>
            <AppText variant="caption" color="textMuted">
              Fecha em
            </AppText>
            <AppText variant="title" weight="bold" color={countdownTone}>
              {countdown.label}
            </AppText>
          </View>
        ) : null}
      </View>

      {isBallRolling ? <LiveRefreshBar /> : null}

      <View
        style={[
          styles.lineup,
          {
            backgroundColor: escalated
              ? colors.surfaceAlt
              : isOpen
                ? colors.warningContainer
                : colors.surfaceAlt,
            borderRadius: radius.md,
            padding: spacing.sm,
            gap: spacing.sm,
          },
        ]}>
        <View
          style={[
            styles.icon,
            { backgroundColor: escalated ? colors.positiveContainer : colors.surface },
          ]}>
          <Feather
            name={escalated ? 'check' : isOpen ? 'alert-circle' : 'slash'}
            size={18}
            color={escalated ? colors.positive : isOpen ? colors.warning : colors.textMuted}
          />
        </View>
        <View style={styles.flex}>
          <AppText variant="body" weight="bold">
            {escalated
              ? isOpen
                ? 'Time escalado'
                : 'Seu time está em campo'
              : isOpen
                ? 'Você ainda não escalou o time'
                : 'Sem escalação nesta rodada'}
          </AppText>
          <AppText variant="label" color="textMuted">
            {escalated
              ? [
                  formation,
                  captain ? `Capitão ${captain.apelido}` : null,
                  team.valor_time ? formatMoney(team.valor_time) : null,
                ]
                  .filter(Boolean)
                  .join(' · ')
              : isOpen
                ? closingLabel
                  ? `Escale até ${closingLabel} para pontuar.`
                  : 'Escale antes do mercado fechar para pontuar.'
                : 'O mercado fechou sem uma escalação sua. Volte quando ele abrir.'}
          </AppText>
        </View>
      </View>

      {isOpen ? (
        escalated ? (
          <Pressable
            onPress={() => router.push('/(tabs)/team')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.link, { opacity: pressed ? 0.6 : 1 }]}>
            <AppText variant="body" weight="bold" color="brandText">
              Editar escalação
            </AppText>
            <Feather name="arrow-right" size={16} color={colors.brandText} />
          </Pressable>
        ) : (
          <PrimaryAction
            title="Escalar meu time"
            icon="users"
            onPress={() => router.push('/(tabs)/team')}
          />
        )
      ) : escalated ? (
        <PrimaryAction
          title="Ver parciais"
          icon="activity"
          onPress={() => router.push('/(tabs)/rodada')}
        />
      ) : null}

      {marketStatus.times_escalados > 0 ? (
        <AppText variant="label" color="textMuted" style={styles.center}>
          {formatCount(marketStatus.times_escalados)}{' '}
          {marketStatus.times_escalados === 1 ? 'time escalado' : 'times escalados'} nesta rodada
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  end: { alignItems: 'flex-end' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  lineup: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: 2 },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
  },
  center: { textAlign: 'center' },
});
