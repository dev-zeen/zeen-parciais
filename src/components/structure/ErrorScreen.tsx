import { TouchableOpacity } from 'react-native';

import { Text, View } from '@/components/Themed';
import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { useTokens } from '@/hooks/useTokens';

type ErrorScreenProps = {
  message?: string;
  onRetry?: () => void;
};

export function ErrorScreen({
  message = 'Algo deu errado. Tente novamente.',
  onRetry,
}: ErrorScreenProps) {
  const { colors, radius } = useTokens();

  return (
    <SafeAreaViewContainer edges={['top']}>
      <View
        className="flex-1 items-center justify-center px-8"
        style={{
          backgroundColor: colors.background,
          gap: 16,
        }}>
        <Text className="text-base text-center" style={{ color: colors.textSecondary }}>
          {message}
        </Text>
        {onRetry && (
          <TouchableOpacity
            onPress={onRetry}
            style={{
              backgroundColor: colors.primary,
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: radius.full,
            }}>
            <Text className="text-sm font-medium" style={{ color: colors.primaryForeground }}>
              Tentar novamente
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaViewContainer>
  );
}
