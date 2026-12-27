import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useTokens } from '@/hooks/useTokens';

import { matchProgressLabel, type MatchProgress, type RoundPhase } from '../utils/dashboard';

type MarketClosedCardProps = { phase: RoundPhase; progress: MatchProgress | null };

/** Mercado fechado: em que pé está a rodada e quando dá para mexer no time de novo. */
export function MarketClosedCard({ phase, progress }: MarketClosedCardProps) {
  const { colors, radius, spacing } = useTokens();
  const { marketStatus } = useMarketStatus();
  if (!marketStatus) return null;

  const updating = phase === 'updating';
  const matches = updating ? null : matchProgressLabel(progress);

  return (
    <Card
      accessible
      padding={spacing.md}
      style={[styles.row, { gap: spacing.sm, borderRadius: radius.lg }]}>
      <View style={[styles.icon, { backgroundColor: colors.warningSubtle }]}>
        <Feather name="lock" size={18} color={colors.warningText} />
      </View>
      <View style={styles.flex}>
        <AppText variant="body" weight="medium">
          {updating ? 'Mercado em atualização' : 'Mercado fechado'}
        </AppText>
        {matches ? (
          <AppText variant="label">
            Rodada {marketStatus.rodada_atual}: {matches}
          </AppText>
        ) : null}
        <AppText variant="label" color="textSecondary">
          A escalação é liberada de novo quando o mercado abrir.
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: 2 },
});
