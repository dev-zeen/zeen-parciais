import { Feather } from '@expo/vector-icons';
import { EmailVerificationCard } from '@/src/features/auth';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { appAlert } from '@/components/ui/AppAlert';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useTokens } from '@/hooks/useTokens';
import type { AuthUser } from '@/src/features/auth';
import { ScoreHistoryCard, useTeamOverview } from '@/src/features/home';

import { useProfileOverview } from '../hooks/useProfileOverview';
import { AccountCard } from './AccountCard';
import { RankingCard } from './RankingCard';
import { SettingsList } from './SettingsList';
import { StatGrid } from './StatGrid';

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
  const { colors, radius, spacing, minTouch } = useTokens();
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
        style={{ backgroundColor: colors.bg }}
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
          <AccountCard
            fullName={user.fullName}
            handle={user.handle}
            email={user.email}
            emailVerified={user.emailVerified}
            teamName={teamName}
          />
        ) : null}

        <EmailVerificationCard />

        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Temporada" subtitle="Seus números nas rodadas já disputadas" />
          <StatGrid stats={stats} />
          {ranking ? (
            <RankingCard position={ranking.position} variation={ranking.variation} />
          ) : null}
        </View>

        {playedRounds > 0 ? (
          <ScoreHistoryCard
            points={chart.points}
            labels={chart.labels}
            playedRounds={playedRounds}
          />
        ) : null}

        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Preferências" />
          <SettingsList leagues={leagues} />
        </View>

        <Pressable
          onPress={confirmSignOut}
          accessibilityRole="button"
          accessibilityLabel="Sair da conta"
          style={({ pressed }) => [
            styles.signOut,
            {
              minHeight: minTouch + spacing.xs,
              borderRadius: radius.lg,
              borderColor: colors.outline,
              backgroundColor: colors.surface,
              gap: spacing.xs,
              opacity: pressed ? 0.7 : 1,
            },
          ]}>
          <Feather name="log-out" size={18} color={colors.negative} />
          <AppText variant="body" weight="bold" color="negative">
            Sair da conta
          </AppText>
        </Pressable>
      </ScrollView>
    </SafeAreaViewContainer>
  );
}

const styles = StyleSheet.create({
  signOut: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
