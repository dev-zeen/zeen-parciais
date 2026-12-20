import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Pressable } from '@/components/ui/Pressable';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { POSITIONS } from '@/features/game';
import { useTokens } from '@/hooks/useTokens';
import type { Match } from '@/models/Matches';
import type { Palette } from '@/styles/tokens';
import { CAPTAIN_MULTIPLIER } from '@/utils/scoring';

import type { TeamOverview } from '../hooks/useTeamOverview';
import { byContribution, playerMatchState, type PlayerMatchState } from '../utils/dashboard';
import { formatPoints } from '../utils/format';

const SHOWN = 5;

const STATE: Record<PlayerMatchState, { label: string; tone: keyof Palette }> = {
  live: { label: 'Em campo', tone: 'dangerText' },
  done: { label: 'Jogou', tone: 'textSecondary' },
  pending: { label: 'A jogar', tone: 'textSecondary' },
  none: { label: 'Sem jogo', tone: 'textSecondary' },
};

type PlayersPerformanceCardProps = {
  live: TeamOverview['live'];
  matches?: Match[];
  /** Todos os jogos encerrados: some o estado "em campo" e os pontos viram o resultado */
  ended: boolean;
};

/** Atletas da escalação ordenados pelo que já somaram na rodada. */
export function PlayersPerformanceCard({ live, matches, ended }: PlayersPerformanceCardProps) {
  const { colors, radius, spacing, minTouch } = useTokens();
  const [expanded, setExpanded] = useState(false);

  const rows = useMemo(
    () =>
      byContribution(
        live.players.map((player) => {
          const stats = live.playerStats?.[player.atleta_id];
          const captain = player.atleta_id === live.captainId;
          const points = stats ? stats.pontuacao * (captain ? CAPTAIN_MULTIPLIER : 1) : null;
          return {
            id: player.atleta_id,
            name: player.apelido,
            position: POSITIONS[String(player.posicao_id)]?.abreviacao.toUpperCase() ?? '',
            captain,
            points,
            state: playerMatchState(player.clube_id, matches),
          };
        })
      ),
    [live.players, live.playerStats, live.captainId, matches]
  );

  if (rows.length === 0) return null;

  const counts = {
    live: rows.filter((row) => row.state === 'live').length,
    done: rows.filter((row) => row.state === 'done').length,
    pending: rows.filter((row) => row.state === 'pending').length,
  };
  const visible = expanded ? rows : rows.slice(0, SHOWN);
  const summary = ended
    ? `${rows.filter((row) => row.points !== null).length} de ${rows.length} pontuaram`
    : [
        counts.done ? `${counts.done} jogaram` : null,
        counts.live ? `${counts.live} em campo` : null,
        counts.pending ? `${counts.pending} a jogar` : null,
      ]
        .filter(Boolean)
        .join(' · ');

  return (
    <View style={{ gap: spacing.sm }}>
      <SectionHeader
        title={ended ? 'Destaques do seu time' : 'Seu time na rodada'}
        subtitle={summary}
        right={
          <Pressable
            onPress={() => router.push('/(tabs)/team')}
            accessibilityRole="button"
            accessibilityLabel="Ver a escalação completa"
            hitSlop={8}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
            <AppText variant="label" weight="medium" color="primaryText">
              Escalação
            </AppText>
          </Pressable>
        }
      />
      <Card padding={0} style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
        {visible.map((row, index) => {
          const tone: keyof Palette =
            row.points === null
              ? 'textSecondary'
              : row.points > 0
                ? 'successText'
                : row.points < 0
                  ? 'dangerText'
                  : 'textPrimary';
          const state = ended && row.state === 'done' ? null : STATE[row.state];
          return (
            <View
              key={row.id}
              accessible
              accessibilityLabel={`${row.name}${row.captain ? ', capitão' : ''}, ${row.position}. ${state ? `${state.label}. ` : ''}${row.points === null ? 'Sem pontuação' : `${formatPoints(row.points)} pontos`}`}
              style={[
                styles.row,
                {
                  minHeight: minTouch,
                  paddingHorizontal: spacing.md,
                  gap: spacing.sm,
                  borderTopWidth: index > 0 ? StyleSheet.hairlineWidth : 0,
                  borderTopColor: colors.border,
                },
              ]}>
              <View
                style={[
                  styles.position,
                  { backgroundColor: colors.surfaceSecondary, borderRadius: radius.sm },
                ]}>
                <AppText variant="caption" weight="medium" color="textSecondary">
                  {row.position}
                </AppText>
              </View>
              <View style={styles.flex}>
                <View style={[styles.row, { gap: spacing.xxs }]}>
                  <AppText variant="body" weight="medium" numberOfLines={1} style={styles.shrink}>
                    {row.name}
                  </AppText>
                  {row.captain ? (
                    <View
                      style={[
                        styles.captain,
                        { backgroundColor: colors.primary, borderRadius: radius.full },
                      ]}>
                      <AppText variant="caption" weight="medium" color="primaryForeground">
                        C
                      </AppText>
                    </View>
                  ) : null}
                </View>
                {state ? (
                  <View style={[styles.row, { gap: spacing.xxs }]}>
                    {row.state === 'live' ? (
                      <View style={[styles.dot, { backgroundColor: colors.danger }]} />
                    ) : null}
                    <AppText variant="caption" color={state.tone}>
                      {state.label}
                    </AppText>
                  </View>
                ) : null}
              </View>
              <AppText variant="title" weight="medium" color={tone}>
                {row.points === null ? '—' : formatPoints(row.points)}
              </AppText>
            </View>
          );
        })}
        {rows.length > SHOWN ? (
          <Pressable
            onPress={() => setExpanded((value) => !value)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.row,
              styles.more,
              {
                minHeight: minTouch,
                gap: spacing.xxs,
                borderTopColor: colors.border,
                backgroundColor: pressed ? colors.surfaceSecondary : 'transparent',
              },
            ]}>
            <AppText variant="label" weight="medium" color="primaryText">
              {expanded ? 'Mostrar menos' : `Mostrar todos (${rows.length})`}
            </AppText>
            <Feather
              name={expanded ? 'chevron-up' : 'chevron-down'}
              size={16}
              color={colors.primaryText}
            />
          </Pressable>
        ) : null}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1, gap: 2 },
  shrink: { flexShrink: 1 },
  position: { width: 36, height: 24, alignItems: 'center', justifyContent: 'center' },
  captain: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  more: { justifyContent: 'center', borderTopWidth: StyleSheet.hairlineWidth },
});
