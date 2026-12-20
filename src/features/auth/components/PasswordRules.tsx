import { Feather } from '@expo/vector-icons';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

import { passwordRules } from '../utils/password';

export function PasswordRules({ password }: { password: string }) {
  const { colors, spacing } = useTokens();

  return (
    <View style={{ gap: spacing.xxs }} accessibilityRole="summary">
      {passwordRules(password).map((rule) => (
        <View
          key={rule.label}
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <Feather
            name={rule.ok ? 'check-circle' : 'circle'}
            size={16}
            color={rule.ok ? colors.successText : colors.textSecondary}
          />
          <AppText
            variant="label"
            color={rule.ok ? 'successText' : 'textSecondary'}
            accessibilityLabel={`${rule.label}: ${rule.ok ? 'ok' : 'pendente'}`}>
            {rule.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}
