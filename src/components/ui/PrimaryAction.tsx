import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { Pressable } from '@/components/ui/Pressable';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

type PrimaryActionProps = {
  title: string;
  onPress: () => void;
  icon?: keyof typeof Feather.glyphMap;
  busy?: boolean;
  disabled?: boolean;
  tone?: 'primary' | 'neutral';
};

export function PrimaryAction({
  title,
  onPress,
  icon,
  busy,
  disabled,
  tone = 'primary',
}: PrimaryActionProps) {
  const { colors, radius, minTouch, spacing } = useTokens();
  const inactive = disabled || busy;
  const background = tone === 'primary' ? colors.primary : colors.surfaceSecondary;
  const foreground =
    inactive && !busy
      ? 'disabledForeground'
      : tone === 'primary'
        ? 'primaryForeground'
        : 'textPrimary';

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!inactive, busy: !!busy }}
      style={({ pressed }) => [
        styles.button,
        {
          minHeight: minTouch + 8,
          borderRadius: radius.full,
          backgroundColor: inactive && !busy ? colors.disabled : background,
          opacity: pressed ? 0.85 : 1,
          gap: spacing.xs,
        },
      ]}>
      {busy ? (
        <ActivityIndicator color={colors[foreground]} size="small" />
      ) : icon ? (
        <Feather name={icon} size={20} color={colors[foreground]} />
      ) : null}
      <AppText variant="title" weight="medium" color={foreground}>
        {title}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
});
