import { EmailVerificationCard } from '@/features/auth';
import { RefreshControl, ScrollView, View } from 'react-native';

import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { appAlert } from '@/components/ui/AppAlert';
import { AppText } from '@/components/ui/AppText';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useTokens } from '@/hooks/useTokens';
import type { AuthUser } from '@/features/auth';
import { ScoreHistoryCard, useTeamOverview } from '@/features/home';

import { useProfileOverview } from '../hooks/useProfileOverview';
import { AccountCard } from './AccountCard';
import { SeasonCard } from './SeasonCard';
import { SettingsList } from './SettingsList';

type ProfileScreenProps = {
  user: AuthUser | null;
  teamName?: string;
  refreshing: boolean;
  onRefresh: () => void;
  onSignOut: () => void;
};

export function ProfileScreen({
  user,
  teamName,
  refreshing,
  onRefresh,
  onSignOut,
}: ProfileScreenProps) {
  const { colors, spacing } = useTokens();
  const tabBarSpacing = useTabBarSpacing();
  const { stats, ranking, leagues } = useProfileOverview();
  const { chart, playedRounds } = useTeamOverview();

  const confirmSignOut = () =>
    appAlert(
      'Sair da conta?',
      'Para ver seu time, as parciais e suas ligas de novo, será preciso entrar na sua conta Fantasy BR.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', style: 'destructive', onPress: onSignOut },
      ]
    );

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScrollView
        style={{ backgroundColor: colors.background }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl onRefresh={onRefresh} refreshing={refreshing} />}
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingTop: spacing.xs,
          paddingBottom: tabBarSpacing.contentBottom,
          gap: spacing.lg,
        }}>
        <AppText variant="display" weight="bold" accessibilityRole="header">
          Perfil
        </AppText>

        {user ? (
          <AccountCard fullName={user.fullName} handle={user.handle} teamName={teamName} />
        ) : null}

        <EmailVerificationCard />

        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Temporada" subtitle="Seus números nas rodadas já disputadas" />
          <SeasonCard stats={stats} ranking={ranking} />
          {playedRounds > 0 ? (
            <ScoreHistoryCard
              points={chart.points}
              labels={chart.labels}
              playedRounds={playedRounds}
            />
          ) : null}
        </View>

        {user ? (
          <SettingsList
            email={user.email}
            emailVerified={user.emailVerified}
            leagues={leagues}
            onSignOut={confirmSignOut}
          />
        ) : null}
      </ScrollView>
    </SafeAreaViewContainer>
  );
}
