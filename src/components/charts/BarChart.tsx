import { useState } from 'react';
import { LayoutChangeEvent, TouchableOpacity } from 'react-native';

import { View } from '@/components/Themed';
import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

type BarChartProps = {
  data: number[];
  labels?: string[];
  height?: number;
  width?: number;
};

/** Barras por rodada: verde para pontos positivos, coral para negativos e laranja na barra tocada. */
export function BarChart({ data, labels, height = 180 }: BarChartProps) {
  const { colors, radius } = useTokens();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width: layoutWidth } = event.nativeEvent.layout;
    if (layoutWidth > 0) {
      setContainerWidth(layoutWidth);
    }
  };

  const maxValue = Math.max(...data.map(Math.abs), 1);
  const minValue = Math.min(...data, 0);
  const range = maxValue - minValue;

  const chartLabels = labels || data.map((_, i) => `R${i + 1}`);
  const barWidth = containerWidth > 0 ? (containerWidth - 32) / data.length - 4 : 30;

  const handleBarPress = (index: number) => {
    setSelectedIndex(index);
    setTimeout(() => setSelectedIndex(null), 2000);
  };

  return (
    <View
      onLayout={handleLayout}
      style={{ width: '100%', paddingHorizontal: 16, backgroundColor: 'transparent' }}>
      {/* Selected Value Tooltip */}
      {selectedIndex !== null && (
        <View
          className="absolute z-10 px-3 py-2"
          style={{
            backgroundColor: colors.surfaceElevated,
            borderRadius: radius.sm,
            top: -40,
            left: selectedIndex * (barWidth + 4) + barWidth / 2 - 40,
            borderWidth: 1,
            borderColor: colors.border,
            shadowColor: colors.shadow,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.12,
            shadowRadius: 6,
            elevation: 4,
          }}>
          <AppText variant="caption" color="textSecondary" align="center">
            {chartLabels[selectedIndex]}
          </AppText>
          <AppText
            variant="body"
            weight="bold"
            align="center"
            style={{ fontVariant: ['tabular-nums'] }}>
            {data[selectedIndex].toFixed(1)} pts
          </AppText>
        </View>
      )}

      {/* Chart Container */}
      <View
        style={{
          height,
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: 4,
          paddingTop: 50,
          backgroundColor: 'transparent',
        }}>
        {data.map((value, index) => {
          const isPositive = value >= 0;
          const barHeight = Math.abs((value / range) * (height - 80));
          const isSelected = selectedIndex === index;

          return (
            <TouchableOpacity
              key={index}
              activeOpacity={0.7}
              onPress={() => handleBarPress(index)}
              style={{
                width: barWidth,
                alignItems: 'center',
                justifyContent: 'flex-end',
                height: '100%',
              }}>
              {/* Bar */}
              <View
                style={{
                  width: '100%',
                  height: Math.max(barHeight, 4),
                  backgroundColor: isSelected
                    ? colors.chartPrimary
                    : isPositive
                      ? colors.chartPositive
                      : colors.chartNegative,
                  borderRadius: 4,
                  opacity: selectedIndex === null || isSelected ? 1 : 0.55,
                  transform: [{ scale: isSelected ? 1.05 : 1 }],
                }}
              />

              {/* Label */}
              <AppText
                variant="caption"
                color="textSecondary"
                style={{ marginTop: 4, fontSize: 10 }}>
                {chartLabels[index]}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Zero Line */}
      {minValue < 0 && (
        <View
          style={{
            position: 'absolute',
            bottom: 20 + (Math.abs(minValue) / range) * (height - 80),
            left: 16,
            right: 16,
            height: 1,
            backgroundColor: colors.chartGrid,
          }}
        />
      )}
    </View>
  );
}
