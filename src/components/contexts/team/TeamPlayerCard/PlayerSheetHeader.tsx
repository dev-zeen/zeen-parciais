import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge, BadgeTone } from '@/components/ui/Badge';
import { getClubShield } from '@/constants/ClubShields';
import { ENUM_STATUS_MARKET_PLAYER, OBJECT_STATUS_MARKET_PLAYER } from '@/constants/StatusPlayer';
import { useTokens } from '@/hooks/useTokens';

export type PlayerRole = 'captain' | 'vice' | 'luxury' | 'reserve' | 'starter' | null;

type PlayerSheetHeaderProps = {
  nickname: string;
  fullName?: string;
  photoUrl?: string;
  positionName?: string;
  clubName?: string;
  clubShieldUrl?: string;
  statusId: number;
  role: PlayerRole;
};

const STATUS_TONE: Record<number, BadgeTone> = {
  [ENUM_STATUS_MARKET_PLAYER.PROVAVEL]: 'success',
  [ENUM_STATUS_MARKET_PLAYER.DUVIDA]: 'warning',
  [ENUM_STATUS_MARKET_PLAYER.SUSPENSO]: 'danger',
  [ENUM_STATUS_MARKET_PLAYER.CONTUNDIDO]: 'danger',
  [ENUM_STATUS_MARKET_PLAYER.NULO]: 'danger',
};

const ROLE_BADGE: Record<Exclude<PlayerRole, null>, { label: string; tone: BadgeTone }> = {
  captain: { label: 'Capitão', tone: 'primary' },
  vice: { label: 'Vice-capitão', tone: 'primary' },
  luxury: { label: 'Reserva de luxo', tone: 'secondary' },
  reserve: { label: 'Reserva', tone: 'neutral' },
  starter: { label: 'Titular', tone: 'neutral' },
};

const PHOTO_SIZE = 60;
const SHIELD_SIZE = 18;
const SHIELD_PLATE_SIZE = 28;

/** Identificação do atleta: foto com escudo, nome, posição, clube, status e papel no time. */
export function PlayerSheetHeader({
  nickname,
  fullName,
  photoUrl,
  positionName,
  clubName,
  clubShieldUrl,
  statusId,
  role,
}: PlayerSheetHeaderProps) {
  const { colors, field, spacing } = useTokens();
  const status = OBJECT_STATUS_MARKET_PLAYER[statusId];
  const shield = getClubShield(clubShieldUrl);
  const subtitle = [positionName, clubName].filter(Boolean).join(' · ');
  const showFullName = !!fullName && fullName.trim() !== nickname.trim();

  return (
    <View style={[styles.container, { paddingHorizontal: spacing.md, gap: spacing.sm }]}>
      <View style={styles.photoWrap}>
        <Image
          source={photoUrl ? { uri: photoUrl } : undefined}
          style={[styles.photo, { backgroundColor: colors.surfaceSecondary }]}
          accessible={false}
        />
        {shield ? (
          <View
            style={[
              styles.shieldWrap,
              { backgroundColor: field.chipBg, borderColor: colors.background },
            ]}>
            <Image source={shield} style={styles.shield} accessible={false} />
          </View>
        ) : null}
      </View>

      <View style={styles.info}>
        <AppText variant="heading" weight="bold" numberOfLines={1} accessibilityRole="header">
          {nickname}
        </AppText>
        {showFullName ? (
          <AppText variant="label" color="textSecondary" numberOfLines={1}>
            {fullName}
          </AppText>
        ) : null}
        {subtitle ? (
          <AppText variant="label" weight="medium" color="textSecondary" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
        {status || role ? (
          <View style={[styles.badges, { marginTop: spacing.xxs }]}>
            {status ? (
              <Badge label={status.name} tone={STATUS_TONE[statusId] ?? 'neutral'} />
            ) : null}
            {role ? <Badge label={ROLE_BADGE[role].label} tone={ROLE_BADGE[role].tone} /> : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 4,
    paddingBottom: 12,
  },
  photoWrap: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
  },
  photo: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: PHOTO_SIZE / 2,
  },
  shieldWrap: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: SHIELD_PLATE_SIZE,
    height: SHIELD_PLATE_SIZE,
    borderRadius: SHIELD_PLATE_SIZE / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shield: {
    width: SHIELD_SIZE,
    height: SHIELD_SIZE,
    resizeMode: 'contain',
  },
  info: {
    flex: 1,
    gap: 1,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
});
