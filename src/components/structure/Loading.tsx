import { ActivityIndicator } from 'react-native';

import { Text, View } from '@/components/Themed';
import { useTokens } from '@/hooks/useTokens';

type LoadingProps = {
  title?: string;
};

export function Loading({ title }: LoadingProps) {
  const { colors } = useTokens();

  return (
    <View
      className="flex-1 items-center justify-center"
      style={{
        backgroundColor: colors.background,
        gap: 8,
      }}>
      <ActivityIndicator color={colors.primary} />
      {title && (
        <Text className="text-sm" style={{ color: colors.textSecondary }}>
          {title}
        </Text>
      )}
    </View>
  );
}
