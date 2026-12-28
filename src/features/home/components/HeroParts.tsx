import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

/** Seta e valor de uma variação sobre o fundo do painel (verde sobe, vermelho cai). */
export function HeroVariation({ value, text }: { value: number; text: string }) {
  const { colors } = useTokens();
  if (value === 0) return null;
  const up = value > 0;
  return (
    <View style={styles.row}>
      <AppIcon
        name={up ? 'value-up' : 'value-down'}
        size={14}
        color={up ? colors.successText : colors.dangerText}
        filled
      />
      <AppText variant="caption" weight="medium" color={up ? 'successText' : 'dangerText'}>
        {text}
      </AppText>
    </View>
  );
}

/** Rótulo em caixa alta com o valor abaixo, para as linhas de números do painel. */
export function HeroStat({
  label,
  children,
  divided,
}: {
  label: string;
  children: ReactNode;
  divided?: boolean;
}) {
  const { colors, spacing } = useTokens();
  return (
    <View
      style={[
        styles.stat,
        divided && {
          borderLeftWidth: StyleSheet.hairlineWidth,
          borderLeftColor: colors.heroChip,
          paddingLeft: spacing.sm,
        },
      ]}>
      <AppText variant="caption" weight="medium" color="onHeroMuted" numberOfLines={1}>
        {label.toUpperCase()}
      </AppText>
      {children}
    </View>
  );
}

/** Bloco rebaixado dentro do painel, para destacar um par de números. */
export function HeroTile({ label, children }: { label: string; children: ReactNode }) {
  const { colors, radius, spacing } = useTokens();
  return (
    <View
      style={[
        styles.tile,
        {
          backgroundColor: colors.heroChip,
          borderRadius: radius.md,
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xs,
        },
      ]}>
      <AppText variant="caption" weight="medium" color="onHeroMuted" numberOfLines={1}>
        {label.toUpperCase()}
      </AppText>
      {children}
    </View>
  );
}

/** Linha de estatísticas no rodapé do painel, separada por um filete. */
export function HeroStatsRow({ children }: { children: ReactNode }) {
  const { colors, spacing } = useTokens();
  return (
    <View
      style={[
        styles.statsRow,
        { borderTopColor: colors.heroChip, paddingTop: spacing.sm, gap: spacing.sm },
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  stat: { flex: 1, gap: 2 },
  tile: { flex: 1, gap: 2 },
  statsRow: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
});
