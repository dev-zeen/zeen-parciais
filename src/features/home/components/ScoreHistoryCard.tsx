import { View } from 'react-native';

import { LineChart } from '@/components/charts/LineChart';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { useTokens } from '@/hooks/useTokens';

type ScoreHistoryCardProps = { points: number[]; labels: string[]; playedRounds: number };

export function ScoreHistoryCard({ points, labels, playedRounds }: ScoreHistoryCardProps) {
  const { radius, spacing } = useTokens();
  if (points.length === 0) return null;

  return (
    <Card
      padding={spacing.md}
      style={{ gap: spacing.sm, borderRadius: radius.lg, overflow: 'hidden' }}>
      <View>
        <AppText variant="title" weight="medium" accessibilityRole="header">
          Pontuação por rodada
        </AppText>
        <AppText variant="label" color="textSecondary">
          {playedRounds === 1 ? '1 rodada disputada' : `${playedRounds} rodadas disputadas`} ·
          últimas {points.length}
        </AppText>
      </View>
      <View style={{ marginHorizontal: -spacing.md }}>
        <LineChart data={points} labels={labels} height={200} showGrid={false} />
      </View>
    </Card>
  );
}
