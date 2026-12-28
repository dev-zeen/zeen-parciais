import { ReactNode } from 'react';
import { View } from 'react-native';

import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  icon?: AppIconName;
  right?: ReactNode;
};

export function SectionHeader({ title, subtitle, icon, right }: SectionHeaderProps) {
  const { colors, spacing } = useTokens();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.xs,
      }}>
      {icon ? <AppIcon name={icon} size={24} color={colors.primaryText} filled /> : null}
      <View style={{ flex: 1 }}>
        <AppText variant="title" weight="medium" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="label" color="textSecondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}
