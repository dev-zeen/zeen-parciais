import { useMemo } from 'react';
import {
  FlatList,
  Image,
  ListRenderItemInfo,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { StateView } from '@/components/ui/StateView';
import { getClubShield } from '@/constants/ClubShields';
import { useResponsive } from '@/hooks/useResponsive';
import { useTokens } from '@/hooks/useTokens';
import { IClub } from '@/models/Club';
import { Matches } from '@/models/Matches';
import { useGetMatchesByRounds } from '@/queries/matches.query';
import { clubName } from '@/utils/clubName';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useStandingZones } from '@/hooks/useStandingZones';
import type { StandingTone } from '@/features/game';
import { Form, StandingRow, buildStandings, hasLiveScores } from '@/utils/standings';
import { zoneLabel } from '@/utils/standingZones';

const POSITION_COLUMN = 26;
const STAT_COLUMN = 28;
const FORM_DOT = 8;
const HEADERS = ['P', 'J', 'V', 'SG'];
const WIDE_HEADERS = ['P', 'J', 'V', 'E', 'D', 'GP', 'GC', 'SG'];

const keyExtractor = (item: StandingRow) => String(item.clubId);

type StandingsProps = {
  /** Partidas da rodada atual: dão a posição oficial e os últimos jogos */
  current?: Matches;
  isMarketClose?: boolean;
  contentContainerStyle?: object;
};

/**
 * Classificação do campeonato ativo, somada a partir dos placares das partidas de cada rodada.
 * As faixas e a legenda vêm das regras da classificação no provedor (GET /v1/standings/zones).
 */
export function Standings({ current, contentContainerStyle }: StandingsProps) {
  const { colors, spacing, radius } = useTokens();
  // Com largura sobrando, a tabela mostra também empates, derrotas e gols.
  const { isWide } = useResponsive();

  const rounds = useMemo(() => {
    const last = (current?.rodada ?? 1) - 1;
    return Array.from({ length: Math.max(last, 0) }, (_, i) => i + 1);
  }, [current?.rodada]);

  const previous = useGetMatchesByRounds(rounds);
  const { data } = previous;

  const { rows, clubs } = useMemo(() => {
    const merged: IClub = Object.assign({}, ...data.map((round) => round.clubes), current?.clubes);
    return { rows: buildStandings(data, current), clubs: merged };
  }, [data, current]);

  const isLoading = previous.isLoading;
  const isError = previous.isError;
  const refetch = () => previous.refetch();

  const { marketStatus } = useMarketStatus();
  const championship = marketStatus?.campeonato ?? 'Campeonato';
  const seasonKey = marketStatus
    ? `${marketStatus.campeonato ?? ''}|${marketStatus.temporada}`
    : undefined;
  const { data: zoneData } = useStandingZones(seasonKey);
  const toneColor: Record<StandingTone, string> = {
    positive: colors.success,
    info: colors.infoText,
    accent: colors.primary,
    warning: colors.warning,
    negative: colors.danger,
    neutral: colors.textSecondary,
  };
  const zoneByPosition = useMemo(
    () => new Map((zoneData?.zones ?? []).map((zone) => [zone.position, zone.tone])),
    [zoneData]
  );
  const legend = (zoneData?.legend ?? []).map((item) => ({
    code: item.code,
    label: zoneLabel(item.code, item.name),
    color: toneColor[item.tone],
  }));
  const formColor: Record<Form, string> = {
    v: colors.success,
    e: colors.textSecondary,
    d: colors.danger,
  };
  const formLabel: Record<Form, string> = { v: 'vitória', e: 'empate', d: 'derrota' };

  const renderItem = ({ item, index }: ListRenderItemInfo<StandingRow>) => {
    const isFirst = index === 0;
    const isLast = index === rows.length - 1;
    const club = clubs[item.clubId];
    const tone = zoneByPosition.get(item.position);
    const name = club ? clubName(club) : (item.name ?? '?');
    return (
      <View
        accessible
        accessibilityLabel={`${item.position || '-'}º ${name}: ${item.points} pontos, ${
          item.played
        } jogos, ${item.wins} vitórias, saldo ${item.goalDiff}`}
        style={[
          styles.row,
          {
            minHeight: 52,
            gap: spacing.xs,
            paddingRight: spacing.sm,
            backgroundColor: colors.surface,
            borderTopLeftRadius: isFirst ? radius.md : 0,
            borderTopRightRadius: isFirst ? radius.md : 0,
            borderBottomLeftRadius: isLast ? radius.md : 0,
            borderBottomRightRadius: isLast ? radius.md : 0,
            borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
            borderBottomColor: colors.border,
            overflow: 'hidden',
          },
        ]}>
        <View
          style={[
            styles.zone,
            {
              backgroundColor: tone ? toneColor[tone] : 'transparent',
            },
          ]}
        />
        <AppText variant="body" weight="medium" align="center" style={{ width: POSITION_COLUMN }}>
          {item.position || '-'}
        </AppText>
        <View style={[styles.club, { gap: spacing.xs }]}>
          {club?.escudos?.['30x30'] ? (
            <Image source={getClubShield(club.escudos['30x30'])} style={styles.shield} />
          ) : (
            <View
              style={[
                styles.shield,
                { borderRadius: radius.full, backgroundColor: colors.surfaceSecondary },
              ]}
            />
          )}
          <AppText variant="body" weight="medium" numberOfLines={1} style={styles.flex}>
            {name}
          </AppText>
        </View>
        <AppText variant="body" weight="medium" align="center" style={styles.stat}>
          {item.points}
        </AppText>
        <AppText variant="label" color="textSecondary" align="center" style={styles.stat}>
          {item.played}
        </AppText>
        <AppText variant="label" color="textSecondary" align="center" style={styles.stat}>
          {item.wins}
        </AppText>
        {isWide
          ? [item.draws, item.losses, item.goalsFor, item.goalsAgainst].map((value, column) => (
              <AppText
                key={column}
                variant="label"
                color="textSecondary"
                align="center"
                style={styles.stat}>
                {value}
              </AppText>
            ))
          : null}
        <AppText variant="label" color="textSecondary" align="center" style={styles.stat}>
          {item.goalDiff > 0 ? `+${item.goalDiff}` : item.goalDiff}
        </AppText>
        <View
          style={styles.form}
          accessibilityLabel={`Últimos jogos: ${item.form.map((f) => formLabel[f]).join(', ')}`}>
          {item.form.map((result, index) => (
            <View key={index} style={[styles.dot, { backgroundColor: formColor[result] }]} />
          ))}
        </View>
      </View>
    );
  };

  const header = (
    <View style={{ gap: spacing.xs, marginBottom: spacing.xs }}>
      <AppText variant="label" color="textSecondary">
        {hasLiveScores(current)
          ? `${championship} com os placares ao vivo da rodada ${current?.rodada}.`
          : rounds.length
            ? `${championship} até a rodada ${rounds.length}.`
            : 'O campeonato ainda não começou.'}
      </AppText>
      <View style={[styles.row, { gap: spacing.xs, paddingRight: spacing.sm }]}>
        <View style={styles.zone} />
        <AppText
          variant="caption"
          weight="medium"
          color="textSecondary"
          align="center"
          style={{ width: POSITION_COLUMN }}>
          #
        </AppText>
        <AppText variant="caption" weight="medium" color="textSecondary" style={styles.flex}>
          Clube
        </AppText>
        {(isWide ? WIDE_HEADERS : HEADERS).map((label) => (
          <AppText
            key={label}
            variant="caption"
            weight="medium"
            color="textSecondary"
            align="center"
            style={styles.stat}>
            {label}
          </AppText>
        ))}
        <AppText
          variant="caption"
          weight="medium"
          color="textSecondary"
          align="center"
          style={styles.form}>
          Últimos
        </AppText>
      </View>
    </View>
  );

  const footer = (
    <View style={[styles.legend, { gap: spacing.sm, marginTop: spacing.sm }]}>
      {legend.map(({ code, label, color }) => (
        <View key={code} style={[styles.row, { gap: 4 }]}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <AppText variant="caption" color="textSecondary">
            {label}
          </AppText>
        </View>
      ))}
    </View>
  );

  if (!isLoading && isError && rows.length === 0) {
    return (
      <StateView
        icon="list"
        title="Classificação indisponível"
        message="Não deu para carregar os resultados das rodadas."
        actionLabel="Tentar de novo"
        onAction={() => refetch()}
      />
    );
  }

  return (
    <FlatList
      data={isLoading ? [] : rows}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      extraData={[clubs, isWide]}
      contentContainerStyle={contentContainerStyle}
      initialNumToRender={20}
      refreshControl={
        <RefreshControl
          refreshing={false}
          onRefresh={() => {
            refetch();
          }}
        />
      }
      ListHeaderComponent={header}
      ListFooterComponent={rows.length && !isLoading && legend.length ? footer : undefined}
      ListEmptyComponent={
        isLoading ? (
          <AppText variant="body" color="textSecondary" align="center">
            Carregando a classificação...
          </AppText>
        ) : (
          <StateView icon="list" title="Sem classificação" message="Nenhum jogo disputado ainda." />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
  club: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  zone: {
    width: 4,
    alignSelf: 'stretch',
  },
  shield: {
    width: 24,
    height: 24,
  },
  stat: {
    width: STAT_COLUMN,
  },
  form: {
    width: 5 * FORM_DOT + 4 * 3,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 3,
  },
  dot: {
    width: FORM_DOT,
    height: FORM_DOT,
    borderRadius: FORM_DOT / 2,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
