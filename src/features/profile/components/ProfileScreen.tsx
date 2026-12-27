import { useRef, type ComponentRef } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { appAlert } from '@/components/ui/AppAlert';
import { AppText } from '@/components/ui/AppText';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { Columns } from '@/components/structure/Columns';
import { contentWidth } from '@/styles/tokens';
import { useTokens } from '@/hooks/useTokens';
import {
  EmailVerificationCard,
  type AuthUser,
  type EmailVerificationHandle,
} from '@/features/auth';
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

  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const emailCard = useRef<EmailVerificationHandle>(null);

  const confirmEmail = () => {
    scroll.current?.scrollTo({ y: 0, animated: true });
    emailCard.current?.start();
  };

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
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        style={{ backgroundColor: colors.background }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl onRefresh={onRefresh} refreshing={refreshing} />}
        contentContainerStyle={{
          ...contentWidth.wide,
          paddingHorizontal: spacing.md,
          paddingTop: spacing.xs,
          paddingBottom: tabBarSpacing.contentBottom,
          gap: spacing.lg,
        }}>
        <AppText variant="display" weight="bold" accessibilityRole="header">
          Perfil
        </AppText>

        <Columns
          gap={spacing.lg}
          aside={
            user ? (
              <SettingsList
                email={user.email}
                emailVerified={user.emailVerified}
                leagues={leagues}
                onSignOut={confirmSignOut}
                onConfirmEmail={confirmEmail}
              />
            ) : null
          }>
          {user ? (
            <AccountCard fullName={user.fullName} handle={user.handle} teamName={teamName} />
          ) : null}
          <EmailVerificationCard ref={emailCard} />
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
        </Columns>
      </ScrollView>
    </SafeAreaViewContainer>
  );
}
