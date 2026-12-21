import { Feather } from '@expo/vector-icons';
import { format } from 'date-fns';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LiveDot } from '@/components/contexts/live/LivePartialBar';
import { LiveRefreshBar } from '@/components/contexts/utils/LiveRefreshBar';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { useCountdown } from '@/hooks/useCountdown';
import useMarketStatus from '@/hooks/useMarketStatus';
import { useTokens } from '@/hooks/useTokens';
import type { FullClubInfo } from '@/models/Club';
import type { Palette } from '@/styles/tokens';

import type { TeamOverview } from '../hooks/useTeamOverview';
import type { MatchProgress, RoundPhase } from '../utils/dashboard';
import { LivePanel } from './LivePanel';
import { MarketPanel } from './MarketPanel';

const PHASE: Record<RoundPhase, { label: string; tone: keyof Palette }> = {
  open: { label: 'Mercado aberto', tone: 'success' },
  pre: { label: 'Aguardando os jogos', tone: 'warning' },
  live: { label: 'Ao vivo', tone: 'danger' },
  running: { label: 'Rodada em andamento', tone: 'warning' },
  finished: { label: 'Jogos encerrados', tone: 'infoText' },
  updating: { label: 'Rodada em consolidação', tone: 'infoText' },
};

type RoundHeroProps = {
  team: FullClubInfo;
  overview: TeamOverview;
  competition: string;
  phase: RoundPhase;
  progress: MatchProgress | null;
};

/**
 * Painel principal da Início. Mercado aberto ou antes dos jogos: o time e o dinheiro.
 * Com jogos começados: as parciais (pontos e patrimônio), com o indicador ao vivo só
 * enquanto alguma partida está em andamento.
 */
export function RoundHero({ team, overview, competition, phase, progress }: RoundHeroProps) {
  const { colors, radius, spacing } = useTokens();
  const { marketStatus, currentRoundInfo } = useMarketStatus();
  const isOpen = phase === 'open';
  const deadline =
    phase === 'open'
      ? currentRoundInfo?.fechamento.timestamp
      : phase === 'pre'
        ? (progress?.nextKickoff ?? undefined)
        : undefined;
  const countdown = useCountdown(deadline);
  if (!marketStatus) return null;

  const total = team.atletas?.length ?? 0;
  const escalated = total > 0;
  const round = marketStatus.rodada_atual;
  const lastRound = currentRoundInfo?.rodadaFinal;
  const roundLabel = `${isOpen ? 'Próxima: rodada' : 'Rodada'} ${round}${lastRound ? ` de ${lastRound}` : ''}`;
  const status =
    phase === 'pre' && !escalated
      ? { label: 'Mercado fechado', tone: 'warning' as const }
      : PHASE[phase];
  const updatedAt =
    (phase === 'live' || phase === 'running') && overview.live.updatedAt
      ? format(overview.live.updatedAt, 'HH:mm')
      : null;
  const aside = countdown.label
    ? { label: isOpen ? 'Fecha em' : '1º jogo em', value: countdown.label }
    : updatedAt
      ? { label: 'Atualizado', value: updatedAt }
      : null;

  return (
    <Pressable
      onPress={() => router.push(isOpen || phase === 'pre' ? '/(tabs)/team' : '/(tabs)/rodada')}
      accessibilityLabel={[
        `${competition}, ${roundLabel}`,
        status.label,
        aside ? `${aside.label} ${aside.value}` : null,
      ]
        .filter(Boolean)
        .join('. ')}
      accessibilityHint={
        isOpen || phase === 'pre' ? 'Abre o seu time' : 'Abre as parciais da rodada'
      }
      style={({ pressed }) => [
        {
          backgroundColor: colors.hero,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.md,
          opacity: pressed ? 0.92 : 1,
        },
      ]}>
      <View style={{ gap: spacing.xs }}>
        <View style={[styles.between, { gap: spacing.sm }]}>
          <View style={[styles.row, styles.shrink, { gap: spacing.xxs }]}>
            <Feather name="award" size={12} color={colors.onHeroMuted} />
            <AppText variant="caption" weight="medium" color="onHeroMuted" numberOfLines={1}>
              {competition.toUpperCase()}
            </AppText>
          </View>
          <AppText variant="caption" weight="medium" color="onHeroMuted">
            {roundLabel.toUpperCase()}
          </AppText>
        </View>

        <View style={[styles.between, { gap: spacing.sm }]}>
          <View style={[styles.row, styles.shrink, { gap: spacing.xs }]}>
            {phase === 'live' ? (
              <LiveDot color={colors[status.tone]} />
            ) : (
              <View style={[styles.dot, { backgroundColor: colors[status.tone] }]} />
            )}
            <AppText variant="heading" weight="bold" color="onHero" numberOfLines={1}>
              {status.label}
            </AppText>
          </View>
          {aside ? (
            <View style={styles.end}>
              <AppText variant="caption" color="onHeroMuted">
                {aside.label}
              </AppText>
              <AppText
                variant="title"
                weight="medium"
                color={countdown.isLastHour && isOpen ? 'dangerText' : 'onHero'}>
                {aside.value}
              </AppText>
            </View>
          ) : null}
        </View>

        {phase === 'live' ? <LiveRefreshBar /> : null}
      </View>

      {isOpen || phase === 'pre' ? (
        <MarketPanel overview={overview} total={total} locked={phase === 'pre'} />
      ) : (
        <LivePanel overview={overview} phase={phase} total={total} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  shrink: { flexShrink: 1 },
  end: { alignItems: 'flex-end' },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
