import { ActivityIndicator, StyleSheet } from 'react-native';

import { AppIcon, type AppIconName } from './AppIcon';
import { Pressable } from '@/components/ui/Pressable';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

type PrimaryActionProps = {
  title: string;
  onPress: () => void;
  icon?: AppIconName;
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
          borderRadius: radius.md,
          backgroundColor: inactive && !busy ? colors.disabled : background,
          opacity: pressed ? 0.85 : 1,
          gap: spacing.xs,
        },
      ]}>
      {busy ? (
        <ActivityIndicator color={colors[foreground]} size="small" />
      ) : icon ? (
        <AppIcon name={icon} size={20} color={colors[foreground]} filled />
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
