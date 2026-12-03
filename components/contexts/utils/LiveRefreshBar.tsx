import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { useTokens } from '@/hooks/useTokens';
import { SCORED_PLAYERS_REFETCH_MS, useGetScoredPlayers } from '@/queries/stats.query';

/**
 * Barra que enche até a próxima atualização das parciais. Usa o horário da última
 * resposta (sucesso ou erro) da própria query, então volta a zero a cada busca.
 * Enquanto montada, mantém as parciais sendo buscadas a cada 30 s (mesmo com o
 * mercado aberto, em que os outros observers não fazem polling).
 */
export function LiveRefreshBar() {
  const { colors } = useTokens();
  const { dataUpdatedAt, errorUpdatedAt } = useGetScoredPlayers(true);
  const [progress] = useState(() => new Animated.Value(0));

  const updatedAt = Math.max(dataUpdatedAt, errorUpdatedAt);

  useEffect(() => {
    const elapsed = updatedAt ? Date.now() - updatedAt : 0;
    const start = Math.min(elapsed / SCORED_PLAYERS_REFETCH_MS, 1);
    progress.setValue(start);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: Math.max(SCORED_PLAYERS_REFETCH_MS - elapsed, 0),
      easing: Easing.linear,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, updatedAt]);

  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Tempo até a próxima atualização das parciais"
      style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
      <Animated.View style={[styles.fill, { width, backgroundColor: colors.negativeFill }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
});
