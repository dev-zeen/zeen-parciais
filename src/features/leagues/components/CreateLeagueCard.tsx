import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Pressable } from '@/components/ui/Pressable';
import { useTokens } from '@/hooks/useTokens';

import type { LeagueFormat } from '../types';
import { FORMAT_LABEL } from '../utils/leagueErrors';
import { FORMAT_ICON } from './LeagueCard';

const OPTIONS: { format: LeagueFormat; path: string; description: string }[] = [
  {
    format: 'CLASSIC',
    path: '/leagues/create/classic',
    description: 'Ranking pela soma dos pontos',
  },
  {
    format: 'HEAD_TO_HEAD',
    path: '/leagues/create/points',
    description: 'Confrontos a cada rodada, com tabela',
  },
  { format: 'KNOCKOUT', path: '/leagues/create/knockout', description: 'Chaveamento até a final' },
];

export function CreateLeagueCard() {
  const { colors, radius, spacing } = useTokens();

  return (
    <Card padding={spacing.xs} style={{ borderRadius: radius.lg }}>
      {OPTIONS.map((option, index) => (
        <View key={option.format}>
          {index > 0 ? (
            <View
              style={{
                height: StyleSheet.hairlineWidth,
                backgroundColor: colors.border,
                marginLeft: 52,
              }}
            />
          ) : null}
          <Pressable
            onPress={() => router.push({ pathname: option.path as '/leagues/create/classic' })}
            accessibilityRole="button"
            accessibilityLabel={`Criar liga ${FORMAT_LABEL[option.format]}. ${option.description}`}
            style={({ pressed }) => [
              styles.row,
              {
                gap: spacing.sm,
                padding: spacing.xs,
                borderRadius: radius.md,
                backgroundColor: pressed ? colors.surfaceSecondary : 'transparent',
              },
            ]}>
            <View
              style={[
                styles.icon,
                { backgroundColor: colors.surfaceSecondary, borderRadius: radius.md },
              ]}>
              <AppIcon name={FORMAT_ICON[option.format]} size={20} color={colors.textPrimary} />
            </View>
            <View style={styles.flex}>
              <AppText variant="body" weight="medium">
                {FORMAT_LABEL[option.format]}
              </AppText>
              <AppText variant="label" color="textSecondary">
                {option.description}
              </AppText>
            </View>
            <Feather name="plus" size={18} color={colors.primaryText} />
          </Pressable>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 60 },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
});
