import { Feather } from '@expo/vector-icons';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useRouter } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';

import { Pressable } from '@/components/ui/Pressable';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { getClubShield } from '@/constants/ClubShields';
import { useTokens } from '@/hooks/useTokens';
import { Club } from '@/models/Club';
import { Match } from '@/models/Matches';
import { FullPlayer } from '@/models/Stats';
import { useGetScoredPlayers } from '@/queries/stats.query';
import { onGetPartialScoreTeamByMatch } from '@/utils/match';
import { numberToString } from '@/utils/parseTo';

interface MatchCardProps {
  match: Match;
  players?: FullPlayer[];
  homeClub?: Club;
  awayClub?: Club;
  isDisabled?: boolean;
}

/**
 * Card de partida. Placar no centro, clubes dos lados com a parcial somada dos jogadores
 * de cada um; status (ao vivo, encerrada, não vale pontos) no topo.
 */
export function MatchCard({
  match,
  players,
  homeClub,
  awayClub,
  isDisabled = false,
}: MatchCardProps) {
  const router = useRouter();
  const { colors, spacing, radius } = useTokens();
  const { data: playerStats } = useGetScoredPlayers();

  const hasStarted = match.status_transmissao_tr !== 'CRIADA';
  const showTeamScore = !!playerStats && hasStarted && match.valida;
  const isLive = match.status_transmissao_tr === 'EM_ANDAMENTO';

  const side = (club: Club | undefined, clubId: number, rank: number) => ({
    club,
    rank,
    partial:
      showTeamScore && playerStats && club?.id
        ? onGetPartialScoreTeamByMatch(Number(club.id), playerStats)
        : undefined,
    mine: players?.filter((player) => player.clube_id === clubId).length ?? 0,
  });

  const home = side(homeClub, match.clube_casa_id, match.clube_casa_posicao);
  const away = side(awayClub, match.clube_visitante_id, match.clube_visitante_posicao);

  const kickoff = new Date(match.partida_data);
  const date = format(kickoff, "EEE, dd/MM '·' HH:mm", { locale: ptBR });
  const day = format(kickoff, 'EEE, dd/MM', { locale: ptBR });
  const hour = format(kickoff, 'HH:mm');
  // Sem placar oficial ainda (jogo futuro): só o "×", sem traços.
  const hasScore = match.placar_oficial_mandante != null && match.placar_oficial_visitante != null;
  const score = hasScore
    ? `${match.placar_oficial_mandante} × ${match.placar_oficial_visitante}`
    : '×';

  const onPress = () => {
    const payload = {
      ...match,
      transmissao: '',
      home: match.clube_casa_id,
      away: match.clube_visitante_id,
    };
    router.push(`/rodada/matches/${JSON.stringify(payload)}`);
  };

  return (
    <Pressable
      disabled={isDisabled}
      onPress={onPress}
      accessibilityRole={isDisabled ? undefined : 'button'}
      accessibilityLabel={`${homeClub?.nome ?? ''} ${hasScore ? score.replace('×', 'a') : 'contra'} ${
        awayClub?.nome ?? ''
      }, ${date}${match.valida ? '' : ', não vale pontos'}`}
      accessibilityHint={isDisabled ? undefined : 'Abre os jogadores da partida'}
      android_ripple={{ color: colors.border, foreground: true }}
      style={({ pressed }) => [
        styles.card,
        {
          gap: spacing.sm,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          opacity: pressed ? 0.8 : 1,
        },
      ]}>
      <View style={styles.header}>
        <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.flex}>
          {day}
          {match.local ? ` · ${match.local}` : ''}
        </AppText>
        {!match.valida ? <Badge label="Não vale pontos" tone="danger" /> : null}
        {isLive ? (
          <View style={styles.live}>
            <View style={[styles.liveDot, { backgroundColor: colors.danger }]} />
            <AppText variant="caption" weight="medium" color="dangerText">
              Ao vivo
            </AppText>
          </View>
        ) : null}
        {match.valida && match.status_transmissao_tr === 'ENCERRADA' ? (
          <AppText variant="caption" weight="medium" color="textSecondary">
            Encerrado
          </AppText>
        ) : null}
      </View>

      <View style={styles.row}>
        <Team {...home} align="left" />
        <View style={styles.center}>
          {hasScore ? (
            <AppText variant="display" weight="bold">
              {score}
            </AppText>
          ) : (
            <AppText variant="title" weight="medium" color="textSecondary">
              {hour}
            </AppText>
          )}
        </View>
        <Team {...away} align="right" />
      </View>
    </Pressable>
  );
}

function Team({
  club,
  rank,
  partial,
  mine,
  align,
}: {
  club?: Club;
  rank: number;
  partial?: number;
  mine: number;
  align: 'left' | 'right';
}) {
  const { colors } = useTokens();
  const alignItems = align === 'left' ? 'flex-start' : 'flex-end';

  return (
    <View style={[styles.team, { alignItems }]}>
      <View style={[styles.teamName, { flexDirection: align === 'left' ? 'row' : 'row-reverse' }]}>
        <Image
          source={getClubShield(club?.escudos?.['60x60'])}
          style={styles.shield}
          accessibilityIgnoresInvertColors
        />
        <View style={{ alignItems }}>
          <AppText variant="title" weight="medium">
            {club?.abreviacao}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {rank}º
          </AppText>
        </View>
      </View>
      {partial != null ? (
        <AppText
          variant="label"
          weight="medium"
          color={partial > 0 ? 'successText' : partial < 0 ? 'dangerText' : 'textSecondary'}>
          {numberToString(partial)} pts
        </AppText>
      ) : null}
      {mine > 0 ? (
        <View style={[styles.mine, { backgroundColor: colors.primarySubtle }]}>
          <Feather name="user" size={10} color={colors.primaryText} />
          <AppText variant="caption" weight="medium" color="primaryText">
            {mine} no seu time
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  flex: {
    flex: 1,
  },
  live: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  center: {
    minWidth: 72,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  team: {
    flex: 1,
    gap: 4,
  },
  teamName: {
    alignItems: 'center',
    gap: 8,
  },
  shield: {
    width: 32,
    height: 32,
  },
  mine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
});
