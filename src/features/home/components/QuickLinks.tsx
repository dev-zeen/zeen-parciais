import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { useTokens } from '@/hooks/useTokens';

type Link = { icon: AppIconName; title: string; subtitle: string; href: Href };

const LINKS: Link[] = [
  {
    icon: 'player-card',
    title: 'Mercado',
    subtitle: 'Compre e venda',
    href: '/(tabs)/team/market',
  },
  { icon: 'scoreboard', title: 'Rodada', subtitle: 'Parciais e jogos', href: '/(tabs)/rodada' },
  { icon: 'league', title: 'Ligas', subtitle: 'Suas disputas', href: '/(tabs)/leagues' },
];

export function QuickLinks() {
  const { colors, radius, spacing } = useTokens();

  return (
    <View style={[styles.row, { gap: spacing.sm }]}>
      {LINKS.map((link) => (
        <Pressable
          key={link.title}
          onPress={() => router.push(link.href)}
          accessibilityRole="button"
          accessibilityLabel={`${link.title}. ${link.subtitle}`}
          style={({ pressed }) => [
            styles.tile,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              paddingHorizontal: spacing.sm,
              gap: spacing.xs,
              opacity: pressed ? 0.7 : 1,
            },
          ]}>
          <AppIcon name={link.icon} size={20} color={colors.primaryText} />
          <AppText variant="body" weight="medium" numberOfLines={1}>
            {link.title}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  tile: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
