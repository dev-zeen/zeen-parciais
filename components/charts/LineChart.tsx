import { useState } from 'react';
import {  Dimensions,  LayoutChangeEvent, Text  } from 'react-native';
import { LineChart as RNLineChart } from 'react-native-chart-kit';

import { View, useThemeColor as useThemedColor } from '@/components/Themed';
import { useThemeColor } from '@/hooks/useThemeColor';

type LineChartProps = {
  data: number[];
  labels?: string[];
  height?: number;
  showGrid?: boolean;
  width?: number;
};

export function LineChart({ data, labels, height = 100, showGrid = false, width }: LineChartProps) {
  const colorTheme = useThemeColor();
  // Mesma cor do card onde o gráfico fica, para o miolo das bolinhas e os rótulos
  const surfaceColor = useThemedColor({}, 'background');
  const screenWidth = Dimensions.get('window').width;
  const [containerWidth, setContainerWidth] = useState(width || screenWidth - 64);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width: layoutWidth } = event.nativeEvent.layout;
    if (layoutWidth > 0 && !width) {
      setContainerWidth(layoutWidth);
    }
  };

  const chartConfig = {
    backgroundColor: colorTheme === 'dark' ? '#111827' : '#F9FAFB',
    backgroundGradientFrom: colorTheme === 'dark' ? '#111827' : '#F9FAFB',
    backgroundGradientTo: colorTheme === 'dark' ? '#111827' : '#F9FAFB',
    // Fundo transparente: o gráfico herda o fundo do card/tela
    backgroundGradientFromOpacity: 0,
    backgroundGradientToOpacity: 0,
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(255, 138, 0, ${opacity})`,
    labelColor: (opacity = 1) => (colorTheme === 'dark' ? `rgba(156, 163, 175, ${opacity})` : `rgba(107, 114, 128, ${opacity})`),
    style: {
      borderRadius: 0,
    },
    propsForVerticalLabels: {
      fontSize: 10,
      fontWeight: '500',
    },
    propsForHorizontalLabels: {
      fontSize: 10,
      fontWeight: '500',
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#FF8A00',
      fill: surfaceColor,
    },
    propsForBackgroundLines: {
      strokeDasharray: '', // solid background lines
      stroke: colorTheme === 'dark' ? '#374151' : '#E5E7EB',
      strokeWidth: showGrid ? 1 : 0,
    },
  };

  const chartData = {
    labels: labels || data.map((_, i) => `${i + 1}`),
    datasets: [
      {
        data,
        color: (opacity = 1) => `rgba(255, 138, 0, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  return (
    <View onLayout={handleLayout} style={{ width: '100%', backgroundColor: 'transparent' }}>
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
              fontWeight: '600',
              color: colorTheme === 'dark' ? '#FFA940' : '#964B00',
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
    </View>
  );
}
