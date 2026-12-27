import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { Pressable } from '@/components/ui/Pressable';

import {
  COMPACT_AVATAR_SIZE,
  COMPACT_LABEL_HEIGHT,
  COMPACT_NAME_GAP,
  PLAYER_AVATAR_SIZE,
  PLAYER_LABEL_HEIGHT,
  PLAYER_SLOT_MAX_WIDTH,
} from '@/components/contexts/team/TeamPlayer/TeamPlayer';
import { AppText } from '@/components/ui/AppText';
import { MIN_TOUCH, useTokens } from '@/hooks/useTokens';
import { LineupPosition } from '@/models/Formations';

type AddPlayerButtonProps = {
  positionLineup: LineupPosition;
  onPurchasePlayerOnMarket: (player: LineupPosition) => void;
  isViewOnly?: boolean;
  width?: number;
  /** Mesmas medidas do jogador compacto */
  compact?: boolean;
};

const POSITION_NAMES: Record<string, string> = {
  GOL: 'goleiro',
  LAT: 'lateral',
  ZAG: 'zagueiro',
  MEI: 'meia',
  ATA: 'atacante',
  TEC: 'técnico',
};

export function AddPlayerButton({
  positionLineup,
  onPurchasePlayerOnMarket,
  isViewOnly = false,
  width = PLAYER_SLOT_MAX_WIDTH,
  compact = false,
}: AddPlayerButtonProps) {
  const { field } = useTokens();
  const abbr = positionLineup?.abbr ?? '';
  const positionName = POSITION_NAMES[abbr.toUpperCase()] ?? abbr;

  return (
    <Pressable
      disabled={isViewOnly}
      onPress={() => onPurchasePlayerOnMarket(positionLineup)}
      accessibilityRole="button"
      accessibilityLabel={
        isViewOnly ? `Vaga de ${positionName} vazia` : `Adicionar ${positionName}`
      }
      accessibilityHint={isViewOnly ? undefined : 'Abre o mercado nesta posição'}
      style={({ pressed }) => [
        styles.slot,
        compact && styles.slotCompact,
        { width, minHeight: MIN_TOUCH, opacity: pressed ? 0.7 : 1 },
      ]}>
      {/* Reserva o espaço da etiqueta do jogador para as vagas alinharem com os avatares */}
      <View style={{ height: compact ? COMPACT_LABEL_HEIGHT : PLAYER_LABEL_HEIGHT }} />

      <View
        style={[
          styles.circle,
          compact && styles.circleCompact,
          { backgroundColor: field.slotBg, borderColor: field.slotRing },
        ]}>
        <Feather
          name="plus"
          size={18}
          color={field.slotIcon}
          style={isViewOnly ? { opacity: 0.6 } : undefined}
        />
      </View>

      <View
        style={[
          styles.name,
          compact && styles.nameCompact,
          { backgroundColor: field.chipBg },
        ]}>
        <AppText
          variant="caption"
          weight="medium"
          color={field.chipText}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}>
          {abbr.toUpperCase()}
        </AppText>
      </View>
    </Pressable>
  );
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
  circle: {
    width: PLAYER_AVATAR_SIZE,
    height: PLAYER_AVATAR_SIZE,
    borderRadius: PLAYER_AVATAR_SIZE / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleCompact: {
    width: COMPACT_AVATAR_SIZE,
    height: COMPACT_AVATAR_SIZE,
    borderRadius: COMPACT_AVATAR_SIZE / 2,
  },
  nameCompact: {
    marginTop: COMPACT_NAME_GAP,
  },
  name: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
});
