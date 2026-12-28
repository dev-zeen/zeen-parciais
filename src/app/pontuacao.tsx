import { Image, ScrollView, StyleSheet, View } from 'react-native';

import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { BouncingBall } from '@/components/contexts/scoring/BouncingBall';
import { CaptainDemo } from '@/components/contexts/scoring/CaptainDemo';
import { ScoringReplay } from '@/components/contexts/scoring/ScoringReplay';
import { ScoutTable } from '@/components/contexts/scoring/ScoutTable';
import { AnimatedCard } from '@/components/structure/AnimatedCard';
import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { ScreenHeader } from '@/components/structure/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Columns } from '@/components/structure/Columns';
import { useTokens } from '@/hooks/useTokens';
import { contentWidth, field } from '@/styles/tokens';

const TEAM_RULES: { icon: AppIconName; title: string; text: string }[] = [
  {
    icon: 'scoreboard',
    title: 'Parcial do time',
    text: 'É a soma dos pontos dos titulares que entraram em campo, com o capitão valendo ×2. Se o capitão não entrar em campo, o vice herda a braçadeira.',
  },
  {
    icon: 'user-x',
    title: 'Não entrou em campo',
    text: 'Jogador que não entra em campo não pontua. O reserva da mesma posição entra no lugar dele.',
  },
  {
    icon: 'luxury-bench',
    title: 'Reserva de luxo',
    text: 'Escolha um dos reservas. Se todos os titulares da posição jogarem, ele entra no lugar do que pontuou menos, desde que tenha pontuado mais. O dono da braçadeira nunca sai.',
  },
  {
    icon: 'file-text',
    title: 'Vale a súmula',
    text: 'Os pontos seguem a súmula da partida e podem ser corrigidos depois do jogo.',
  },
];

export default function ScoringScreen() {
  const { colors, spacing, radius } = useTokens();

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScreenHeader title="Como funciona a pontuação" />

      <ScrollView
        contentContainerStyle={{
          ...contentWidth.wide,
          padding: spacing.xs,
          gap: spacing.xs,
          paddingBottom: 32,
        }}>
        <Columns
          gap={spacing.xs}
          aside={
            <>
              <AppText
                variant="label"
                weight="medium"
                color="textSecondary"
                style={{ marginTop: spacing.xs, marginLeft: spacing.xxs }}>
                QUANTO VALE CADA LANCE
              </AppText>
              <ScoutTable />
              <AppText
                variant="label"
                weight="medium"
                color="textSecondary"
                style={{ marginTop: spacing.xs, marginLeft: spacing.xxs }}>
                COMO O TIME SOMA
              </AppText>
              {TEAM_RULES.map((rule, index) => (
                <AnimatedCard key={rule.title} delay={200 + index * 100} variant="flat">
                  <View style={[styles.rule, { gap: spacing.sm }]}>
                    <View
                      style={[
                        styles.ruleIcon,
                        { borderRadius: radius.sm, backgroundColor: colors.primarySubtle },
                      ]}>
                      <AppIcon name={rule.icon} size={20} color={colors.primaryText} filled />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <AppText variant="body" weight="medium">
                        {rule.title}
                      </AppText>
                      <AppText variant="label" color="textSecondary">
                        {rule.text}
                      </AppText>
                    </View>
                  </View>
                </AnimatedCard>
              ))}
              <AppText
                variant="caption"
                color="textSecondary"
                align="center"
                style={{ marginTop: spacing.xs }}>
                Valores da temporada 2026.
              </AppText>
            </>
          }>
          {/* Abertura: gramado com a bola quicando */}
          <View style={[styles.hero, { borderRadius: radius.lg }]}>
            <Image
              source={require('@/assets/images/field.png')}
              resizeMode="cover"
              style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
              accessible={false}
            />
            <View
              style={[
                styles.heroOverlay,
                { padding: spacing.md, backgroundColor: colors.overlay },
              ]}>
              <BouncingBall />
              <AppText variant="heading" weight="bold" color={field.chipBg} align="center">
                Cada lance vale pontos
              </AppText>
              <AppText variant="body" color={field.chipBg} align="center">
                Gols, assistências, desarmes e defesas somam. Cartões, faltas e gols contra tiram.
              </AppText>
            </View>
          </View>
          <ScoringReplay />
          <CaptainDemo />
        </Columns>
      </ScrollView>
    </SafeAreaViewContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    overflow: 'hidden',
  },
  heroOverlay: {
    alignItems: 'center',
    gap: 8,
  },
  rule: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  ruleIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
