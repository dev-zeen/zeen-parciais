import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';
import { numberToString } from '@/utils/parseTo';

type PlayerPerformanceProps = {
  /** Parcial da rodada em andamento ou, com o mercado aberto, a última pontuação */
  roundPoints: number | null;
  isLive: boolean;
  price: number;
  variation: number | null;
  average: number;
  games: number;
  seasonPoints: number | null;
  minToValorize: number | null;
};

const signed = (value: number) => `${value > 0 ? '+' : ''}${numberToString(value)}`;

/** Indicadores principais numa única superfície, em duas linhas de três. */
export function PlayerPerformance({
  roundPoints,
  isLive,
  price,
  variation,
  average,
  games,
  seasonPoints,
  minToValorize,
}: PlayerPerformanceProps) {
  const { colors, spacing, radius } = useTokens();
  const pointsColor =
    roundPoints == null || roundPoints === 0
      ? 'textPrimary'
      : roundPoints > 0
        ? 'successText'
        : 'dangerText';
  const variationColor =
    variation == null || variation === 0
      ? 'textSecondary'
      : variation > 0
        ? 'successText'
        : 'dangerText';

  const divider = { backgroundColor: colors.border };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surfaceSecondary, borderRadius: radius.md, padding: spacing.sm },
      ]}>
      <View style={styles.row}>
        <Metric
          label={isLive ? 'Parcial' : 'Última rodada'}
          value={roundPoints == null ? '—' : numberToString(roundPoints)}
          color={pointsColor}
          emphasis
        />
        <View style={[styles.vDivider, divider]} />
        <Metric
          label="Preço"
          value={`Z$ ${numberToString(price)}`}
          caption={variation == null ? undefined : signed(variation)}
          captionColor={variationColor}
          accessibilityValue={
            variation == null
              ? undefined
              : `${variation >= 0 ? 'valorizou' : 'desvalorizou'} ${numberToString(Math.abs(variation))}`
          }
          emphasis
        />
        <View style={[styles.vDivider, divider]} />
        <Metric label="Média" value={numberToString(average)} emphasis />
      </View>

      <View style={[styles.hDivider, divider, { marginVertical: spacing.xs }]} />

      <View style={styles.row}>
        <Metric label="Jogos" value={String(games)} />
        <View style={[styles.vDivider, divider]} />
        <Metric
          label="Na temporada"
          value={seasonPoints == null ? '—' : numberToString(seasonPoints)}
        />
        <View style={[styles.vDivider, divider]} />
        <Metric
          label="Mín. valorizar"
          value={minToValorize == null ? '—' : numberToString(minToValorize)}
          accessibilityLabelOverride="Mínimo para valorizar"
        />
      </View>
    </View>
  );
}

type MetricProps = {
  label: string;
  value: string;
  color?: string;
  caption?: string;
  captionColor?: string;
  emphasis?: boolean;
  accessibilityValue?: string;
  accessibilityLabelOverride?: string;
};

function Metric({
  label,
  value,
  color = 'textPrimary',
  caption,
  captionColor = 'textSecondary',
  emphasis = false,
  accessibilityValue,
  accessibilityLabelOverride,
}: MetricProps) {
  return (
    <View
      style={styles.metric}
      accessible
      accessibilityLabel={[accessibilityLabelOverride ?? label, value, accessibilityValue]
        .filter(Boolean)
        .join(', ')}>
      <AppText variant="caption" weight="medium" color="textSecondary" numberOfLines={1}>
        {label}
      </AppText>
      <View style={styles.valueRow}>
        <AppText
          variant={emphasis ? 'title' : 'body'}
          weight={emphasis ? 'bold' : 'medium'}
          color={color}
          numberOfLines={1}
          adjustsFontSizeToFit>
          {value}
        </AppText>
        {caption ? (
          <AppText variant="caption" weight="medium" color={captionColor} numberOfLines={1}>
            {caption}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  metric: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 4,
  },
  valueRow: {
    alignItems: 'center',
  },
  vDivider: {
    width: StyleSheet.hairlineWidth,
  },
  hDivider: {
    height: StyleSheet.hairlineWidth,
  },
});
