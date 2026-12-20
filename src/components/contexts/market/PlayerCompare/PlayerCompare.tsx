import { Feather } from '@expo/vector-icons';
import { Image, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { useTokens } from '@/hooks/useTokens';
import { IClub } from '@/models/Club';
import { FullPlayer } from '@/models/Stats';
import { PlayerInsight } from '@/utils/insights';
import { numberToString } from '@/utils/parseTo';

export type ComparedPlayer = {
  player: FullPlayer;
  insight: PlayerInsight;
  /** % de escalação, quando está entre os mais escalados */
  selection?: number | null;
};

type Row = {
  label: string;
  values: [number | null, number | null];
  format: (value: number) => string;
  better?: 'higher' | 'lower';
  hint?: string;
};

type Group = { title: string; rows: Row[] };

const points = (value: number) => numberToString(value);

function buildGroups([a, b]: [ComparedPlayer, ComparedPlayer]): Group[] {
  const pair = (pick: (item: ComparedPlayer) => number | null | undefined) =>
    [pick(a) ?? null, pick(b) ?? null] as [number | null, number | null];

  const groups: Group[] = [
    {
      title: 'Custo',
      rows: [
        {
          label: 'Preço',
          values: pair((x) => x.player.preco_num),
          better: 'lower',
          format: (v) => `Z$ ${points(v)}`,
        },
        {
          label: 'Mínimo para valorizar',
          hint: 'Menor é melhor',
          values: pair((x) => x.insight.minToValorize),
          better: 'lower',
          format: points,
        },
      ],
    },
    {
      title: 'Desempenho',
      rows: [
        { label: 'Projeção na rodada', values: pair((x) => x.insight.projected), format: points },
        { label: 'Média', values: pair((x) => x.player.media_num), format: points },
        { label: 'Média no mando', values: pair((x) => x.insight.avgVenue), format: points },
        { label: 'Última rodada', values: pair((x) => x.player.pontos_num), format: points },
      ],
    },
    {
      title: 'Participação',
      rows: [
        { label: 'Jogos', values: pair((x) => x.player.jogos_num), format: String },
        {
          label: 'Minutos por jogo',
          values: pair((x) => x.insight.avgMinutes),
          format: (v) => `${Math.round(v)}'`,
        },
        {
          label: 'Escalado por',
          values: pair((x) => x.selection),
          format: (v) => `${Math.round(v)}%`,
        },
      ],
    },
  ];
  return groups
    .map((group) => ({
      ...group,
      rows: group.rows.filter((row) => row.values.some((value) => value !== null)),
    }))
    .filter((group) => group.rows.length > 0);
}

function winnerOf({ values: [a, b], better = 'higher' }: Row): 0 | 1 | null {
  if (a === null || b === null || a === b) return null;
  return (better === 'higher' ? a > b : a < b) ? 0 : 1;
}

type PlayerCompareProps = {
  players: [ComparedPlayer, ComparedPlayer];
  clubs?: IClub;
  onClose: () => void;
};

export function PlayerCompare({ players, clubs, onClose }: PlayerCompareProps) {
  const { colors, spacing, radius, minTouch } = useTokens();
  const groups = buildGroups(players);
  const rows = groups.flatMap((group) => group.rows);
  const wins: [number, number] = [0, 0];
  rows.forEach((row) => {
    const winner = winnerOf(row);
    if (winner !== null) wins[winner] += 1;
  });
  const leader = wins[0] === wins[1] ? null : wins[0] > wins[1] ? 0 : 1;
  const summary =
    leader === null
      ? `Empate: ${wins[0]} a ${wins[1]} nos itens comparados`
      : `${players[leader].player.apelido_abreviado} leva vantagem em ${wins[leader]} de ${rows.length} itens`;

  return (
    <View style={{ gap: spacing.md, paddingHorizontal: spacing.md, paddingBottom: spacing.lg }}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <AppText variant="title" weight="medium" accessibilityRole="header">
            Comparar jogadores
          </AppText>
          <AppText variant="caption" color="textSecondary">
            O melhor valor de cada item aparece em verde.
          </AppText>
        </View>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar comparação"
          style={[styles.center, { width: minTouch, height: minTouch }]}>
          <Feather name="x" size={20} color={colors.textSecondary} />
        </Pressable>
      </View>

      <View style={[styles.faceOff, { gap: spacing.xs }]}>
        {players.map(({ player, insight }, side) => {
          const opponent = insight.match?.opponent;
          const isLeader = leader === side;
          return (
            <View
              key={player.atleta_id}
              style={[
                styles.playerCard,
                {
                  backgroundColor: colors.surface,
                  borderRadius: radius.lg,
                  padding: spacing.sm,
                  gap: spacing.xxs,
                  borderColor: isLeader ? colors.successText : colors.border,
                },
              ]}>
              <Image
                source={{ uri: player.foto?.replace('FORMATO', '140x140') }}
                style={[styles.photo, { backgroundColor: colors.surfaceSecondary }]}
              />
              <AppText variant="body" weight="medium" numberOfLines={1} align="center">
                {player.apelido_abreviado}
              </AppText>
              <AppText variant="caption" color="textSecondary" numberOfLines={1} align="center">
                {clubs?.[player.clube_id]?.abreviacao ?? ''}
                {insight.match
                  ? ` ${insight.match.isHome ? 'vs' : '@'} ${opponent?.abreviacao ?? ''}`
                  : ' · sem jogo'}
              </AppText>
              <View
                style={[
                  styles.score,
                  {
                    backgroundColor: isLeader ? colors.successSubtle : colors.surfaceSecondary,
                    borderRadius: radius.full,
                    paddingHorizontal: spacing.xs,
                  },
                ]}>
                <AppText
                  variant="caption"
                  weight="medium"
                  color={isLeader ? 'successText' : 'textSecondary'}>
                  {wins[side]} {wins[side] === 1 ? 'vitória' : 'vitórias'}
                </AppText>
              </View>
            </View>
          );
        })}
        <View
          style={[styles.vs, { backgroundColor: colors.primary, borderColor: colors.background }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants">
          <AppText variant="caption" weight="medium" color="primaryForeground">
            VS
          </AppText>
        </View>
      </View>

      <AppText variant="label" weight="medium" align="center">
        {summary}
      </AppText>

      <ScrollView style={{ maxHeight: 440 }} contentContainerStyle={{ gap: spacing.md }}>
        {groups.map((group) => (
          <View key={group.title} style={{ gap: spacing.xs }}>
            <AppText variant="caption" weight="medium" color="textSecondary">
              {group.title.toUpperCase()}
            </AppText>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
                paddingHorizontal: spacing.sm,
              }}>
              {group.rows.map((row, index) => {
                const winner = winnerOf(row);
                return (
                  <View
                    key={row.label}
                    accessible
                    accessibilityLabel={`${row.label}: ${players[0].player.apelido} ${
                      row.values[0] !== null ? row.format(row.values[0]) : 'sem dado'
                    }, ${players[1].player.apelido} ${row.values[1] !== null ? row.format(row.values[1]) : 'sem dado'}`}
                    style={[
                      styles.row,
                      {
                        paddingVertical: spacing.xs,
                        minHeight: minTouch,
                        borderTopWidth: index > 0 ? StyleSheet.hairlineWidth : 0,
                        borderTopColor: colors.border,
                      },
                    ]}>
                    <ValueCell row={row} side={0} won={winner === 0} />
                    <View style={styles.label}>
                      <AppText
                        variant="caption"
                        color="textSecondary"
                        align="center"
                        numberOfLines={2}>
                        {row.label}
                      </AppText>
                      {row.hint ? (
                        <AppText
                          variant="caption"
                          color="textSecondary"
                          align="center"
                          style={styles.hint}>
                          {row.hint}
                        </AppText>
                      ) : null}
                    </View>
                    <ValueCell row={row} side={1} won={winner === 1} />
                  </View>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function ValueCell({ row, side, won }: { row: Row; side: 0 | 1; won: boolean }) {
  const { colors, radius, spacing } = useTokens();
  const value = row.values[side];
  const check = won ? <Feather name="check" size={12} color={colors.successText} /> : null;
  return (
    <View style={[styles.side, side === 0 ? styles.sideLeft : styles.sideRight]}>
      <View
        style={[
          styles.value,
          {
            backgroundColor: won ? colors.successSubtle : 'transparent',
            borderRadius: radius.full,
            paddingHorizontal: spacing.xs,
            gap: spacing.xxs,
          },
        ]}>
        {side === 1 ? check : null}
        <AppText
          variant="body"
          weight={won ? 'bold' : 'regular'}
          color={won ? 'successText' : 'textPrimary'}>
          {value !== null ? row.format(value) : '–'}
        </AppText>
        {side === 0 ? check : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  faceOff: { flexDirection: 'row', alignItems: 'stretch' },
  playerCard: { flex: 1, alignItems: 'center', borderWidth: 1 },
  photo: { width: 56, height: 56, borderRadius: 28 },
  score: { paddingVertical: 2, marginTop: 2 },
  vs: {
    position: 'absolute',
    left: '50%',
    top: 28,
    width: 32,
    height: 32,
    marginLeft: -16,
    borderRadius: 16,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  side: { flex: 1 },
  sideLeft: { alignItems: 'flex-start' },
  sideRight: { alignItems: 'flex-end' },
  label: { flex: 1.2, alignItems: 'center', paddingHorizontal: 4 },
  hint: { fontSize: 10 },
  value: { flexDirection: 'row', alignItems: 'center', paddingVertical: 2 },
});
