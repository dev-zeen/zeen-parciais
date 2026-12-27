import { Feather } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  type ListRenderItemInfo,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { FixtureTicker } from '@/components/contexts/matches/FixtureTicker';
import { MatchCard } from '@/components/contexts/matches/MatchCard/MatchCard';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Pressable } from '@/components/ui/Pressable';
import { StateView } from '@/components/ui/StateView';
import { Columns } from '@/components/structure/Columns';
import { useTokens } from '@/hooks/useTokens';
import type { FullPlayer } from '@/models/Stats';
import { fetchRoundMatches, gameApi, type FantasyRoundCalendarEntry } from '@/features/game';
import {
  currentRoundNumber,
  groupByDay,
  ROUND_PHASE_LABEL,
  roundPhase,
  type RoundPhase,
} from '@/utils/roundCalendar';

const PILL = 52;

type RoundCalendarProps = {
  contentContainerStyle?: object;
  players?: FullPlayer[];
  canOpenMatches?: boolean;
  header?: ReactNode;
};

const formatDay = (iso: string) => format(new Date(iso), "EEE, dd 'de' MMM", { locale: ptBR });
const formatShort = (iso: string) => format(new Date(iso), 'dd/MM', { locale: ptBR });

/**
 * Calendário do campeonato por rodada: uma faixa com todas as rodadas (a atual em
 * destaque) e, para a rodada escolhida, o resumo (status, datas, progresso) e os jogos
 * agrupados por dia. A dificuldade dos próximos confrontos fica num atalho abaixo do resumo.
 */
export function RoundCalendar({
  contentContainerStyle,
  players,
  canOpenMatches = true,
  header,
}: RoundCalendarProps) {
  const { colors, spacing, radius } = useTokens();
  const calendar = useQuery({
    queryKey: ['round-calendar'],
    queryFn: () => gameApi.rounds(),
    staleTime: 60 * 1000,
  });
  const rounds = useMemo(() => calendar.data ?? [], [calendar.data]);
  const current = useMemo(() => currentRoundNumber(rounds), [rounds]);
  const [chosen, setChosen] = useState<number | undefined>();
  const [showDifficulty, setShowDifficulty] = useState(false);
  const selected = chosen ?? current;
  const round = rounds.find((item) => item.number === selected);
  const phase = round ? roundPhase(round) : undefined;

  const matches = useQuery({
    queryKey: ['round-calendar-matches', selected],
    queryFn: () => fetchRoundMatches(selected),
    enabled: !!selected,
    staleTime: phase === 'live' ? 0 : 5 * 60 * 1000,
    refetchInterval: phase === 'live' ? 30 * 1000 : false,
  });

  const strip = useRef<FlatList<FantasyRoundCalendarEntry>>(null);
  const centered = useRef(false);
  useEffect(() => {
    if (centered.current || !current || !rounds.length) return;
    centered.current = true;
    const index = rounds.findIndex((item) => item.number === current);
    if (index > 0) {
      requestAnimationFrame(() =>
        strip.current?.scrollToIndex({ index, viewPosition: 0.5, animated: false })
      );
    }
  }, [current, rounds]);

  const phaseColor: Record<RoundPhase, string> = {
    scheduled: colors.border,
    open: colors.success,
    live: colors.danger,
    closed: colors.warning,
    review: colors.warning,
    finished: colors.textSecondary,
  };
  const phaseTone = {
    scheduled: 'neutral',
    open: 'success',
    live: 'danger',
    closed: 'warning',
    review: 'warning',
    finished: 'neutral',
  } as const;

  const renderPill = useCallback(
    ({ item }: ListRenderItemInfo<FantasyRoundCalendarEntry>) => {
      const isSelected = item.number === selected;
      const isCurrent = item.number === current;
      const itemPhase = roundPhase(item);
      return (
        <Pressable
          onPress={() => {
            setChosen(item.number);
            setShowDifficulty(false);
          }}
          accessibilityRole="button"
          accessibilityState={{ selected: isSelected }}
          accessibilityLabel={`Rodada ${item.number}, ${ROUND_PHASE_LABEL[itemPhase]}`}
          style={({ pressed }) => [
            styles.pill,
            {
              borderRadius: radius.md,
              backgroundColor: isSelected ? colors.primarySubtle : colors.surface,
              borderColor: isSelected
                ? colors.primary
                : isCurrent
                  ? colors.borderStrong
                  : colors.border,
              opacity: pressed ? 0.7 : 1,
            },
          ]}>
          <AppText variant="caption" color={isSelected ? 'primaryText' : 'textSecondary'}>
            R
          </AppText>
          <AppText
            variant="title"
            weight="medium"
            color={isSelected ? 'primaryText' : 'textPrimary'}>
            {item.number}
          </AppText>
          <View style={[styles.pillDot, { backgroundColor: phaseColor[itemPhase] }]} />
        </Pressable>
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected, current, colors, radius]
  );

  if (calendar.isError && !rounds.length) {
    return (
      <StateView
        icon="calendar"
        title="Calendário indisponível"
        message="Não deu para carregar as rodadas."
        actionLabel="Tentar de novo"
        onAction={() => calendar.refetch()}
      />
    );
  }

  const partidas = matches.data?.partidas ?? [];
  const days = groupByDay(
    [...partidas].sort((a, b) => a.partida_data.localeCompare(b.partida_data)),
    (match) => match.partida_data
  );
  const progress = round && round.matchCount ? round.finishedCount / round.matchCount : 0;

  return (
    <ScrollView
      contentContainerStyle={[contentContainerStyle, { gap: spacing.md }]}
      refreshControl={
        <RefreshControl
          refreshing={false}
          onRefresh={() => {
            calendar.refetch();
            matches.refetch();
          }}
        />
      }>
      <FlatList
        ref={strip}
        horizontal
        data={rounds}
        keyExtractor={(item) => String(item.number)}
        renderItem={renderPill}
        extraData={selected}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing.xs }}
        getItemLayout={(_, index) => ({
          length: PILL + spacing.xs,
          offset: (PILL + spacing.xs) * index,
          index,
        })}
        onScrollToIndexFailed={() => undefined}
      />

      <Columns
        gap={spacing.md}
        aside={
          <>
            {showDifficulty ? (
              <FixtureTicker scrollEnabled={false} />
            ) : matches.isLoading ? (
              <AppText variant="body" color="textSecondary" align="center">
                Carregando os jogos...
              </AppText>
            ) : days.length ? (
              days.map((group) => (
                <View key={group.day} style={{ gap: spacing.xs }}>
                  <AppText variant="label" weight="medium" color="textSecondary">
                    {formatDay(group.items[0].partida_data)}
                  </AppText>
                  {group.items.map((match) => (
                    <MatchCard
                      key={match.partida_id}
                      match={match}
                      homeClub={matches.data?.clubes[match.clube_casa_id]}
                      awayClub={matches.data?.clubes[match.clube_visitante_id]}
                      players={selected === current ? players : undefined}
                      isDisabled={
                        !canOpenMatches ||
                        !match.valida ||
                        (selected !== current && match.status_transmissao_tr === 'CRIADA')
                      }
                    />
                  ))}
                </View>
              ))
            ) : round ? (
              <StateView
                icon="calendar"
                title="Sem jogos ainda"
                message="Os jogos desta rodada ainda não foram divulgados."
              />
            ) : null}
          </>
        }>
        {round && phase ? (
          <View
            style={[
              styles.summary,
              {
                backgroundColor: colors.surface,
                borderRadius: radius.md,
                padding: spacing.md,
                gap: spacing.sm,
              },
            ]}>
            <View style={[styles.row, { gap: spacing.sm }]}>
              <AppText
                variant="heading"
                weight="bold"
                style={styles.flex}
                accessibilityRole="header">
                Rodada {round.number}
              </AppText>
              <Badge label={ROUND_PHASE_LABEL[phase]} tone={phaseTone[phase]} />
            </View>
            <View style={[styles.row, { gap: spacing.xs }]}>
              <Feather name="calendar" size={14} color={colors.textSecondary} />
              <AppText variant="label" color="textSecondary">
                {round.firstKickoffAt && round.lastKickoffAt
                  ? formatShort(round.firstKickoffAt) === formatShort(round.lastKickoffAt)
                    ? formatDay(round.firstKickoffAt)
                    : `${formatDay(round.firstKickoffAt)} a ${formatDay(round.lastKickoffAt)}`
                  : 'Datas a definir'}
              </AppText>
            </View>
            {round.marketClosesAt && (phase === 'open' || phase === 'scheduled') ? (
              <View style={[styles.row, { gap: spacing.xs }]}>
                <Feather name="lock" size={14} color={colors.textSecondary} />
                <AppText variant="label" color="textSecondary">
                  Mercado fecha{' '}
                  {format(new Date(round.marketClosesAt), "EEE, dd/MM 'às' HH:mm", {
                    locale: ptBR,
                  })}
                </AppText>
              </View>
            ) : null}
            {round.matchCount ? (
              <View style={{ gap: spacing.xxs }}>
                <View style={[styles.track, { backgroundColor: colors.surfaceSecondary }]}>
                  <View
                    style={[
                      styles.track,
                      { width: `${Math.round(progress * 100)}%`, backgroundColor: colors.primary },
                    ]}
                  />
                </View>
                <AppText variant="caption" color="textSecondary">
                  {round.finishedCount} de {round.matchCount} jogos encerrados
                  {round.liveCount ? ` · ${round.liveCount} ao vivo` : ''}
                </AppText>
              </View>
            ) : null}
            <Pressable
              onPress={() => setShowDifficulty((value) => !value)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.row,
                styles.link,
                { gap: spacing.xs, opacity: pressed ? 0.6 : 1 },
              ]}>
              <Feather name="bar-chart-2" size={14} color={colors.primaryText} />
              <AppText variant="label" weight="medium" color="primaryText" style={styles.flex}>
                {showDifficulty ? 'Ver os jogos da rodada' : 'Dificuldade dos próximos confrontos'}
              </AppText>
              <Feather
                name={showDifficulty ? 'chevron-up' : 'chevron-right'}
                size={16}
                color={colors.primaryText}
              />
            </Pressable>
          </View>
        ) : null}
        {!showDifficulty ? header : null}
      </Columns>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  pill: {
    width: PILL,
    height: PILL + 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  pillDot: { width: 6, height: 6, borderRadius: 3, marginTop: 2 },
  summary: {},
  track: { height: 6, borderRadius: 3 },
  link: { minHeight: 40 },
});
