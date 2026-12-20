import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';
import { numberToString } from '@/utils/parseTo';
import { RecentRound, Trend, recentAverage, trendOf } from '@/utils/playerSheet';

type RecentRoundsProps = {
  rounds: RecentRound[];
  isLoading: boolean;
};

const CHART_HEIGHT = 64;
const BASELINE = 0.78;
const MIN_BAR = 3;

const TREND: Record<
  Trend,
  {
    icon: keyof typeof Feather.glyphMap;
    color: 'successText' | 'dangerText' | 'textSecondary';
    label: string;
  }
> = {
  up: { icon: 'trending-up', color: 'successText', label: 'em alta' },
  down: { icon: 'trending-down', color: 'dangerText', label: 'em queda' },
  flat: { icon: 'minus', color: 'textSecondary', label: 'estável' },
};

/**
 * Barras das últimas rodadas com a rodada atual em destaque. A altura é fixa para a ficha
 * não pular quando o histórico termina de carregar.
 */
export function RecentRounds({ rounds, isLoading }: RecentRoundsProps) {
  const { colors, spacing, radius } = useTokens();
  const average = recentAverage(rounds);
  const trend = trendOf(rounds);
  const maxAbs = Math.max(1, ...rounds.map((item) => Math.abs(item.points ?? 0)));
  const up = CHART_HEIGHT * BASELINE;
  const down = CHART_HEIGHT - up;
  const trendInfo = trend ? TREND[trend] : null;

  const summary = rounds
    .map((item) =>
      item.points == null
        ? `rodada ${item.round}, não jogou`
        : `rodada ${item.round}${item.isLive ? ' ao vivo' : ''}, ${numberToString(item.points)} pontos`
    )
    .join('; ');

  return (
    <View style={{ gap: spacing.xs }}>
      <View style={styles.titleRow}>
        <AppText variant="label" weight="medium" color="textSecondary">
          ÚLTIMAS RODADAS
        </AppText>
        {average != null ? (
          <View
            style={styles.average}
            accessible
            accessibilityLabel={`Média recente ${numberToString(average)}${
              trendInfo ? `, ${trendInfo.label}` : ''
            }`}>
            <AppText variant="label" color="textSecondary">
              Média recente{' '}
              <AppText variant="label" weight="medium">
                {numberToString(average)}
              </AppText>
            </AppText>
            {trendInfo ? (
              <Feather name={trendInfo.icon} size={14} color={colors[trendInfo.color]} />
            ) : null}
          </View>
        ) : null}
      </View>

      <View
        style={[styles.chart, { height: CHART_HEIGHT + 34 }]}
        accessible
        accessibilityLabel={
          isLoading
            ? 'Carregando as últimas rodadas'
            : rounds.length
              ? `Pontuação recente: ${summary}`
              : 'Sem rodadas nesta temporada'
        }>
        {isLoading ? (
          <View style={styles.bars}>
            {Array.from({ length: 6 }).map((_, index) => (
              <View key={index} style={styles.column}>
                <View style={{ height: 14 }} />
                <View style={{ height: up, justifyContent: 'flex-end' }}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: up * (0.35 + (index % 3) * 0.2),
                        borderRadius: radius.sm / 2,
                        backgroundColor: colors.surfaceSecondary,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        ) : rounds.length === 0 ? (
          <View style={styles.empty}>
            <AppText variant="body" color="textSecondary" align="center">
              Ainda sem rodadas nesta temporada.
            </AppText>
          </View>
        ) : (
          <View style={styles.bars}>
            {rounds.map((item) => {
              const played = item.points != null;
              const value = item.points ?? 0;
              const height = played
                ? Math.max(MIN_BAR, (Math.abs(value) / maxAbs) * (value >= 0 ? up : down))
                : 0;
              const barColor = item.isCurrent
                ? colors.primary
                : value < 0
                  ? colors.dangerText
                  : colors.primaryText;
              const valueColor = item.isCurrent
                ? 'primaryText'
                : value < 0
                  ? 'dangerText'
                  : 'textPrimary';

              return (
                <View key={item.round} style={styles.column}>
                  <AppText
                    variant="caption"
                    weight="medium"
                    color={played ? valueColor : 'textSecondary'}
                    align="center"
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.2}
                    style={{ height: 14 }}>
                    {played ? numberToString(value).replace(',00', '') : '—'}
                  </AppText>
                  <View style={{ height: CHART_HEIGHT }}>
                    <View style={{ height: up, justifyContent: 'flex-end' }}>
                      {played && value >= 0 ? (
                        <View
                          style={[
                            styles.bar,
                            {
                              height,
                              backgroundColor: barColor,
                              opacity: item.isCurrent ? 1 : 0.55,
                              borderTopLeftRadius: radius.sm / 2,
                              borderTopRightRadius: radius.sm / 2,
                            },
                          ]}
                        />
                      ) : null}
                    </View>
                    <View style={[styles.baseline, { backgroundColor: colors.border }]} />
                    <View style={{ height: down - StyleSheet.hairlineWidth }}>
                      {played && value < 0 ? (
                        <View
                          style={[
                            styles.bar,
                            {
                              height,
                              backgroundColor: barColor,
                              opacity: item.isCurrent ? 1 : 0.55,
                              borderBottomLeftRadius: radius.sm / 2,
                              borderBottomRightRadius: radius.sm / 2,
                            },
                          ]}
                        />
                      ) : null}
                    </View>
                  </View>
                  <AppText
                    variant="caption"
                    weight={item.isCurrent ? 'bold' : 'regular'}
                    color={item.isCurrent ? 'primaryText' : 'textSecondary'}
                    align="center"
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.2}
                    style={{ marginTop: 4 }}>
                    {item.isLive ? 'Agora' : `R${item.round}`}
                  </AppText>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  average: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chart: {
    justifyContent: 'flex-start',
  },
  bars: {
    flexDirection: 'row',
    gap: 6,
  },
  column: {
    flex: 1,
  },
  bar: {
    width: '56%',
    alignSelf: 'center',
  },
  baseline: {
    height: StyleSheet.hairlineWidth,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
