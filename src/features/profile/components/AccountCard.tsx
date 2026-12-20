import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';
import { initialsOf } from '@/src/features/home';

type AccountCardProps = {
  fullName: string;
  handle: string;
  email: string;
  emailVerified: boolean;
  teamName?: string;
};

export function AccountCard({
  fullName,
  handle,
  email,
  emailVerified,
  teamName,
}: AccountCardProps) {
  const { colors, radius, spacing } = useTokens();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.hero,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.md,
        },
      ]}>
      <View style={[styles.row, { gap: spacing.sm }]}>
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
        </View>
      </View>

      <View
        style={[
          styles.details,
          { borderTopColor: colors.heroChip, paddingTop: spacing.sm, gap: spacing.xs },
        ]}>
        {teamName ? (
          <View style={[styles.row, { gap: spacing.xs }]}>
            <Feather name="shield" size={14} color={colors.onHeroMuted} />
            <AppText variant="label" color="onHero" numberOfLines={1} style={styles.flex}>
              {teamName}
            </AppText>
          </View>
        ) : null}
        <View style={[styles.row, { gap: spacing.xs }]}>
          <Feather name="mail" size={14} color={colors.onHeroMuted} />
          <AppText variant="label" color="onHero" numberOfLines={1} style={styles.flex}>
            {email}
          </AppText>
          <View
            style={[
              styles.chip,
              {
                backgroundColor: colors.heroChip,
                borderRadius: radius.full,
                paddingHorizontal: spacing.xs,
              },
            ]}>
            <AppText
              variant="caption"
              weight="bold"
              color={emailVerified ? colors.positive : colors.heroAccent}>
              {emailVerified ? 'Confirmado' : 'Não confirmado'}
            </AppText>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {},
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: { borderTopWidth: StyleSheet.hairlineWidth },
  chip: { paddingVertical: 2 },
});
