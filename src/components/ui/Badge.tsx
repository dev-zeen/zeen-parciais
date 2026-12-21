import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

export type BadgeTone =
  'neutral' | 'primary' | 'secondary' | 'accent' | 'info' | 'success' | 'danger' | 'warning';

type BadgeProps = {
  label: string;
  tone?: BadgeTone;
};

/** Badge: fundo suave da família + texto legível da mesma família. Não use mais de 2 tons por card. */
export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const { colors, radius, spacing } = useTokens();

  const tones = {
    neutral: { bg: colors.neutralSubtle, text: 'textSecondary' },
    primary: { bg: colors.primarySubtle, text: 'primaryText' },
    secondary: { bg: colors.secondarySubtle, text: 'secondaryText' },
    accent: { bg: colors.accentSubtle, text: 'accentText' },
    info: { bg: colors.infoSubtle, text: 'infoText' },
    success: { bg: colors.successSubtle, text: 'successText' },
    danger: { bg: colors.dangerSubtle, text: 'dangerText' },
    warning: { bg: colors.warningSubtle, text: 'warningText' },
  } as const;

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: tones[tone].bg,
        borderRadius: radius.full,
        paddingHorizontal: spacing.xs,
        paddingVertical: 2,
      }}>
      <AppText variant="label" weight="medium" color={tones[tone].text} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}
