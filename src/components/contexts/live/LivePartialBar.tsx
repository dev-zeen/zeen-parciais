import { Feather } from '@expo/vector-icons';
import { NativeTabs } from 'expo-router/native-tabs';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LiveRefreshBar } from '@/components/contexts/utils/LiveRefreshBar';
import usePartialScore from '@/hooks/usePartialScore';
import useMarketStatus from '@/hooks/useMarketStatus';
import {
  LIVE_PARTIAL_FLOATING_HEIGHT,
  USES_NATIVE_BOTTOM_ACCESSORY,
  useRoundLive,
} from '@/hooks/useRoundLive';
import { useTokens } from '@/hooks/useTokens';
import { useGetScoredPlayers } from '@/queries/stats.query';
import { numberToString } from '@/utils/parseTo';
import { contentWidth, fontFor, radius } from '@/styles/tokens';
import { CAPTAIN_MULTIPLIER } from '@/utils/scoring';

/** Altura da NavigationBar do Material 3 e da barra de abas clássica do iOS (< 26). */
const ANDROID_NAV_BAR_HEIGHT = 80;
const IOS_LEGACY_TAB_BAR_HEIGHT = 49;
const FLOATING_GAP = 8;

/** Parcial do meu time, jogadores que já entraram em campo e o capitão. */
function useLivePartial() {
  const { isRoundLive, myClub, round } = useRoundLive();
  const { isMarketClose } = useMarketStatus();
  const { data: playerStats } = useGetScoredPlayers(isMarketClose);
  const { partialScore, playersHaveAlreadyPlayed, partialValorization, captainId } =
    usePartialScore({
      teamId: myClub?.time.time_id as number,
    });

  const captain = useMemo(() => {
    // Capitão efetivo: se alguém o substituiu, esse jogador herda a braçadeira.
    const id = captainId || myClub?.capitao_id;
    if (!id) return null;
    const player = [...(myClub?.atletas ?? []), ...(myClub?.reservas ?? [])].find(
      (item) => item.atleta_id === id
    );
    if (!player) return null;
    const points = playerStats?.atletas?.[id]?.pontuacao;
    return {
      name: player.apelido,
      points: points === undefined ? null : points * CAPTAIN_MULTIPLIER,
    };
  }, [captainId, myClub, playerStats]);

  return {
    isRoundLive,
    round,
    partialScore,
    valorization: partialValorization ?? 0,
    played: playersHaveAlreadyPlayed,
    total: myClub?.atletas?.length ?? 0,
    captain,
  };
}

export function LiveDot({ color }: { color: string }) {
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.25,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return <Animated.View style={[styles.dot, { backgroundColor: color, opacity }]} />;
}

type ContentProps = {
  compact?: boolean;
};

/** Conteúdo do destaque: rodada e quantos já jogaram, capitão, parcial e valorização. */
function LivePartialContent({ compact }: ContentProps) {
  const { colors } = useTokens();
  const router = useRouter();
  const { round, partialScore, valorization, played, total, captain } = useLivePartial();

  const score = numberToString(partialScore);
  const valorizationText = `Z$ ${numberToString(Math.abs(valorization))}`;
  const valorizationIcon =
    valorization > 0 ? 'arrow-up' : valorization < 0 ? 'arrow-down' : undefined;
  const valorizationColor =
    valorization > 0
      ? colors.successText
      : valorization < 0
        ? colors.dangerText
        : colors.textSecondary;
  const label = [
    `Parcial ao vivo${round ? ` da rodada ${round}` : ''}: ${score} pontos`,
    `${valorization < 0 ? 'desvalorização' : 'valorização'} ${valorizationText}`,
    `${played} de ${total} jogadores já jogaram`,
    captain
      ? `capitão ${captain.name}, ${captain.points === null ? 'ainda não jogou' : `${numberToString(captain.points)} pontos`}`
      : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => router.navigate('/(tabs)/team')}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint="Abre o seu time com as parciais"
        // Folga para a barra de progresso na base
        style={[styles.content, !compact && styles.contentWithProgress]}>
        {compact ? <LiveDot color={colors.danger} /> : null}

        {compact ? (
          <Text style={[styles.compactText, { color: colors.textPrimary }]} numberOfLines={1}>
            <Text style={styles.bold}>{score}</Text> pts · {played}/{total}
          </Text>
        ) : (
          <>
            <View style={styles.titleBlock}>
              <View style={styles.titleRow}>
                <LiveDot color={colors.danger} />
                <Text style={[styles.live, { color: colors.dangerText }]} numberOfLines={1}>
                  AO VIVO
                </Text>
                {round ? (
                  <Text style={[styles.round, { color: colors.textPrimary }]} numberOfLines={1}>
                    Rodada {round}
                  </Text>
                ) : null}
              </View>
              <Text style={[styles.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                {played} de {total} já jogaram
              </Text>
            </View>

            {captain ? (
              <View style={styles.captain}>
                <View style={styles.captainRow}>
                  <View style={[styles.captainBadge, { backgroundColor: colors.primary }]}>
                    <Text style={[styles.captainLetter, { color: colors.primaryForeground }]}>
                      C
                    </Text>
                  </View>
                  <Text
                    style={[styles.caption, styles.captainName, { color: colors.textSecondary }]}
                    numberOfLines={1}>
                    {captain.name}
                  </Text>
                </View>
                <Text style={[styles.captainPoints, { color: colors.textPrimary }]}>
                  {captain.points === null ? '–' : numberToString(captain.points)}
                </Text>
              </View>
            ) : null}

            <View style={styles.scoreBlock}>
              <Text style={[styles.score, { color: colors.textPrimary }]} numberOfLines={1}>
                {score}
                <Text style={[styles.unit, { color: colors.textSecondary }]}> pts</Text>
              </Text>
              <View style={styles.valorizationRow}>
                {valorizationIcon ? (
                  <Feather name={valorizationIcon} size={11} color={valorizationColor} />
                ) : null}
                <Text style={[styles.valorization, { color: valorizationColor }]} numberOfLines={1}>
                  {valorizationText}
                </Text>
              </View>
            </View>
          </>
        )}
      </Pressable>

      {/* Tempo até a próxima atualização das parciais (mesma barra do Início) */}
      {compact ? null : (
        <View pointerEvents="none" style={styles.progress}>
          <LiveRefreshBar />
        </View>
      )}
    </View>
  );
}

/** iOS 26+: dentro do NativeTabs.BottomAccessory, que pode estar em linha (barra minimizada). */
function LivePartialAccessoryContent() {
  const placement = NativeTabs.BottomAccessory.usePlacement();
  return <LivePartialContent compact={placement === 'inline'} />;
}

/**
 * Acessório da barra de abas no iOS 26+, visível em todas as abas durante a rodada.
 * Precisa ser filho direto do NativeTabs; renderize-o só com `useRoundLive().isRoundLive`.
 */
export function renderLivePartialAccessory(isRoundLive: boolean) {
  if (!USES_NATIVE_BOTTOM_ACCESSORY || !isRoundLive) return null;
  return (
    <NativeTabs.BottomAccessory>
      <LivePartialAccessoryContent />
    </NativeTabs.BottomAccessory>
  );
}

/**
 * Android e iOS anterior ao 26: cartão flutuante logo acima da barra de abas, em todas
 * as abas durante a rodada. O espaço que ele cobre entra em useTabBarSpacing.
 */
export function LivePartialFloating() {
  const { colors } = useTokens();
  const { bottom } = useSafeAreaInsets();
  const { isRoundLive } = useRoundLive();

  if (USES_NATIVE_BOTTOM_ACCESSORY || !isRoundLive) return null;

  const tabBarHeight =
    Platform.OS === 'android'
      ? ANDROID_NAV_BAR_HEIGHT
      : // No iPad com iOS 18 ou mais novo a barra de abas fica no topo
        Platform.OS === 'ios' && Platform.isPad
        ? 0
        : IOS_LEGACY_TAB_BAR_HEIGHT;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.floatingWrap, { bottom: bottom + tabBarHeight + FLOATING_GAP }]}>
      <View
        style={[
          contentWidth.form,
          styles.floating,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <LivePartialContent />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progress: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 2,
    opacity: 0.8,
  },
  contentWithProgress: {
    paddingBottom: 6,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  titleBlock: {
    flexShrink: 0,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  round: {
    fontFamily: fontFor('500'),
    fontSize: 12,
    lineHeight: 16,
  },
  live: {
    fontFamily: fontFor('500'),
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.6,
  },
  caption: {
    fontFamily: fontFor('400'),
    fontSize: 11,
    lineHeight: 14,
  },
  captain: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  captainRow: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  captainBadge: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captainLetter: {
    fontFamily: fontFor('700'),
    fontSize: 9,
    lineHeight: 12,
  },
  captainName: {
    flexShrink: 1,
  },
  captainPoints: {
    fontFamily: fontFor('500'),
    fontSize: 12,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
  scoreBlock: {
    flexShrink: 0,
    marginLeft: 'auto',
    alignItems: 'flex-end',
  },
  valorizationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  valorization: {
    fontFamily: fontFor('500'),
    fontSize: 11,
    lineHeight: 14,
    fontVariant: ['tabular-nums'],
  },
  score: {
    fontFamily: fontFor('700'),
    fontSize: 20,
    lineHeight: 24,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    fontSize: 12,
  },
  compactText: {
    fontFamily: fontFor('400'),
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  bold: {
    fontFamily: fontFor('700'),
  },
  floatingWrap: {
    position: 'absolute',
    left: 12,
    right: 12,
  },
  floating: {
    height: LIVE_PARTIAL_FLOATING_HEIGHT,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
});
