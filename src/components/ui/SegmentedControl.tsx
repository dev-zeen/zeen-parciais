import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { useTokens } from '@/hooks/useTokens';
import { withAlpha } from '@/styles/tokens';
import { haptics } from '@/utils/haptics';

export type SegmentOption<T extends string> = {
  value: T;
  label: string;
  accessibilityLabel?: string;
};

type SegmentedControlProps<T extends string> = {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

const TRACK_PADDING = 3;
const SLIDE_DURATION_MS = 200;

/**
 * Alternância entre abas no padrão dos sistemas: trilho neutro translúcido, visível sobre o
 * fundo da tela e sobre card, e o segmento ativo mais claro que o trilho nos dois temas,
 * deslizando até a aba escolhida. A cor da marca fica só no texto ativo.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const { colors, radius, minTouch, isDark } = useTokens();
  const [trackWidth, setTrackWidth] = useState(0);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const [position] = useState(() => new Animated.Value(Math.max(selectedIndex, 0)));

  useEffect(() => {
    if (selectedIndex < 0) return;
    const animation = Animated.timing(position, {
      toValue: selectedIndex,
      duration: SLIDE_DURATION_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [position, selectedIndex]);

  const segmentWidth = Math.max(trackWidth - TRACK_PADDING * 2, 0) / Math.max(options.length, 1);

  const handlePress = (next: T) => {
    if (next === value) return;
    haptics.selection();
    onChange(next);
  };

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
      style={[
        styles.track,
        { backgroundColor: withAlpha(colors.borderStrong, 0.16), borderRadius: radius.md },
      ]}>
      {segmentWidth > 0 && selectedIndex >= 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              width: segmentWidth,
              borderRadius: radius.md - TRACK_PADDING,
              backgroundColor: isDark ? withAlpha(colors.borderStrong, 0.4) : colors.surface,
              transform: [{ translateX: Animated.multiply(position, segmentWidth) }],
            },
            // Sombra sob superfície translúcida aparece por dentro dela no Android
            !isDark && styles.thumbShadow,
          ]}
        />
      ) : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => handlePress(option.value)}
            accessibilityRole="tab"
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            accessibilityState={{ selected }}
            hitSlop={{ top: 5, bottom: 5 }}
            style={({ pressed }) => [
              styles.segment,
              { minHeight: minTouch - 10, opacity: pressed && !selected ? 0.6 : 1 },
            ]}>
            <AppText
              variant="label"
              weight="medium"
              color={selected ? 'primaryText' : 'textSecondary'}
              numberOfLines={1}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: TRACK_PADDING },
  // Acima do segmento ativo: no Android a elevação dele cobriria o texto
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    zIndex: 1,
    elevation: 2,
  },
  thumb: {
    position: 'absolute',
    top: TRACK_PADDING,
    bottom: TRACK_PADDING,
    left: TRACK_PADDING,
  },
  thumbShadow: {
    shadowColor: '#0A0E16',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
});
