import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { FORMATIONS, LINEUPS_DEFAULT_OBJECT } from '@/constants/Formations';
import { useTokens } from '@/hooks/useTokens';

import type { TeamOverview } from '../hooks/useTeamOverview';
import { formatMoney, formatPoints, formatSignedMoney } from '../utils/format';
import { HeroStat, HeroStatsRow, HeroTile, HeroVariation } from './HeroParts';

type MarketPanelProps = {
  overview: TeamOverview;
  /** Atletas escalados */
  total: number;
  /** Mercado fechado antes dos jogos: escalação travada, sem saldo para gastar */
  locked?: boolean;
};

/** Mercado aberto (e antes dos jogos): o time e o dinheiro para a rodada. */
export function MarketPanel({ overview, total, locked }: MarketPanelProps) {
  const { spacing } = useTokens();
  const { market, lastClosedRound, championshipPoints, rank, rankChange, myClub } = overview;
  const formation = (LINEUPS_DEFAULT_OBJECT as Record<number, string>)[myClub?.esquema_id ?? 4];
  const required = FORMATIONS[formation]?.starting.length ?? 12;

  return (
    <>
      <View style={{ gap: spacing.sm }}>
        <View
          accessible
          accessibilityLabel={`Patrimônio: ${formatMoney(market.patrimony)}${market.variation ? `, ${formatSignedMoney(market.variation)} na última rodada` : ''}`}>
          <AppText variant="caption" weight="medium" color="onHeroMuted">
            PATRIMÔNIO
          </AppText>
          <AppText variant="display" weight="bold" color="onHero">
            {formatMoney(market.patrimony)}
          </AppText>
          <HeroVariation
            value={market.variation}
            text={`${formatMoney(Math.abs(market.variation))} na última rodada`}
          />
        </View>

        <View style={[styles.row, { gap: spacing.xs }]}>
          <HeroTile label="Preço do time">
            <AppText variant="body" weight="medium" color="onHero" numberOfLines={1}>
              {total > 0 ? formatMoney(market.lineupCost) : '—'}
            </AppText>
          </HeroTile>
          {locked ? null : (
            <HeroTile label="Saldo">
              <AppText variant="body" weight="medium" color="onHero" numberOfLines={1}>
                {formatMoney(market.balance)}
              </AppText>
            </HeroTile>
          )}
          <HeroTile label="Escalados">
            <AppText variant="body" weight="medium" color="onHero" numberOfLines={1}>
              {Math.min(total, required)}/{required}
            </AppText>
          </HeroTile>
        </View>
      </View>

      <HeroStatsRow>
        <HeroStat label={lastClosedRound ? `Rodada ${lastClosedRound.rodada_id}` : 'Última rodada'}>
          <AppText variant="body" weight="medium" color="onHero" numberOfLines={1}>
            {lastClosedRound ? `${formatPoints(lastClosedRound.pontos)} pts` : '—'}
          </AppText>
        </HeroStat>
        <HeroStat label="Temporada" divided>
          <AppText variant="body" weight="medium" color="onHero" numberOfLines={1}>
            {formatPoints(championshipPoints)} pts
          </AppText>
        </HeroStat>
        <HeroStat label="Ranking" divided>
          <View style={[styles.row, { gap: spacing.xxs }]}>
            <AppText variant="body" weight="medium" color="onHero" numberOfLines={1}>
              {rank ? `${rank.toLocaleString('pt-BR')}º` : '—'}
            </AppText>
            <HeroVariation value={rankChange} text={Math.abs(rankChange).toLocaleString('pt-BR')} />
          </View>
        </HeroStat>
      </HeroStatsRow>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
