import { FontAwesome } from '@expo/vector-icons';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import { Pressable } from '@/components/ui/Pressable';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

import type { SocialProvider } from '../types';

type SocialButtonsProps = {
  busy: SocialProvider | null;
  onPress: (provider: SocialProvider) => void;
};

type ButtonSpec = {
  provider: SocialProvider;
  title: string;
  icon: keyof typeof FontAwesome.glyphMap;
};

const APPLE: ButtonSpec = { provider: 'apple', title: 'Continuar com Apple', icon: 'apple' };
const GOOGLE: ButtonSpec = { provider: 'google', title: 'Continuar com Google', icon: 'google' };

// O login com Apple é nativo do iOS; no Android o botão nunca funcionaria.
const BUTTONS = Platform.OS === 'android' ? [GOOGLE] : [APPLE, GOOGLE];

export function SocialButtons({ busy, onPress }: SocialButtonsProps) {
  const { colors, radius, minTouch, spacing, isDark } = useTokens();

  const look = (provider: SocialProvider) =>
    provider === 'apple'
      ? {
          background: '#000000',
          foreground: '#FFFFFF',
          border: isDark ? colors.borderStrong : '#000000',
        }
      : { background: colors.surface, foreground: colors.textPrimary, border: colors.borderStrong };

  return (
    <View style={{ gap: spacing.sm }}>
      {BUTTONS.map(({ provider, title, icon }) => {
        const { background, foreground, border } = look(provider);
        const loading = busy === provider;
        return (
          <Pressable
            key={provider}
            onPress={() => onPress(provider)}
            disabled={busy !== null}
            accessibilityRole="button"
            accessibilityLabel={title}
            accessibilityState={{ disabled: busy !== null, busy: loading }}
            style={({ pressed }) => [
              styles.button,
              {
                minHeight: minTouch + 8,
                borderRadius: radius.md,
                backgroundColor: background,
                borderColor: border,
                gap: spacing.xs,
                opacity: pressed || (busy !== null && !loading) ? 0.7 : 1,
              },
            ]}>
            {loading ? (
              <ActivityIndicator color={foreground} size="small" />
            ) : (
              <FontAwesome name={icon} size={20} color={foreground} />
            )}
            <AppText variant="title" weight="medium" style={{ color: foreground }}>
              {title}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderWidth: 1,
  },
});
