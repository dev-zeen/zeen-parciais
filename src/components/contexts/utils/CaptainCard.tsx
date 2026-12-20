import { Feather } from '@expo/vector-icons';
import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { getClubShield } from '@/constants/ClubShields';
import useMarketStatus from '@/hooks/useMarketStatus';
import useMyClub from '@/hooks/useMyClub';
import { useTokens } from '@/hooks/useTokens';
import { useGetMarket } from '@/queries/market.query';
import { useGetPositions } from '@/queries/players.query';
import { useGetScoredPlayers } from '@/queries/stats.query';
import { numberToString } from '@/utils/parseTo';
import { CAPTAIN_MULTIPLIER } from '@/utils/scoring';

const PHOTO = 52;

export function CaptainCard() {
  const { colors, radius, spacing } = useTokens();
  const { isMarketClose } = useMarketStatus();
  const { captain } = useMyClub();
  const { data: playerStats } = useGetScoredPlayers(isMarketClose);
  const { data: market } = useGetMarket();
  const { data: positions } = useGetPositions();

  if (!captain) {
    return (
      <Card
        padding={spacing.md}
        style={[styles.row, { borderRadius: radius.lg, gap: spacing.sm }]}
        accessible
        accessibilityLabel="Sem capitão. Escolha um capitão para dobrar os pontos dele.">
        <View style={[styles.icon, { backgroundColor: colors.warningSubtle }]}>
          <Feather name="alert-circle" size={18} color={colors.warningText} />
        </View>
        <View style={styles.flex}>
          <AppText variant="body" weight="medium">
            Sem capitão
          </AppText>
          <AppText variant="label" color="textSecondary">
            Escolha um capitão no seu time: os pontos dele valem em dobro.
          </AppText>
        </View>
      </Card>
    );
  }

  const position = positions?.[String(captain.posicao_id)];
  const club =
    market?.clubes?.[String(captain.clube_id)] ?? playerStats?.clubes?.[String(captain.clube_id)];
  const score = playerStats?.atletas?.[String(captain.atleta_id)]?.pontuacao;
  const captainScore = score ? score * CAPTAIN_MULTIPLIER : 0;
  const showScore = isMarketClose && score !== undefined;
  const shield = club?.escudos?.['30x30'];
  const details = [position?.abreviacao?.toUpperCase(), club?.nome_fantasia]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card
      padding={spacing.md}
      style={[styles.row, { borderRadius: radius.lg, gap: spacing.sm }]}
      accessible
      accessibilityLabel={`Capitão: ${captain.apelido}${details ? `, ${details}` : ''}${showScore ? `, ${numberToString(captainScore)} pontos` : ''}`}>
      <View>
        <Image
          source={{ uri: captain.foto?.replace('FORMATO', '220x220') }}
          style={[
            styles.photo,
            { backgroundColor: colors.surfaceSecondary, borderColor: colors.primary },
          ]}
          alt={captain.apelido}
        />
        <View
          style={[
            styles.armband,
            { backgroundColor: colors.primary, borderColor: colors.surface },
          ]}>
          <AppText variant="caption" weight="medium" color="primaryForeground">
            C
          </AppText>
        </View>
      </View>
      <View style={styles.flex}>
        <AppText variant="caption" weight="medium" color="textSecondary">
          CAPITÃO
        </AppText>
        <AppText variant="title" weight="medium" numberOfLines={1}>
          {captain.apelido}
        </AppText>
        <View style={[styles.row, { gap: spacing.xxs }]}>
          {shield ? (
            <Image source={getClubShield(shield)} style={styles.shield} alt={club?.nome_fantasia} />
          ) : null}
          <AppText variant="label" color="textSecondary" numberOfLines={1} style={styles.flex}>
            {details}
          </AppText>
        </View>
      </View>
      {showScore ? (
        <View style={styles.end}>
          <AppText
            variant="title"
            weight="medium"
            color={
              captainScore > 0 ? 'successText' : captainScore < 0 ? 'dangerText' : 'textSecondary'
            }>
            {numberToString(captainScore)}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {numberToString(score)} × {CAPTAIN_MULTIPLIER}
          </AppText>
        </View>
      ) : (
        <Badge label={`x${CAPTAIN_MULTIPLIER}`} tone="primary" />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  end: { alignItems: 'flex-end' },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  photo: { width: PHOTO, height: PHOTO, borderRadius: PHOTO / 2, borderWidth: 2 },
  armband: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shield: { width: 16, height: 16 },
});
