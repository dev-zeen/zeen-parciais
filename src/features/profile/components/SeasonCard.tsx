import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { StatItem } from '@/components/ui/StatItem';
import { useTokens } from '@/hooks/useTokens';

import type { ProfileStat } from '../hooks/useProfileOverview';

type SeasonCardProps = {
  stats: ProfileStat[];
  ranking: { position: number; variation: number } | null;
};

const variationHint = (variation: number) =>
  variation > 0
    ? `▲ ${variation.toLocaleString('pt-BR')}`
    : variation < 0
      ? `▼ ${Math.abs(variation).toLocaleString('pt-BR')}`
      : 'Sem mudança';

export function SeasonCard({ stats, ranking }: SeasonCardProps) {
  const { colors, radius, spacing } = useTokens();
  const [rounds, average, highest, lowest] = stats;

  return (
    <Card padding={spacing.md} style={{ borderRadius: radius.lg, gap: spacing.md }}>
      <View style={styles.row}>
        <StatItem
          label="Ranking geral"
          value={ranking ? `${ranking.position.toLocaleString('pt-BR')}º` : '—'}
          hint={ranking ? variationHint(ranking.variation) : undefined}
          hintTone={
            !ranking || ranking.variation === 0
              ? 'textSecondary'
              : ranking.variation > 0
                ? 'successText'
                : 'dangerText'
          }
        />
        <StatItem label="Média" value={average.value} hint={average.caption} />
        <StatItem label="Rodadas" value={rounds.value} hint="jogadas" />
      </View>
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      <View style={styles.row}>
        <StatItem
          label="Maior pontuação"
          value={highest.value}
          tone={highest.tone === 'successText' ? 'successText' : 'textPrimary'}
          hint={highest.caption}
        />
        <StatItem
          label="Menor pontuação"
          value={lowest.value}
          tone={lowest.tone === 'dangerText' ? 'dangerText' : 'textPrimary'}
          hint={lowest.caption}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  divider: { height: StyleSheet.hairlineWidth },
});
