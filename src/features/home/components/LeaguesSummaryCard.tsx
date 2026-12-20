import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Pressable } from '@/components/ui/Pressable';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useTokens } from '@/hooks/useTokens';
import { useMyLeagues } from '@/features/leagues';

const SHOWN = 3;

export function LeaguesSummaryCard() {
  const { colors, radius, spacing, minTouch } = useTokens();
  const leagues = useMyLeagues(true);
  const all = leagues.data ?? [];
  if (all.length === 0) return null;

  return (
    <View style={{ gap: spacing.sm }}>
      <SectionHeader
        title="Suas ligas"
        right={
          <Pressable
            onPress={() => router.push('/(tabs)/leagues')}
            accessibilityRole="button"
            accessibilityLabel="Ver todas as ligas"
            hitSlop={8}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
            <AppText variant="label" weight="bold" color="brandText">
              Ver todas
            </AppText>
          </Pressable>
        }
      />
      <Card padding={0} style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
        {all.slice(0, SHOWN).map((league, index) => (
          <View key={league.id}>
            {index > 0 ? (
              <View
                style={{
                  height: StyleSheet.hairlineWidth,
                  backgroundColor: colors.border,
                  marginLeft: spacing.md,
                }}
              />
            ) : null}
            <Pressable
              onPress={() =>
                router.push({ pathname: '/leagues/league/[id]', params: { id: String(league.id) } })
              }
              accessibilityRole="button"
              accessibilityLabel={`Liga ${league.name}${league.myPosition ? `, você está em ${league.myPosition}º` : ''}`}
              style={({ pressed }) => [
                styles.row,
                {
                  minHeight: minTouch + spacing.xs,
                  paddingHorizontal: spacing.md,
                  gap: spacing.sm,
                  backgroundColor: pressed ? colors.surfaceAlt : 'transparent',
                },
              ]}>
              <AppText variant="body" weight="medium" numberOfLines={1} style={styles.flex}>
                {league.name}
              </AppText>
              <AppText
                variant="body"
                weight="bold"
                color={league.myPosition ? 'text' : 'textMuted'}>
                {league.myPosition ? `${league.myPosition}º` : '—'}
              </AppText>
              <AppText variant="label" color="textMuted">
                de {league.memberCount}
              </AppText>
              <Feather name="chevron-right" size={16} color={colors.textMuted} />
            </Pressable>
          </View>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
