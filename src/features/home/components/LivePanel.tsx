import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';

import type { TeamOverview } from '../hooks/useTeamOverview';
import type { RoundPhase } from '../utils/dashboard';
import { formatMoney, formatPoints, formatSignedMoney } from '../utils/format';
import { HeroStat, HeroStatsRow, HeroVariation } from './HeroParts';

const SCORE_LABEL: Partial<Record<RoundPhase, string>> = {
  live: 'Parcial ao vivo',
  running: 'Parcial na rodada',
  finished: 'Pontuação parcial final',
  updating: 'Pontuação parcial final',
};

type LivePanelProps = { overview: TeamOverview; phase: RoundPhase; total: number };

/**
 * Mercado fechado com jogos começados: pontos e dinheiro da rodada lado a lado. Tudo é
 * parcial até a rodada ser consolidada; o patrimônio aparece como projeção.
 */
export function LivePanel({ overview, phase, total }: LivePanelProps) {
  const { colors, spacing } = useTokens();
  const { live, market, lastClosedRound, rank, rankChange } = overview;
  const escalated = total > 0;
  const ended = phase === 'finished' || phase === 'updating';
  const vsLast = ended && lastClosedRound ? live.score - lastClosedRound.pontos : null;
  const valorizationTone =
    live.valorization > 0 ? 'successText' : live.valorization < 0 ? 'dangerText' : 'onHero';
  const pending = Math.max(total - live.played, 0);

  if (!escalated) {
    return (
      <View style={{ gap: spacing.xxs }}>
        <AppText variant="display" weight="bold" color="onHero">
          —
        </AppText>
        <AppText variant="label" color="onHeroMuted">
          Sem escalação nesta rodada. Volte quando o mercado abrir.
        </AppText>
      </View>
    );
  }

  return (
    <>
      <View
        accessible
        accessibilityLabel={`${SCORE_LABEL[phase]}: ${formatPoints(live.score)} pontos. ${live.played} jogadores já entraram em campo, ${pending} a jogar.`}>
        <AppText variant="caption" weight="medium" color="onHeroMuted">
          {(SCORE_LABEL[phase] ?? 'Parcial').toUpperCase()}
        </AppText>
        <View style={[styles.row, { gap: spacing.xxs, alignItems: 'baseline' }]}>
          <AppText variant="display" weight="bold" color="onHero">
            {formatPoints(live.score)}
          </AppText>
          <AppText variant="label" weight="medium" color="onHeroMuted">
            pts
          </AppText>
        </View>
        {ended ? (
          <View style={[styles.row, { gap: spacing.xs, flexWrap: 'wrap' }]}>
            {vsLast !== null && lastClosedRound ? (
              <HeroVariation
                value={vsLast}
                text={`${formatPoints(Math.abs(vsLast))} vs rodada ${lastClosedRound.rodada_id}`}
              />
            ) : null}
            <AppText variant="label" color="onHeroMuted">
              Oficial após a consolidação da rodada
            </AppText>
          </View>
        ) : (
          <AppText variant="label" color="onHeroMuted">
            {live.played} já entraram em campo · {pending} a jogar
          </AppText>
        )}
      </View>

      <View
        accessible
        accessibilityLabel={`Patrimônio projetado: ${formatMoney(live.patrimony)}. Valorização parcial ${formatSignedMoney(live.valorization)} sobre ${formatMoney(market.patrimony)} antes da rodada.`}
        style={[styles.money, { borderTopColor: colors.heroChip, paddingTop: spacing.sm }]}>
        <AppText variant="caption" weight="medium" color="onHeroMuted">
          PATRIMÔNIO PROJETADO
        </AppText>
        <View style={[styles.row, { gap: spacing.xs, alignItems: 'baseline', flexWrap: 'wrap' }]}>
          <AppText variant="display" weight="bold" color="onHero">
            {formatMoney(live.patrimony)}
          </AppText>
          <AppText variant="title" weight="medium" color={valorizationTone}>
            {formatSignedMoney(live.valorization)}
          </AppText>
        </View>
        <AppText variant="label" color="onHeroMuted">
          {formatMoney(market.patrimony)} antes da rodada · valorização parcial
        </AppText>
      </View>

      <HeroStatsRow>
        <HeroStat label="Temporada com parcial">
          <AppText variant="body" weight="medium" color="onHero" numberOfLines={1}>
            {formatPoints(live.championshipPoints)} pts
          </AppText>
        </HeroStat>
        <HeroStat label="Ranking geral" divided>
          <View style={[styles.row, { gap: spacing.xxs }]}>
            <AppText variant="body" weight="medium" color="onHero" numberOfLines={1}>
              {rank ? `${rank.toLocaleString('pt-BR')}º` : '—'}
            </AppText>
            <HeroVariation value={rankChange} text={Math.abs(rankChange).toLocaleString('pt-BR')} />
          </View>
          <AppText variant="caption" color="onHeroMuted" numberOfLines={1}>
            até a última rodada
          </AppText>
        </HeroStat>
      </HeroStatsRow>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  money: { borderTopWidth: StyleSheet.hairlineWidth },
});
