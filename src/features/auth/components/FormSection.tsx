import { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

type FormSectionProps = { title: string; description?: string; children: ReactNode };

export function FormSection({ title, description, children }: FormSectionProps) {
  const { colors, radius, spacing } = useTokens();

  return (
    <View
      style={{
        gap: spacing.md,
        padding: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
      }}>
      <View style={{ gap: spacing.xxs }}>
        <AppText variant="title" weight="medium" accessibilityRole="header">
          {title}
        </AppText>
        {description ? (
          <AppText variant="label" color="textSecondary">
            {description}
          </AppText>
        ) : null}
      </View>
      {children}
    </View>
  );
}
