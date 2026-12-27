import { ScrollView, View } from 'react-native';

import { EmailVerificationCard } from '@/features/auth';
import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { ScreenHeader } from '@/components/structure/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { FormError } from '@/components/ui/FormError';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StateView } from '@/components/ui/StateView';
import { contentWidth } from '@/styles/tokens';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useTokens } from '@/hooks/useTokens';

import { useInvitationActions, useMyInvitations } from '../hooks/useLeagues';
import { leagueErrorMessage } from '../utils/leagueErrors';

export function InvitationsScreen() {
  const { spacing } = useTokens();
  const { contentBottom } = useTabBarSpacing();
  const invitations = useMyInvitations(true);
  const actions = useInvitationActions();
  const error = actions.accept.error ?? actions.decline.error;

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScreenHeader title="Convites" />
      <ScrollView
        contentContainerStyle={{
          ...contentWidth.reading,
          padding: spacing.sm,
          paddingBottom: contentBottom,
          gap: spacing.md,
        }}>
        <EmailVerificationCard reason="Confirme seu e-mail para aceitar convites." />
        <FormError message={error ? leagueErrorMessage(error) : null} />
        <SectionHeader title="Convites recebidos" />
        {(invitations.data ?? []).length === 0 ? (
          <StateView
            icon="mail"
            title="Nenhum convite pendente"
            message="Quando alguém convidar você para uma liga, o convite aparece aqui."
          />
        ) : (
          (invitations.data ?? []).map((invitation) => (
            <Card key={invitation.id} style={{ gap: spacing.xs }}>
              <AppText variant="title" weight="medium">
                {invitation.leagueName}
              </AppText>
              <AppText color="textSecondary">Convite de @{invitation.inviter.handle}</AppText>
              <View style={{ flexDirection: 'row', gap: spacing.xs }}>
                <View style={{ flex: 1 }}>
                  <PrimaryAction
                    title="Entrar"
                    icon="check"
                    busy={actions.accept.isPending}
                    onPress={() => actions.accept.mutate(invitation.id)}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <PrimaryAction
                    title="Recusar"
                    tone="neutral"
                    busy={actions.decline.isPending}
                    onPress={() => actions.decline.mutate(invitation.id)}
                  />
                </View>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaViewContainer>
  );
}
