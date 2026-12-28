import { Feather } from '@expo/vector-icons';
import { useMemo } from 'react';

import { AppIcon } from '@/components/ui/AppIcon';
import { Text, View } from '@/components/Themed';
import { BarChart } from '@/components/charts/BarChart';
import { AnimatedCard } from '@/components/structure/AnimatedCard';
import { PlayerHistoryStats } from '@/models/Player';
import { numberToString } from '@/utils/parseTo';
import { useTokens } from '@/hooks/useTokens';

type PlayerStatsViewProps = {
  stats: PlayerHistoryStats | undefined;
  isLoading: boolean;
};

export function PlayerStatsView({ stats, isLoading }: PlayerStatsViewProps) {
  const { colors: tk } = useTokens();

  const processedStats = useMemo(() => {
    if (!stats || stats.length === 0) {
      return {
        bestScore: 0,
        worstScore: 0,
        totalPoints: 0,
        gamesPlayed: 0,
        totalRounds: 0,
        chartData: [],
        chartLabels: [],
        validStats: [],
      };
    }

    const validStats = stats.filter((stat) => stat.pontos !== null);
    const points = validStats.map((stat) => stat.pontos!);

    return {
      bestScore: points.length > 0 ? Math.max(...points) : 0,
      worstScore: points.length > 0 ? Math.min(...points) : 0,
      totalPoints: points.reduce((sum, p) => sum + p, 0),
      gamesPlayed: validStats.length,
      totalRounds: stats.length,
      chartData: points.length > 0 ? points : [0],
      chartLabels: validStats.map((stat) => `R${stat.rodada_id}`),
      validStats: stats,
    };
  }, [stats]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center p-8">
        <Text className="text-base" style={{ color: tk.textSecondary }}>
          Carregando estatísticas...
        </Text>
      </View>
    );
  }

  if (!stats || stats.length === 0) {
    return (
      <View className="flex-1 items-center justify-center p-8">
        <Feather name="bar-chart-2" size={48} color={tk.textSecondary} />
        <Text className="text-base mt-4 text-center" style={{ color: tk.textSecondary }}>
          Nenhuma estatística disponível
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-transparent" style={{ gap: 12 }}>
      {/* Header */}
      <View
        className="items-center justify-center"
        style={{ gap: 4, backgroundColor: 'transparent' }}>
        <Feather name="trending-up" size={24} color={tk.primaryText} />
        <Text className="text-lg font-bold">Estatísticas por Rodada</Text>
      </View>

      {/* Summary Cards */}
      <AnimatedCard variant="elevated" className="p-0" delay={0}>
        <View style={{ gap: 8, backgroundColor: 'transparent' }}>
          <View
            className="flex-row items-center pb-2"
            style={{
              gap: 6,
              backgroundColor: 'transparent',
              borderBottomWidth: 1,
              borderBottomColor: tk.border,
            }}>
            <Feather name="activity" size={16} color={tk.primaryText} />
            <Text className="text-sm font-medium">Resumo de Desempenho</Text>
          </View>

          <View
            className="flex-row flex-wrap justify-between"
            style={{ gap: 8, backgroundColor: 'transparent' }}>
            <View
              className="flex-1 min-w-[45%] p-3 rounded-lg"
              style={{ backgroundColor: tk.successSubtle }}>
              <View
                className="flex-row items-center justify-between"
                style={{ backgroundColor: 'transparent' }}>
                <Text className="text-xs font-medium" style={{ color: tk.successText }}>
                  Melhor
                </Text>
                <Feather name="arrow-up" size={14} color={tk.successText} />
              </View>
              <Text
                className="text-xl font-bold mt-1"
                numberOfLines={1}
                style={{ color: tk.successText }}>
                {numberToString(processedStats.bestScore)}
              </Text>
            </View>

            <View
              className="flex-1 min-w-[45%] p-3 rounded-lg"
              style={{ backgroundColor: tk.dangerSubtle }}>
              <View
                className="flex-row items-center justify-between"
                style={{ backgroundColor: 'transparent' }}>
                <Text className="text-xs font-medium" style={{ color: tk.dangerText }}>
                  Pior
                </Text>
                <Feather name="arrow-down" size={14} color={tk.dangerText} />
              </View>
              <Text
                className="text-xl font-bold mt-1"
                numberOfLines={1}
                style={{ color: tk.dangerText }}>
                {numberToString(processedStats.worstScore)}
              </Text>
            </View>

            <View
              className="flex-1 min-w-[45%] p-3 rounded-lg"
              style={{ backgroundColor: tk.primarySubtle }}>
              <View
                className="flex-row items-center justify-between"
                style={{ backgroundColor: 'transparent' }}>
                <Text className="text-xs font-medium" style={{ color: tk.primaryText }}>
                  Total
                </Text>
                <AppIcon name="scoreboard" size={16} color={tk.primaryText} />
              </View>
              <Text
                className="text-xl font-bold mt-1"
                numberOfLines={1}
                style={{ color: tk.primaryText }}>
                {numberToString(processedStats.totalPoints)}
              </Text>
            </View>

            <View
              className="flex-1 min-w-[45%] p-3 rounded-lg"
              style={{ backgroundColor: tk.secondarySubtle }}>
              <View
                className="flex-row items-center justify-between"
                style={{ backgroundColor: 'transparent' }}>
                <Text className="text-xs font-medium" style={{ color: tk.secondaryText }}>
                  Jogos
                </Text>
                <Feather name="check-circle" size={14} color={tk.secondaryText} />
              </View>
              <Text
                className="text-xl font-bold mt-1"
                numberOfLines={1}
                style={{ color: tk.secondaryText }}>
                {processedStats.gamesPlayed}/{processedStats.totalRounds}
              </Text>
            </View>
          </View>
        </View>
      </AnimatedCard>

      {/* Chart */}
      {processedStats.chartData.length > 0 && (
        <AnimatedCard variant="elevated" className="p-0" delay={100}>
          <View style={{ gap: 8, backgroundColor: 'transparent' }}>
            <View
              className="flex-row items-center"
              style={{ gap: 6, backgroundColor: 'transparent' }}>
              <Feather name="bar-chart-2" size={16} color={tk.primaryText} />
              <Text className="text-sm font-medium">Pontos por Rodada</Text>
            </View>
            <BarChart
              data={processedStats.chartData}
              labels={processedStats.chartLabels}
              height={140}
            />
          </View>
        </AnimatedCard>
      )}

      {/* Detailed Rounds List */}
      <AnimatedCard variant="elevated" className="p-0" delay={200}>
        <View style={{ gap: 10, backgroundColor: 'transparent' }}>
          <View
            className="flex-row items-center"
            style={{ gap: 6, backgroundColor: 'transparent' }}>
            <Feather name="list" size={16} color={tk.primaryText} />
            <Text className="text-sm font-medium">Rodadas Detalhadas</Text>
          </View>

          <View style={{ gap: 8, backgroundColor: 'transparent' }}>
            {processedStats.validStats.map((stat, index) => {
              const hasData = stat.pontos !== null;
              const isPositive = hasData && stat.pontos! > 0;
              const isNegative = hasData && stat.pontos! < 0;

              return (
                <View
                  key={`round-${stat.rodada_id}`}
                  className="flex-row items-center justify-between p-3 rounded-lg"
                  style={{ backgroundColor: tk.surfaceSecondary }}>
                  <View
                    className="flex-row items-center"
                    style={{ gap: 10, backgroundColor: 'transparent' }}>
                    <View
                      className="w-10 h-10 rounded-full items-center justify-center"
                      style={{
                        backgroundColor: isPositive
                          ? tk.successSubtle
                          : isNegative
                            ? tk.dangerSubtle
                            : tk.neutralSubtle,
                      }}>
                      <Text
                        className="text-xs font-medium"
                        style={{
                          color: hasData
                            ? isPositive
                              ? tk.successText
                              : isNegative
                                ? tk.dangerText
                                : tk.textSecondary
                            : tk.textSecondary,
                        }}>
                        R{stat.rodada_id}
                      </Text>
                    </View>

                    <View style={{ backgroundColor: 'transparent' }}>
                      <Text className="text-xs" style={{ color: tk.textSecondary }}>
                        Pontuação
                      </Text>
                      <Text
                        className="text-sm font-medium"
                        style={{
                          color: hasData
                            ? isPositive
                              ? tk.successText
                              : isNegative
                                ? tk.dangerText
                                : tk.textPrimary
                            : tk.textSecondary,
                        }}>
                        {hasData ? `${numberToString(stat.pontos!)} pts` : '—'}
                      </Text>
                    </View>
                  </View>

                  <View className="items-end" style={{ backgroundColor: 'transparent' }}>
                    <Text className="text-xs" style={{ color: tk.textSecondary }}>
                      Preço
                    </Text>
                    <Text className="text-sm font-medium" style={{ color: tk.textPrimary }}>
                      {hasData && stat.preco ? `Z$ ${numberToString(stat.preco)}` : '—'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </AnimatedCard>
    </View>
  );
}
