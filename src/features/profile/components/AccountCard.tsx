import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';
import { initialsOf } from '@/features/home';

type AccountCardProps = {
  fullName: string;
  handle: string;
  teamName?: string;
};

export function AccountCard({ fullName, handle, teamName }: AccountCardProps) {
  const { colors, radius, spacing } = useTokens();

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.hero,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.sm,
        },
      ]}>
      <View
        style={[styles.avatar, { backgroundColor: colors.heroAccent }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        <AppText variant="heading" weight="bold" color="surface">
          {initialsOf(fullName)}
        </AppText>
      </View>
      <View style={styles.flex}>
        <AppText variant="heading" weight="bold" color="onHero" numberOfLines={1}>
          {fullName}
        </AppText>
        <AppText variant="label" color="onHeroMuted" numberOfLines={1}>
          @{handle}
        </AppText>
        {teamName ? (
          <View style={[styles.row, { gap: spacing.xxs, marginTop: spacing.xxs }]}>
            <Feather name="shield" size={14} color={colors.heroAccent} />
            <AppText
              variant="label"
              weight="medium"
              color="onHero"
              numberOfLines={1}
              style={styles.flex}>
              {teamName}
            </AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
