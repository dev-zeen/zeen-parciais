import { Feather } from '@expo/vector-icons';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { Pressable } from '@/components/ui/Pressable';
import { FORMATIONS, LINEUPS_DEFAULT_OBJECT } from '@/constants/Formations';
import { MARKET_STATUS_NAME } from '@/constants/Market';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useTokens } from '@/hooks/useTokens';
import type { FullClubInfo } from '@/models/Club';

import { slotSummary } from '../utils/dashboard';
import { formatCount } from '../utils/format';

/** Situação da escalação na rodada e a próxima ação: escalar, editar ou ver as parciais. */
export function LineupCard({ team }: { team: FullClubInfo }) {
  const { colors, radius, spacing, minTouch } = useTokens();
  const { marketStatus, currentRoundInfo } = useMarketStatus();
  if (!marketStatus) return null;

  const isOpen = marketStatus.status_mercado === MARKET_STATUS_NAME.ABERTO;
  const players = team.atletas ?? [];
  const escalated = players.length > 0;
  const captain = players.find((player) => player.atleta_id === team.capitao_id);
  const luxury = team.reserva_luxo_id
    ? (team.reservas ?? []).find((player) => player.atleta_id === team.reserva_luxo_id)
    : undefined;
  const formation = (LINEUPS_DEFAULT_OBJECT as Record<number, string>)[team.esquema_id ?? 4];
  const closesAt = currentRoundInfo?.fechamento.data;
  const closingLabel = closesAt
    ? format(closesAt, "EEEE', 'dd/MM 'às' HH:mm", { locale: ptBR })
    : null;
  const lineups = marketStatus.times_escalados;
  const slots = slotSummary(FORMATIONS[formation]?.starting ?? [], players);
  const showSlots = escalated || isOpen;

  const title = escalated
    ? isOpen
      ? 'Time escalado'
      : 'Escalação confirmada'
    : isOpen
      ? 'Você ainda não escalou o time'
      : 'Você não escalou nesta rodada';
  const subtitle = escalated
    ? [
        formation,
        captain ? `Capitão ${captain.apelido}` : 'Sem capitão',
        luxury ? `Reserva de luxo ${luxury.apelido}` : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : isOpen
      ? closingLabel
        ? `Escale até ${closingLabel} para pontuar.`
        : 'Escale antes do mercado fechar para pontuar.'
      : 'Seu time não pontua nesta rodada. Quando o mercado abrir, escale para a próxima.';
  const link: { title: string; href: Href } | null = escalated
    ? isOpen
      ? { title: 'Editar', href: '/(tabs)/team' }
      : { title: 'Ver', href: '/(tabs)/team' }
    : null;
  const needsLineup = isOpen && !escalated;

  return (
    <Card
      padding={spacing.md}
      style={{
        gap: spacing.sm,
        borderRadius: radius.lg,
        backgroundColor: needsLineup ? colors.warningSubtle : colors.surface,
      }}>
      <View style={[styles.row, { gap: spacing.sm }]}>
        <View
          style={[
            styles.icon,
            {
              backgroundColor: escalated
                ? colors.successSubtle
                : needsLineup
                  ? colors.surface
                  : colors.surfaceSecondary,
            },
          ]}>
          <AppIcon
            name={escalated ? 'check' : needsLineup ? 'pitch' : 'slash'}
            size={18}
            color={
              escalated
                ? colors.successText
                : needsLineup
                  ? colors.warningText
                  : colors.textSecondary
            }
          />
        </View>
        <View style={styles.flex}>
          <AppText variant="body" weight="medium">
            {title}
          </AppText>
          <AppText variant="label" color="textSecondary">
            {subtitle}
          </AppText>
        </View>
        {link ? (
          <Pressable
            onPress={() => router.push(link.href)}
            accessibilityRole="button"
            accessibilityLabel={isOpen ? 'Editar escalação' : 'Ver escalação'}
            hitSlop={8}
            style={({ pressed }) => [
              styles.row,
              { minHeight: minTouch, gap: spacing.xxs, opacity: pressed ? 0.6 : 1 },
            ]}>
            <AppText variant="label" weight="medium" color="primaryText">
              {link.title}
            </AppText>
            <Feather name="chevron-right" size={16} color={colors.primaryText} />
          </Pressable>
        ) : null}
      </View>

      {showSlots && slots.length > 0 ? (
        <View
          style={[styles.wrap, { gap: spacing.xxs }]}
          accessible
          accessibilityLabel={`Posições: ${slots.map((slot) => `${slot.abbr} ${slot.filled} de ${slot.required}`).join(', ')}`}>
          {slots.map((slot) => {
            const complete = slot.filled === slot.required;
            return (
              <View
                key={slot.position}
                style={[
                  styles.slot,
                  {
                    borderRadius: radius.full,
                    paddingHorizontal: spacing.xs,
                    backgroundColor: complete
                      ? colors.surfaceSecondary
                      : needsLineup
                        ? colors.surface
                        : colors.warningSubtle,
                  },
                ]}>
                <AppText
                  variant="caption"
                  weight="medium"
                  color={complete ? 'textSecondary' : 'warningText'}>
                  {slot.abbr} {slot.filled}/{slot.required}
                </AppText>
              </View>
            );
          })}
        </View>
      ) : null}

      {needsLineup ? (
        <PrimaryAction
          title="Escalar meu time"
          icon="pitch"
          onPress={() => router.push('/(tabs)/team')}
        />
      ) : null}

      {lineups > 0 ? (
        <AppText variant="caption" color="textSecondary">
          {formatCount(lineups)} {lineups === 1 ? 'time escalado' : 'times escalados'} nesta rodada
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: 2 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  slot: { paddingVertical: 2 },
});
