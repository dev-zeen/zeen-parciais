import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { TouchableOpacity } from 'react-native';

import { Text, View } from '@/components/Themed';
import { AnimatedCard } from '@/components/structure/AnimatedCard';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useMyInvitations } from '@/features/leagues';
import { useTokens } from '@/hooks/useTokens';

export function InvitesAlert() {
  const { colors: tk } = useTokens();
  const { allowRequest } = useMarketStatus();

  const { data: invites } = useMyInvitations(!!allowRequest);

  const invitesCount = useMemo(() => invites?.length ?? 0, [invites?.length]);

  if (invitesCount === 0) {
    return null;
  }

  return (
    <AnimatedCard delay={200} variant="flat">
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => router.push('/leagues/invites')}
        style={{ backgroundColor: 'transparent' }}>
        <View
          className="flex-row items-center justify-between"
          style={{ backgroundColor: 'transparent' }}>
          {/* Left side - Icon and text */}
          <View
            className="flex-row items-center flex-1"
            style={{ gap: 12, backgroundColor: 'transparent' }}>
            <View
              className="rounded-full items-center justify-center"
              style={{
                width: 40,
                height: 40,
                backgroundColor: tk.primarySubtle,
              }}>
              <Feather name="mail" size={20} color={tk.primaryText} />
            </View>

            <View style={{ flex: 1, backgroundColor: 'transparent' }}>
              <Text className="font-medium text-base" numberOfLines={1}>
                {invitesCount === 1 ? 'Novo convite' : 'Novos convites'}
              </Text>
              <Text className="text-xs" style={{ color: tk.textSecondary }} numberOfLines={1}>
                {invitesCount} {invitesCount === 1 ? 'convite pendente' : 'convites pendentes'}
              </Text>
            </View>
          </View>

          {/* Right side - Badge and arrow */}
          <View
            className="flex-row items-center"
            style={{ gap: 8, backgroundColor: 'transparent', flexShrink: 0 }}>
            <View
              className="px-3 py-1 rounded-full"
              style={{ backgroundColor: tk.primary, minWidth: 32 }}>
              <Text
                className="text-sm font-medium text-center"
                style={{ color: tk.primaryForeground }}>
                {invitesCount}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={tk.textSecondary} />
          </View>
        </View>
      </TouchableOpacity>
    </AnimatedCard>
  );
}
