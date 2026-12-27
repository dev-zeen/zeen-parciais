import { Feather } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Pressable } from '@/components/ui/Pressable';

import {
  ValorizationLabel,
  valorizationToSpeech,
} from '@/components/contexts/players/ValorizationLabel';
import { AppText } from '@/components/ui/AppText';
import { getClubShield } from '@/constants/ClubShields';
import { ENUM_STATUS_MARKET_PLAYER, OBJECT_STATUS_MARKET_PLAYER } from '@/constants/StatusPlayer';
import useMarketStatus from '@/hooks/useMarketStatus';
import { MIN_TOUCH, useTokens } from '@/hooks/useTokens';
import { LineupPlayer } from '@/models/Formations';
import { FullPlayer } from '@/models/Stats';
import type { FieldStat } from '@/store/useTeamLineupStore';
import { radius } from '@/styles/tokens';
import type { PlayerInsight } from '@/utils/insights';
import { numberToString } from '@/utils/parseTo';
import { CAPTAIN_MULTIPLIER } from '@/utils/scoring';

export const PLAYER_SLOT_MAX_WIDTH = 76;
export const PLAYER_AVATAR_SIZE = 44;
/** Altura reservada para a etiqueta acima do avatar; a vaga vazia usa o mesmo valor para alinhar. */
export const PLAYER_LABEL_HEIGHT = 20;
/** Altura da linha da valorização parcial, reservada mesmo para quem ainda não jogou. */
export const PLAYER_VALORIZATION_HEIGHT = 16;
/** Medidas do jogador compacto: no banco e no campinho com a linha da valorização. */
export const COMPACT_AVATAR_SIZE = 34;
export const COMPACT_LABEL_HEIGHT = 18;
/** Respiro entre a foto e o nome, somado ao espaço entre as linhas. */
export const COMPACT_NAME_GAP = 3;
/** No campinho com valorização não sobra altura: o nome encosta na foto. */
const FIELD_NAME_OVERLAP = 4;
/** Altura de um jogador no campinho, com ou sem a linha da valorização. */
export const PLAYER_SLOT_HEIGHT = 84;

type TeamPlayerProps = {
  player?: LineupPlayer | FullPlayer;
  isCaptain?: boolean;
  isViceCaptain?: boolean;
  isPlayed?: boolean;
  /**
   * Pontuação ao vivo vinda da consulta de parciais. A escalação guarda uma cópia do
   * jogador feita ao montar o time, então sem isto o número ficaria parado até atualizar.
   */
  livePoints?: number;
  /** Mostra a linha da valorização parcial (campinho com o mercado fechado) */
  showValorization?: boolean;
  /** Variação parcial do preço; vazia enquanto o jogador não entra em campo */
  valorization?: number;
  isReplaced?: boolean;
  isEnteredInMatch?: boolean;
  isReservePlayer?: boolean;
  /** Avatar menor e menos espaço entre as linhas */
  compact?: boolean;
  /** Reserva de luxo: selo "L" no avatar */
  isLuxuryReserve?: boolean;
  isViewOnly: boolean;
  round?: number;
  width?: number;
  /** Dado exibido na etiqueta com o mercado aberto */
  fieldStat?: FieldStat;
  insight?: PlayerInsight;
  onPress?: (player: LineupPlayer | FullPlayer) => void;
};

export function TeamPlayer({
  player,
  isCaptain,
  isViceCaptain,
  isPlayed,
  livePoints,
  showValorization = false,
  valorization,
  isReplaced,
  isEnteredInMatch,
  isReservePlayer = false,
  compact = false,
  isLuxuryReserve = false,
  isViewOnly = false,
  round,
  width = PLAYER_SLOT_MAX_WIDTH,
  fieldStat = 'price',
  insight,
  onPress,
}: TeamPlayerProps) {
  const { colors, field } = useTokens();
  const { isMarketClose, isSeasonOver, marketStatus } = useMarketStatus();

  const showScore = isMarketClose || isViewOnly;
  const isCompact = compact || showValorization;

  const scoreLabel = useMemo(() => {
    if (isReplaced) return '-';

    const multiplier = isCaptain ? CAPTAIN_MULTIPLIER : 1;

    // Com a temporada encerrada, a rodada atual já terminou: mostra a pontuação final.
    if (round === marketStatus?.rodada_atual && !isSeasonOver) {
      if (!isMarketClose || !isPlayed) return '-';
      const points = livePoints ?? (player as LineupPlayer)?.pontuacao ?? 0;
      return numberToString(points * multiplier);
    }

    const points = player?.pontos_num;
    if (points === null) return '-';
    const score = (points ?? 0) * multiplier;
    return isNaN(score) ? '-' : numberToString(score);
  }, [
    isCaptain,
    isMarketClose,
    isPlayed,
    isReplaced,
    isSeasonOver,
    livePoints,
    marketStatus?.rodada_atual,
    player,
    round,
  ]);

  const statLabel = useMemo(() => {
    switch (fieldStat) {
      case 'average':
        return numberToString(player?.media_num);
      case 'min':
        return insight?.minToValorize != null ? numberToString(insight.minToValorize) : '-';
      case 'match':
        if (!insight?.match) return '-';
        return insight.match.isHome ? 'Casa' : 'Fora';
      default:
        return `Z$ ${numberToString(player?.preco_num)}`;
    }
  }, [fieldStat, insight, player?.media_num, player?.preco_num]);

  if (!player) return null;

  const status = OBJECT_STATUS_MARKET_PLAYER[player.status_id];
  const isUnlikely = player.status_id !== ENUM_STATUS_MARKET_PLAYER.PROVAVEL;
  const isDimmed = isReplaced || (isReservePlayer && !isEnteredInMatch && isMarketClose);
  const label = showScore ? scoreLabel : statLabel;
  const opponent = !showScore && fieldStat === 'match' ? insight?.match?.opponent : undefined;
  const opponentShield = getClubShield(opponent?.escudos?.['30x30']);

  const accessibilityLabel = [
    player.apelido,
    isCaptain ? 'capitão' : null,
    isViceCaptain ? 'vice-capitão' : null,
    isLuxuryReserve ? 'reserva de luxo' : null,
    !isViewOnly && status ? status.name : null,
    showScore ? `pontuação ${label}` : accessibleStat(fieldStat, label, insight),
    showValorization && valorization != null ? valorizationToSpeech(valorization) : null,
    isReplaced ? 'substituído' : null,
    isEnteredInMatch ? 'entrou na partida' : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      onPress={() => onPress?.(player)}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Abre a ficha do jogador"
      style={({ pressed }) => [
        styles.slot,
        isCompact && styles.slotCompact,
        { width, minHeight: MIN_TOUCH, opacity: isDimmed ? 0.6 : pressed ? 0.7 : 1 },
      ]}>
      <View
        style={[
          styles.label,
          isCompact && styles.labelCompact,
          { backgroundColor: field.chipBg, borderColor: field.chipBorder, maxWidth: width - 2 },
        ]}>
        {opponentShield ? (
          <Image source={opponentShield} style={styles.shield} accessible={false} />
        ) : null}
        <AppText
          variant="caption"
          weight="medium"
          color={field.chipText}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}>
          {label}
        </AppText>
      </View>

      <View>
        <Image
          source={{ uri: player.foto?.replace('FORMATO', '220x220') }}
          style={[
            styles.avatar,
            isCompact && styles.avatarCompact,
            {
              borderColor: isUnlikely && !isViewOnly ? colors.danger : field.slotBorder,
              backgroundColor: field.chipBg,
            },
          ]}
          accessible={false}
        />

        {isCaptain || isViceCaptain ? (
          <View style={[styles.badge, styles.badgeTopLeft, { backgroundColor: colors.primary }]}>
            <AppText
              variant="caption"
              weight="bold"
              color="primaryForeground"
              maxFontSizeMultiplier={1}>
              {isCaptain ? 'C' : 'V'}
            </AppText>
          </View>
        ) : isLuxuryReserve ? (
          <View style={[styles.badge, styles.badgeTopLeft, { backgroundColor: colors.secondary }]}>
            <Feather name="star" size={11} color={colors.secondaryForeground} />
          </View>
        ) : null}

        {!isViewOnly && status ? (
          <View
            style={[
              styles.badge,
              styles.badgeBottomRight,
              showValorization && styles.badgeRaised,
              { backgroundColor: status.background },
            ]}>
            <Feather
              name={status.icon as keyof typeof Feather.glyphMap}
              color={status.color}
              size={12}
            />
          </View>
        ) : null}

        {isReplaced || isEnteredInMatch ? (
          <View
            style={[
              styles.badge,
              styles.badgeBottomLeft,
              showValorization && styles.badgeRaised,
              { backgroundColor: isReplaced ? colors.danger : colors.success },
            ]}>
            <Feather
              name={isReplaced ? 'arrow-down' : 'arrow-up'}
              color={isReplaced ? colors.dangerForeground : colors.successForeground}
              size={12}
            />
          </View>
        ) : null}
      </View>

      <View
        style={[
          styles.name,
          compact && styles.nameCompact,
          showValorization && styles.nameOverlap,
          { backgroundColor: field.chipBg, maxWidth: width - 2 },
        ]}>
        <AppText
          variant="caption"
          weight="medium"
          color={field.chipText}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}>
          {player.apelido_abreviado}
        </AppText>
      </View>

      {showValorization ? (
        <View style={styles.valorizationRow}>
          {valorization != null ? (
            <View style={[styles.name, { backgroundColor: field.chipBg, maxWidth: width - 2 }]}>
              <ValorizationLabel value={valorization} variant="caption" onField />
            </View>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

function accessibleStat(fieldStat: FieldStat, label: string, insight?: PlayerInsight) {
  switch (fieldStat) {
    case 'average':
      return `média ${label}`;
    case 'min':
      return `mínimo para valorizar ${label}`;
    case 'match':
      if (!insight?.match) return 'sem jogo na rodada';
      return `joga ${insight.match.isHome ? 'em casa' : 'fora'} contra ${
        insight.match.opponent?.nome ?? 'adversário'
      }`;
    default:
      return `preço ${label}`;
  }
}

const styles = StyleSheet.create({
  slot: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  slotCompact: {
    gap: 1,
  },
  label: {
    minHeight: PLAYER_LABEL_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 5,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  shield: {
    width: 14,
    height: 14,
  },
  avatar: {
    width: PLAYER_AVATAR_SIZE,
    height: PLAYER_AVATAR_SIZE,
    borderRadius: PLAYER_AVATAR_SIZE / 2,
    borderWidth: 2,
  },
  labelCompact: {
    minHeight: COMPACT_LABEL_HEIGHT,
  },
  nameCompact: {
    marginTop: COMPACT_NAME_GAP,
  },
  nameOverlap: {
    marginTop: -FIELD_NAME_OVERLAP,
  },
  avatarCompact: {
    width: COMPACT_AVATAR_SIZE,
    height: COMPACT_AVATAR_SIZE,
    borderRadius: COMPACT_AVATAR_SIZE / 2,
  },
  badge: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTopLeft: {
    top: -3,
    left: -5,
  },
  badgeBottomRight: {
    bottom: -3,
    right: -5,
  },
  badgeBottomLeft: {
    bottom: -3,
    left: -5,
  },
  badgeRaised: {
    bottom: FIELD_NAME_OVERLAP - 1,
  },
  valorizationRow: {
    minHeight: PLAYER_VALORIZATION_HEIGHT,
    justifyContent: 'center',
  },
  name: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
});
