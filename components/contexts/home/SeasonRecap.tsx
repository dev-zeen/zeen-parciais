import { Feather } from '@expo/vector-icons';
import { Image, ScrollView, StyleSheet, View } from 'react-native';

import { AnimatedCard } from '@/components/structure/AnimatedCard';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useTokens } from '@/hooks/useTokens';
import { FullClubInfo } from '@/models/Club';
import { SeasonPlayerHighlight } from '@/models/Season';
import { useGetHistoricMyClub, useGetRankingLevels } from '@/queries/club.query';
import {
  useGetNationalChampions,
  useGetSeasonAverages,
  useGetSeasonPlayerStats,
  useGetSeasonRanking,
  useGetSeasonSubstitutions,
} from '@/queries/season.query';
import { numberToString } from '@/utils/parseTo';
import { buildSeasonStats } from '@/utils/profileStats';
import {
  SeasonLevelMonth,
  SeasonRecapRound,
  bestSeasonLevel,
  buildSeasonLevels,
  buildSeasonRecap,
  listNationalChampions,
} from '@/utils/seasonRecap';

const integerFormat = new Intl.NumberFormat('pt-BR');
const CHART_HEIGHT = 120;

type SeasonRecapProps = {
  team: FullClubInfo;
  season: number;
  /** Patrimônio com que todo time começa (`cartoleta_inicial`) */
  initialPatrimony: number;
};

/**
 * Início no fim da temporada: o resumo do ano do time, como o cartola.com mostra no
 * `game_over`. Cada bloco some sozinho se a API não trouxer os dados dele.
 */
export function SeasonRecap({ team, season, initialPatrimony }: SeasonRecapProps) {
  const { colors } = useTokens();
  const { data: history } = useGetHistoricMyClub(true);
  const { data: averages } = useGetSeasonAverages(true);
  const { data: ranking } = useGetSeasonRanking(true);
  const { data: levels } = useGetRankingLevels();
  const { data: substitutions } = useGetSeasonSubstitutions(true);
  const { data: playerStats } = useGetSeasonPlayerStats(true);
  const { data: champions } = useGetNationalChampions(true);

  const recap = buildSeasonRecap(history, averages);
  const extremes = buildSeasonStats(history);
  const months = buildSeasonLevels(ranking?.rankings_do_ano, levels);
  const championList = listNationalChampions(champions);
  const finalPatrimony = recap.finalPatrimony ?? team.patrimonio ?? initialPatrimony;

  return (
    <>
      <SeasonHero
        team={team}
        season={season}
        roundsPlayed={extremes.roundsPlayed}
        average={recap.average}
        patrimony={finalPatrimony}
      />

      {recap.rounds.length ? (
        <AnimatedCard delay={150} variant="flat">
          <RoundsVersusAverage
            rounds={recap.rounds}
            roundsCompared={recap.roundsCompared}
            roundsAbove={recap.roundsAboveAverage}
            longestStreak={recap.longestAboveStreak}
            average={recap.average}
            generalAverage={recap.generalAverage}
          />
        </AnimatedCard>
      ) : null}

      {extremes.highest && extremes.lowest ? (
        <View style={styles.grid}>
          <HighlightTile
            icon="trending-up"
            label="Melhor rodada"
            value={numberToString(extremes.highest.pontos)}
            hint={`Rodada ${extremes.highest.rodada_id}`}
            tone="positive"
          />
          <HighlightTile
            icon="trending-down"
            label="Pior rodada"
            value={numberToString(extremes.lowest.pontos)}
            hint={`Rodada ${extremes.lowest.rodada_id}`}
            tone="negative"
          />
          <HighlightTile
            icon="rewind"
            label="1º turno"
            value={numberToString(recap.firstHalfPoints)}
            hint="Rodadas 1 a 19"
          />
          <HighlightTile
            icon="fast-forward"
            label="2º turno"
            value={numberToString(recap.secondHalfPoints)}
            hint={
              recap.secondHalfPoints >= recap.firstHalfPoints
                ? `+${numberToString(recap.secondHalfPoints - recap.firstHalfPoints)} no returno`
                : `${numberToString(recap.secondHalfPoints - recap.firstHalfPoints)} no returno`
            }
            tone={recap.secondHalfPoints >= recap.firstHalfPoints ? 'positive' : 'negative'}
          />
        </View>
      ) : null}

      <AnimatedCard delay={250} variant="flat">
        <PatrimonySummary
          initial={initialPatrimony}
          final={finalPatrimony}
          generalFinal={recap.generalFinalPatrimony}
        />
      </AnimatedCard>

      {months.length ? (
        <AnimatedCard delay={300} variant="flat">
          <SeasonLevels months={months} best={bestSeasonLevel(months)} />
        </AnimatedCard>
      ) : null}

      {substitutions && substitutions.total_substituicoes > 0 ? (
        <AnimatedCard delay={350} variant="flat">
          <View style={{ gap: 8 }}>
            <SectionHeader
              title="Seus reservas"
              subtitle={`${substitutions.total_substituicoes} ${
                substitutions.total_substituicoes === 1 ? 'substituição' : 'substituições'
              } na temporada`}
              right={
                <Badge
                  label={`+${numberToString(substitutions.total_pontos_substituicoes)} pts`}
                  tone="positive"
                />
              }
            />
            {substitutions.melhor ? (
              <Card tone="alt" style={styles.rowCenter}>
                <Feather name="repeat" size={16} color={colors.textMuted} />
                <AppText variant="label" color="textMuted" style={styles.flex}>
                  Melhor entrada:{' '}
                  <AppText variant="label" weight="bold">
                    {substitutions.melhor.entrou.apelido}
                  </AppText>{' '}
                  no lugar de {substitutions.melhor.saiu.apelido} na rodada{' '}
                  {substitutions.melhor.rodada_id} (+
                  {numberToString(substitutions.melhor.pontos_obtidos)})
                </AppText>
              </Card>
            ) : null}
          </View>
        </AnimatedCard>
      ) : null}

      {playerStats?.maiores_pontuadores_acumulado?.length ? (
        <AnimatedCard delay={400} variant="flat">
          <View style={{ gap: 8 }}>
            <SectionHeader title="Craques da temporada" subtitle="Mais pontos no ano" />
            {playerStats.maiores_pontuadores_acumulado.slice(0, 3).map((player, index) => (
              <SeasonPlayerRow key={player.atleta_id} player={player} rank={index + 1} />
            ))}
            {playerStats.maiores_pontuadores_rodada?.[0] ? (
              <AppText variant="label" color="textMuted">
                Maior pontuação numa rodada:{' '}
                {playerStats.maiores_pontuadores_rodada[0].atleta.apelido},{' '}
                {numberToString(playerStats.maiores_pontuadores_rodada[0].valor)} pts
                {playerStats.maiores_pontuadores_rodada[0].rodada_id
                  ? ` na rodada ${playerStats.maiores_pontuadores_rodada[0].rodada_id}`
                  : ''}
              </AppText>
            ) : null}
          </View>
        </AnimatedCard>
      ) : null}

      {championList.length ? (
        <AnimatedCard delay={450} variant="flat">
          <View style={{ gap: 8 }}>
            <SectionHeader title="Campeões do Cartola" subtitle={`Temporada ${season}`} />
            {championList.map((champion) => (
              <View
                key={champion.key}
                accessible
                accessibilityLabel={`${champion.nome_liga}: ${champion.nome}, de ${champion.nome_cartola}`}
                style={styles.rowCenter}>
                {champion.url_escudo_png ? (
                  <Image source={{ uri: champion.url_escudo_png }} style={styles.shield} />
                ) : (
                  <Feather name="award" size={24} color={colors.brand} />
                )}
                <View style={styles.flex}>
                  <AppText variant="caption" weight="bold" color="textMuted">
                    {champion.nome_liga.toUpperCase()}
                  </AppText>
                  <AppText variant="body" weight="bold" numberOfLines={1}>
                    {champion.nome}
                  </AppText>
                  <AppText variant="label" color="textMuted" numberOfLines={1}>
                    {champion.nome_cartola}
                  </AppText>
                </View>
                <AppText variant="label" weight="bold">
                  {champion.key === 'patrimonio'
                    ? `C$ ${numberToString(champion.patrimonio)}`
                    : `${numberToString(champion.pontos)} pts`}
                </AppText>
              </View>
            ))}
          </View>
        </AnimatedCard>
      ) : null}
    </>
  );
}

function SeasonHero({
  team,
  season,
  roundsPlayed,
  average,
  patrimony,
}: {
  team: FullClubInfo;
  season: number;
  roundsPlayed: number;
  average: number;
  patrimony: number;
}) {
  const { colors, radius, spacing } = useTokens();
  const points = team.pontos_campeonato ?? 0;

  return (
    <AnimatedCard delay={100} variant="flat" className="p-0">
      <View
        accessible
        accessibilityLabel={`Temporada ${season} encerrada. ${team.time.nome} fez ${numberToString(
          points
        )} pontos no campeonato`}
        style={{
          backgroundColor: colors.brand,
          borderRadius: radius.md,
          padding: spacing.md,
          gap: spacing.sm,
        }}>
        <View style={styles.rowCenter}>
          <Feather name="flag" size={14} color={colors.onBrand} />
          <AppText variant="label" weight="bold" color="onBrand">
            TEMPORADA {season} ENCERRADA
          </AppText>
        </View>

        <View style={styles.rowCenter}>
          <Image
            source={{ uri: team.time.url_escudo_png }}
            style={styles.heroShield}
            accessibilityIgnoresInvertColors
          />
          <View style={styles.flex}>
            <AppText variant="title" weight="bold" color="onBrand" numberOfLines={1}>
              {team.time.nome}
            </AppText>
            <AppText variant="label" color="onBrand" numberOfLines={1}>
              {team.time.nome_cartola}
            </AppText>
          </View>
        </View>

        <View>
          <AppText variant="display" weight="bold" color="onBrand">
            {numberToString(points)}
          </AppText>
          <AppText variant="label" color="onBrand">
            pontos no campeonato
          </AppText>
        </View>

        <View style={[styles.heroStats, { borderColor: colors.onBrand, borderRadius: radius.sm }]}>
          <HeroStat label="Rodadas" value={String(roundsPlayed)} />
          <HeroStat label="Média" value={numberToString(average)} />
          <HeroStat label="Patrimônio" value={`C$ ${numberToString(patrimony)}`} />
        </View>
      </View>
    </AnimatedCard>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.heroStat}>
      <AppText variant="caption" color="onBrand">
        {label}
      </AppText>
      <AppText variant="title" weight="bold" color="onBrand" numberOfLines={1}>
        {value}
      </AppText>
    </View>
  );
}

function RoundsVersusAverage({
  rounds,
  roundsCompared,
  roundsAbove,
  longestStreak,
  average,
  generalAverage,
}: {
  rounds: SeasonRecapRound[];
  roundsCompared: number;
  roundsAbove: number;
  longestStreak: number;
  average: number;
  generalAverage?: number;
}) {
  const { colors, spacing } = useTokens();
  const max = Math.max(1, ...rounds.map((item) => Math.max(item.points, item.generalPoints ?? 0)));
  const heightOf = (value: number) => Math.max(2, (Math.max(0, value) / max) * CHART_HEIGHT);

  return (
    <View style={{ gap: spacing.sm }}>
      <SectionHeader
        title="Você x média geral"
        subtitle={
          roundsCompared
            ? `Acima da média em ${roundsAbove} de ${roundsCompared} rodadas`
            : 'Seus pontos em cada rodada'
        }
      />

      <View
        accessible
        accessibilityLabel={`Gráfico de pontos por rodada. Sua média: ${numberToString(average)}${
          generalAverage !== undefined ? `; média geral: ${numberToString(generalAverage)}` : ''
        }`}
        style={[styles.chart, { height: CHART_HEIGHT }]}>
        {rounds.map((item) => (
          <View key={item.round} style={styles.barSlot}>
            {item.generalPoints !== undefined ? (
              <View
                style={[
                  styles.averageTick,
                  { bottom: heightOf(item.generalPoints), backgroundColor: colors.text },
                ]}
              />
            ) : null}
            <View
              style={{
                height: heightOf(item.points),
                borderRadius: 2,
                backgroundColor: item.aboveAverage ? colors.brand : colors.disabledFill,
              }}
            />
          </View>
        ))}
      </View>

      <View style={styles.rowBetween}>
        <AppText variant="caption" color="textMuted">
          R{rounds[0]?.round}
        </AppText>
        <AppText variant="caption" color="textMuted">
          R{rounds.at(-1)?.round}
        </AppText>
      </View>

      <View style={styles.legend}>
        <LegendItem color={colors.brand} label="Acima da média" />
        <LegendItem color={colors.disabledFill} label="Abaixo" />
        {roundsCompared ? <LegendItem color={colors.text} label="Média geral" line /> : null}
      </View>

      {roundsCompared ? (
        <View style={styles.rowBetween}>
          <AppText variant="label" color="textMuted">
            Sua média {numberToString(average)} · geral {numberToString(generalAverage)}
          </AppText>
          {longestStreak > 1 ? (
            <Badge label={`${longestStreak} seguidas acima`} tone="brand" />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function LegendItem({ color, label, line }: { color: string; label: string; line?: boolean }) {
  return (
    <View style={styles.rowCenterTight}>
      <View
        style={
          line
            ? { width: 10, height: 2, backgroundColor: color }
            : { width: 8, height: 8, borderRadius: 2, backgroundColor: color }
        }
      />
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
    </View>
  );
}

function HighlightTile({
  icon,
  label,
  value,
  hint,
  tone = 'text',
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  hint: string;
  tone?: 'text' | 'positive' | 'negative';
}) {
  const { colors } = useTokens();

  return (
    <Card accessible accessibilityLabel={`${label}: ${value}, ${hint}`} style={styles.tile}>
      <View style={styles.rowCenterTight}>
        <Feather name={icon} size={14} color={colors[tone]} />
        <AppText variant="label" color="textMuted" numberOfLines={1}>
          {label}
        </AppText>
      </View>
      <AppText variant="heading" weight="bold" numberOfLines={1}>
        {value}
      </AppText>
      <AppText variant="caption" color={tone === 'text' ? 'textMuted' : tone} numberOfLines={1}>
        {hint}
      </AppText>
    </Card>
  );
}

function PatrimonySummary({
  initial,
  final,
  generalFinal,
}: {
  initial: number;
  final: number;
  generalFinal?: number;
}) {
  const { colors, spacing } = useTokens();
  const variation = final - initial;
  const tone = variation >= 0 ? 'positive' : 'negative';

  return (
    <View style={{ gap: spacing.xs }}>
      <SectionHeader
        title="Patrimônio"
        right={
          <Badge
            label={`${variation >= 0 ? '+' : ''}C$ ${numberToString(variation)}`}
            tone={tone}
          />
        }
      />
      <View
        accessible
        accessibilityLabel={`Começou com C$ ${numberToString(initial)} e terminou com C$ ${numberToString(final)}`}
        style={styles.rowCenter}>
        <View style={styles.flex}>
          <AppText variant="caption" color="textMuted">
            Começou
          </AppText>
          <AppText variant="title" weight="bold">
            C$ {numberToString(initial)}
          </AppText>
        </View>
        <Feather name="arrow-right" size={18} color={colors.textMuted} />
        <View style={[styles.flex, { alignItems: 'flex-end' }]}>
          <AppText variant="caption" color="textMuted">
            Terminou
          </AppText>
          <AppText variant="title" weight="bold" color={tone}>
            C$ {numberToString(final)}
          </AppText>
        </View>
      </View>
      {generalFinal !== undefined ? (
        <AppText variant="label" color="textMuted">
          Média geral dos times no fim da temporada: C$ {numberToString(generalFinal)}
        </AppText>
      ) : null}
    </View>
  );
}

function SeasonLevels({ months, best }: { months: SeasonLevelMonth[]; best?: SeasonLevelMonth }) {
  const { colors, radius, spacing } = useTokens();

  return (
    <View style={{ gap: spacing.xs }}>
      <SectionHeader
        title="Seu nível no ano"
        subtitle={
          best?.level
            ? `Melhor mês: ${best.monthLabel}, ${best.level.nome} (${integerFormat.format(best.position)}º)`
            : undefined
        }
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          {months.map((item) => {
            const isBest = item.month === best?.month;
            return (
              <View
                key={item.month}
                accessible
                accessibilityLabel={`${item.monthLabel}: ${item.level?.nome ?? 'sem nível'}, ${integerFormat.format(item.position)}º lugar`}
                style={[
                  styles.levelPill,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderRadius: radius.sm,
                    borderColor: isBest ? colors.brand : 'transparent',
                  },
                ]}>
                <AppText variant="caption" weight="bold" color="textMuted">
                  {item.monthLabel.toUpperCase()}
                </AppText>
                <View
                  style={[
                    styles.levelDot,
                    { backgroundColor: item.level ? `#${item.level.cor_base}` : colors.border },
                  ]}
                />
                <AppText variant="label" weight="bold" numberOfLines={1}>
                  {item.level?.nome ?? '—'}
                </AppText>
                <AppText variant="caption" color="textMuted" numberOfLines={1}>
                  {integerFormat.format(item.position)}º
                </AppText>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function SeasonPlayerRow({ player, rank }: { player: SeasonPlayerHighlight; rank: number }) {
  const { colors } = useTokens();

  return (
    <View
      accessible
      accessibilityLabel={`${rank}º ${player.atleta.apelido}, ${player.posicao.nome}, ${numberToString(player.valor)} pontos`}
      style={styles.rowCenter}>
      <AppText variant="title" weight="bold" color="textMuted" style={styles.rank}>
        {rank}
      </AppText>
      <Image
        source={{ uri: player.atleta.foto?.replace('FORMATO', '140x140') }}
        style={[styles.photo, { backgroundColor: colors.surfaceAlt }]}
      />
      <View style={styles.flex}>
        <AppText variant="body" weight="bold" numberOfLines={1}>
          {player.atleta.apelido}
        </AppText>
        <View style={styles.rowCenterTight}>
          {player.clube.escudos['30x30'] ? (
            <Image source={{ uri: player.clube.escudos['30x30'] }} style={styles.smallShield} />
          ) : null}
          <AppText variant="caption" color="textMuted">
            {player.clube.abreviacao} · {player.posicao.nome}
          </AppText>
        </View>
      </View>
      <AppText variant="title" weight="bold">
        {numberToString(player.valor)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowCenterTight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  heroShield: { width: 48, height: 48 },
  heroStats: { flexDirection: 'row', padding: 8, gap: 8, borderWidth: StyleSheet.hairlineWidth },
  heroStat: { flex: 1, alignItems: 'center' },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  barSlot: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  averageTick: { position: 'absolute', left: -1, right: -1, height: 2, opacity: 0.6 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { flexBasis: '48%', flexGrow: 1, gap: 2 },
  levelPill: {
    width: 84,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderWidth: 2,
  },
  levelDot: { width: 12, height: 12, borderRadius: 6 },
  rank: { width: 18, textAlign: 'center' },
  photo: { width: 40, height: 40, borderRadius: 20 },
  shield: { width: 32, height: 32 },
  smallShield: { width: 14, height: 14 },
});
