import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

export function RankingCard({ position, variation }: { position: number; variation: number }) {
  const { colors, radius, spacing } = useTokens();
  const tone = variation > 0 ? 'positive' : variation < 0 ? 'negative' : 'textMuted';
  const icon = variation > 0 ? 'trending-up' : variation < 0 ? 'trending-down' : 'minus';
  const label =
    variation > 0
      ? `Subiu ${variation.toLocaleString('pt-BR')} posições`
      : variation < 0
        ? `Caiu ${Math.abs(variation).toLocaleString('pt-BR')} posições`
        : 'Sem mudança desde a última rodada';

  return (
    <View
      accessible
      accessibilityLabel={`Posição no ranking geral: ${position}º. ${label}`}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.md,
        },
      ]}>
      <View
        style={[styles.icon, { backgroundColor: colors.brandContainer, borderRadius: radius.md }]}>
        <Feather name="hash" size={18} color={colors.brandText} />
      </View>
      <View style={styles.flex}>
        <AppText variant="caption" weight="medium" color="textMuted">
          RANKING GERAL
        </AppText>
        <AppText variant="heading" weight="bold">
          {position.toLocaleString('pt-BR')}º
        </AppText>
      </View>
      <View style={[styles.variation, { gap: spacing.xxs }]}>
        <Feather name={icon} size={14} color={colors[tone]} />
        <AppText
          variant="caption"
          weight="bold"
          color={tone}
          numberOfLines={2}
          style={styles.variationText}>
          {label}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  variation: { flexDirection: 'row', alignItems: 'center', maxWidth: '45%' },
  variationText: { flexShrink: 1 },
});
