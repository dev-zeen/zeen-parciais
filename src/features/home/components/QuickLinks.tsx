import { Feather } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { useTokens } from '@/hooks/useTokens';

type Link = { icon: keyof typeof Feather.glyphMap; title: string; subtitle: string; href: Href };

const LINKS: Link[] = [
  {
    icon: 'shopping-bag',
    title: 'Mercado',
    subtitle: 'Compre e venda',
    href: '/(tabs)/team/market',
  },
  { icon: 'activity', title: 'Rodada', subtitle: 'Parciais e jogos', href: '/(tabs)/rodada' },
  { icon: 'award', title: 'Ligas', subtitle: 'Suas disputas', href: '/(tabs)/leagues' },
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
          <Feather name={link.icon} size={18} color={colors.primaryText} />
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
