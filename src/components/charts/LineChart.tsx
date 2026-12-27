import { useState } from 'react';
import { LayoutChangeEvent, Text } from 'react-native';
import { LineChart as RNLineChart } from 'react-native-chart-kit';

import { View } from '@/components/Themed';
import { useTokens } from '@/hooks/useTokens';
import { fontFamilies, withAlpha } from '@/styles/tokens';

type LineChartProps = {
  data: number[];
  labels?: string[];
  height?: number;
  showGrid?: boolean;
  width?: number;
};

/** Linha da pontuação: laranja da marca (série principal), área suave e eixos neutros. */
export function LineChart({ data, labels, height = 100, showGrid = false, width }: LineChartProps) {
  const { colors } = useTokens();
  // Mesma cor do card onde o gráfico fica, para o miolo das bolinhas e os rótulos
  const surfaceColor = colors.surface;
  const [containerWidth, setContainerWidth] = useState(width ?? 0);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width: layoutWidth } = event.nativeEvent.layout;
    if (layoutWidth > 0 && !width) {
      setContainerWidth(layoutWidth);
    }
  };

  const chartConfig = {
    backgroundColor: colors.surface,
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    // Fundo transparente: o gráfico herda o fundo do card/tela
    backgroundGradientFromOpacity: 0,
    backgroundGradientToOpacity: 0,
    // Área sob a linha em laranja translúcido, sumindo até a base
    fillShadowGradientFrom: colors.chartPrimary,
    fillShadowGradientFromOpacity: 0.18,
    fillShadowGradientTo: colors.chartPrimary,
    fillShadowGradientToOpacity: 0,
    decimalPlaces: 1,
    color: () => colors.chartPrimary,
    labelColor: () => colors.textSecondary,
    style: {
      borderRadius: 0,
    },
    propsForLabels: {
      fontSize: 10,
      fontFamily: fontFamilies.regular,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: colors.chartPrimary,
      fill: surfaceColor,
    },
    propsForBackgroundLines: {
      strokeDasharray: '', // solid background lines
      stroke: colors.chartGrid,
      strokeWidth: showGrid ? 1 : 0,
    },
  };

  const chartData = {
    labels: labels || data.map((_, i) => `${i + 1}`),
    datasets: [
      {
        data,
        color: (opacity = 1) => withAlpha(colors.chartPrimary, opacity),
        strokeWidth: 2,
      },
    ],
  };

  return (
    // A altura já é reservada antes da medida, para o card não pular
    <View
      onLayout={handleLayout}
      style={{ width: '100%', minHeight: height + 16, backgroundColor: 'transparent' }}>
      {containerWidth > 0 ? (
        <RNLineChart
          data={chartData}
          width={width || containerWidth}
          height={height}
          chartConfig={chartConfig}
          bezier
          withInnerLines={showGrid}
          withOuterLines={false}
          withVerticalLabels={true}
          withHorizontalLabels={true}
          withDots={data.length <= 10}
          segments={3}
          style={{
            backgroundColor: 'transparent',
            marginVertical: 8,
            marginLeft: -8,
            marginRight: -8,
          }}
          fromZero
          yAxisSuffix=""
          yAxisInterval={1}
          renderDotContent={({ x, y, index }) => (
            <Text
              key={index}
              style={{
                position: 'absolute',
                top: y - 20,
                left: x - 15,
                fontSize: 10,
                fontFamily: fontFamilies.medium,
                fontVariant: ['tabular-nums'],
                color: colors.primaryText,
                backgroundColor: surfaceColor,
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 4,
                overflow: 'hidden',
              }}>
              {data[index].toFixed(1)}
            </Text>
          )}
        />
      ) : null}
    </View>
  );
}
