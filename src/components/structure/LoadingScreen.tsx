import { ActivityIndicator } from 'react-native';

import { Text, View } from '@/components/Themed';
import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { useTokens } from '@/hooks/useTokens';

type LoadingScreenProps = {
  title?: string;
};

export function LoadingScreen({ title }: LoadingScreenProps) {
  const { colors } = useTokens();

  return (
    <SafeAreaViewContainer edges={['top']}>
      <View
        className="flex-1 items-center justify-center"
        style={{
          backgroundColor: colors.background,
          gap: 8,
        }}>
        <ActivityIndicator size="large" color={colors.primary} />
        {title && (
          <Text className="text-sm" style={{ color: colors.textSecondary }}>
            {title}
          </Text>
        )}
      </View>
    </SafeAreaViewContainer>
  );
}
