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
import { useTokens } from '@/hooks/useTokens';
import { IClub } from '@/models/Club';
import { Matches } from '@/models/Matches';
import { useGetGeStandings } from '@/queries/geStandings.query';
import { useGetMatchesByRounds } from '@/queries/matches.query';
import { clubName } from '@/utils/clubName';
import {
  Form,
  StandingRow,
  ZONES,
  Zone,
  buildStandings,
  hasLiveScores,
  zoneOf,
} from '@/utils/standings';

const POSITION_COLUMN = 22;
const STAT_COLUMN = 28;
const FORM_DOT = 8;

const keyExtractor = (item: StandingRow) => String(item.clubId);

type StandingsProps = {
  /** Partidas da rodada atual: dão a posição oficial e os últimos jogos */
  current?: Matches;
  /** Mercado fechado (rodada em andamento): a tabela do ge atualiza a cada 30 s */
  isMarketClose?: boolean;
  contentContainerStyle?: object;
};

/**
 * Classificação do Brasileirão. A fonte principal é a tabela do ge: ao vivo, com as
 * faixas (vagas) da temporada. Se o ge falhar ou mudar o formato, a tabela sai da
 * soma dos placares das partidas do Cartola, com as faixas fixas de ZONES.
 * Os ids de clube do ge são os mesmos do Cartola (nomes e escudos vêm do Cartola).
 */
export function Standings({ current, isMarketClose, contentContainerStyle }: StandingsProps) {
  const { colors, spacing, radius } = useTokens();

  const ge = useGetGeStandings(isMarketClose);
  // Só busca as rodadas do Cartola quando o ge falhou
  const fallback = ge.isError && !ge.data;

  const rounds = useMemo(() => {
    if (!fallback) return [];
    const last = (current?.rodada ?? 1) - 1;
    return Array.from({ length: Math.max(last, 0) }, (_, i) => i + 1);
  }, [current?.rodada, fallback]);

  const cartola = useGetMatchesByRounds(rounds);
  const { data } = cartola;

  const { rows, clubs } = useMemo(() => {
    const merged: IClub = Object.assign({}, ...data.map((round) => round.clubes), current?.clubes);
    return { rows: ge.data?.rows ?? buildStandings(data, current), clubs: merged };
  }, [ge.data, data, current]);

  const fromGe = !!ge.data;
  const isLoading = fromGe ? false : ge.isLoading || cartola.isLoading;
  const isError = fromGe ? false : fallback && cartola.isError;
  const refetch = () => (fromGe || !fallback ? ge.refetch() : cartola.refetch());

  const zoneColor: Record<Zone, string> = {
    libertadores: colors.positiveFill,
    'pre-libertadores': colors.info,
    'possivel-libertadores': colors.info,
    'sul-americana': colors.warningFill,
    rebaixamento: colors.negativeFill,
  };
  // Vaga que ainda depende de outros resultados: mesma cor, mais apagada
  const zoneOpacity = (zone?: Zone) => (zone === 'possivel-libertadores' ? 0.4 : 1);
  const legend = ge.data
    ? ge.data.zones
    : [
        ...ZONES.map(({ zone, label }) => ({ zone: zone as Zone, label })),
        { zone: 'rebaixamento' as Zone, label: 'Rebaixamento' },
      ];
  const formColor: Record<Form, string> = {
    v: colors.positiveFill,
    e: colors.textMuted,
    d: colors.negativeFill,
  };
  const formLabel: Record<Form, string> = { v: 'vitória', e: 'empate', d: 'derrota' };

  const renderItem = ({ item }: ListRenderItemInfo<StandingRow>) => {
    const club = clubs[item.clubId];
    const zone = fromGe ? item.zone : zoneOf(item.position, rows.length);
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
            gap: spacing.xxs,
            paddingVertical: spacing.xs,
            paddingRight: spacing.sm,
            borderRadius: radius.sm,
            backgroundColor: colors.surface,
          },
        ]}>
        <View
          style={[
            styles.zone,
            {
              backgroundColor: zone ? zoneColor[zone] : 'transparent',
              opacity: zoneOpacity(zone),
            },
          ]}
        />
        <AppText variant="label" weight="bold" align="center" style={{ width: POSITION_COLUMN }}>
          {item.position || '-'}
        </AppText>
        <View style={[styles.club, { gap: spacing.xxs }]}>
          {club?.escudos?.['30x30'] ? (
            <Image
              source={getClubShield(club.abreviacao, club.escudos['30x30'])}
              style={styles.shield}
            />
          ) : null}
          <AppText variant="label" weight="medium" numberOfLines={1} style={styles.flex}>
            {name}
          </AppText>
        </View>
        <AppText variant="label" weight="bold" align="center" style={styles.stat}>
          {item.points}
        </AppText>
        <AppText variant="label" color="textMuted" align="center" style={styles.stat}>
          {item.played}
        </AppText>
        <AppText variant="label" color="textMuted" align="center" style={styles.stat}>
          {item.wins}
        </AppText>
        <AppText variant="label" color="textMuted" align="center" style={styles.stat}>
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
      <AppText variant="label" color="textMuted">
        {fromGe
          ? isMarketClose
            ? `Brasileirão ao vivo, rodada ${ge.data?.round ?? current?.rodada}. Fonte: ge.`
            : 'Brasileirão. Fonte: ge.'
          : hasLiveScores(current)
            ? `Brasileirão com os placares ao vivo da rodada ${current?.rodada}.`
            : rounds.length
              ? `Brasileirão até a rodada ${rounds.length}.`
              : 'O campeonato ainda não começou.'}
      </AppText>
      <View style={[styles.row, { gap: spacing.xxs, paddingRight: spacing.sm }]}>
        <View style={styles.zone} />
        <AppText
          variant="caption"
          weight="bold"
          color="textMuted"
          align="center"
          style={{ width: POSITION_COLUMN }}>
          #
        </AppText>
        <AppText variant="caption" weight="bold" color="textMuted" style={styles.flex}>
          Clube
        </AppText>
        {['P', 'J', 'V', 'SG'].map((label) => (
          <AppText
            key={label}
            variant="caption"
            weight="bold"
            color="textMuted"
            align="center"
            style={styles.stat}>
            {label}
          </AppText>
        ))}
        <AppText
          variant="caption"
          weight="bold"
          color="textMuted"
          align="center"
          style={styles.form}>
          Últimos
        </AppText>
      </View>
    </View>
  );

  const footer = (
    <View style={[styles.legend, { gap: spacing.sm, marginTop: spacing.sm }]}>
      {legend.map(({ zone, label }) => (
        <View key={zone} style={[styles.row, { gap: 4 }]}>
          <View
            style={[styles.dot, { backgroundColor: zoneColor[zone], opacity: zoneOpacity(zone) }]}
          />
          <AppText variant="caption" color="textMuted">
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
      extraData={clubs}
      ItemSeparatorComponent={() => <View style={{ height: 4 }} />}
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
      ListFooterComponent={rows.length && !isLoading ? footer : undefined}
      ListEmptyComponent={
        isLoading ? (
          <AppText variant="body" color="textMuted" align="center">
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
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  shield: {
    width: 20,
    height: 20,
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
