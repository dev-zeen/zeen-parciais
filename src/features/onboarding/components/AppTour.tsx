import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { PrimaryAction } from '@/components/ui/PrimaryAction';
import { Pressable } from '@/components/ui/Pressable';
import { useTokens } from '@/hooks/useTokens';
import { useAuth } from '@/features/auth';
import useRoundTabStore from '@/store/useRoundTabStore';

import { TOUR_STEPS } from '../steps';
import { useTourStore } from '../store/tourStore';

type AppTourProps = { ready: boolean };

/**
 * Tutorial guiado do primeiro acesso: percorre as abas do app com um cartão
 * explicando cada tela. Abre sozinho uma vez por conta e pode ser revisto no Perfil.
 */
export function AppTour({ ready }: AppTourProps) {
  const { colors, spacing, radius, minTouch } = useTokens();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const hydrated = useTourStore((state) => state.hydrated);
  const seen = useTourStore((state) => (user ? state.seenBy.includes(user.id) : true));
  const running = useTourStore((state) => state.running);
  const step = useTourStore((state) => state.step);
  const { start, goTo, finish } = useTourStore.getState();

  useEffect(() => {
    if (ready && hydrated && user && !seen && !running) start();
  }, [ready, hydrated, user, seen, running, start]);

  const current = TOUR_STEPS[step];

  useEffect(() => {
    if (!running || !current) return;
    if (current.roundTab) useRoundTabStore.getState().setTab(current.roundTab);
    router.navigate(current.route);
  }, [running, current]);

  if (!running || !current || !user) return null;

  const isLast = step === TOUR_STEPS.length - 1;
  const close = () => {
    finish(user.id);
    useRoundTabStore.getState().setTab('jogadores');
    router.navigate('/(tabs)');
  };
  const next = () => (isLast ? close() : goTo(step + 1));
  const back = () => (step > 0 ? goTo(step - 1) : close());

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={back}>
      <View style={[styles.overlay, { backgroundColor: colors.scrim }]}>
        <View
          accessibilityViewIsModal
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.lg,
              gap: spacing.md,
              marginHorizontal: spacing.md,
              marginBottom: insets.bottom + spacing.md,
            },
          ]}>
          <View style={[styles.row, { gap: spacing.sm }]}>
            <View
              style={[
                styles.icon,
                { backgroundColor: colors.primarySubtle, borderRadius: radius.full },
              ]}>
              <Feather name={current.icon} size={18} color={colors.primaryText} />
            </View>
            <AppText variant="label" weight="medium" color="primaryText" style={styles.flex}>
              {current.area}
            </AppText>
            <AppText variant="label" color="textSecondary">
              {step + 1} de {TOUR_STEPS.length}
            </AppText>
          </View>

          <View style={{ gap: spacing.xs }}>
            <AppText variant="title" weight="medium" accessibilityRole="header">
              {current.title}
            </AppText>
            <AppText variant="body" color="textSecondary">
              {current.body}
            </AppText>
          </View>

          <View
            style={[styles.dots, { gap: spacing.xxs }]}
            importantForAccessibility="no-hide-descendants">
            {TOUR_STEPS.map((item, index) => (
              <View
                key={`${item.area}-${index}`}
                style={[
                  styles.dot,
                  {
                    width: index === step ? 18 : 6,
                    backgroundColor: index === step ? colors.primary : colors.border,
                  },
                ]}
              />
            ))}
          </View>

          <View style={[styles.row, { gap: spacing.sm }]}>
            <Pressable
              onPress={step > 0 ? back : close}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.secondary,
                { minHeight: minTouch, paddingHorizontal: spacing.sm, opacity: pressed ? 0.6 : 1 },
              ]}>
              <AppText variant="body" weight="medium" color="textSecondary">
                {step > 0 ? 'Voltar' : 'Pular'}
              </AppText>
            </Pressable>
            <View style={styles.flex}>
              <PrimaryAction
                title={isLast ? 'Começar a jogar' : 'Próximo'}
                icon={isLast ? 'check' : 'arrow-right'}
                onPress={next}
              />
            </View>
          </View>

          {step > 0 && !isLast ? (
            <Pressable
              onPress={close}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.skip,
                { minHeight: minTouch, opacity: pressed ? 0.6 : 1 },
              ]}>
              <AppText variant="label" color="textSecondary">
                Pular tutorial
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  card: { borderWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  dots: { flexDirection: 'row', alignItems: 'center' },
  dot: { height: 6, borderRadius: 3 },
  secondary: { alignItems: 'center', justifyContent: 'center' },
  skip: { alignItems: 'center', justifyContent: 'center', marginTop: -8 },
});
