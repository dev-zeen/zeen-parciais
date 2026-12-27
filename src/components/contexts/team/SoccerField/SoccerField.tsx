import { useCallback, useMemo, useRef, useState } from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';

import footballField from '@/assets/images/field.png';
import { AddPlayerButton } from '@/components/contexts/team/AddPlayerButton';
import { PlayerSheet, PlayerSheetRef } from '@/components/contexts/team/PlayerSheet';
import {
  PLAYER_SLOT_HEIGHT,
  PLAYER_SLOT_MAX_WIDTH,
  TeamPlayer,
} from '@/components/contexts/team/TeamPlayer/TeamPlayer';
import { Positions, Zone } from '@/constants/Formations';
import { usePlayerInsights } from '@/hooks/usePlayerInsights';
import useMarketStatus from '@/hooks/useMarketStatus';
import usePlayerStats from '@/hooks/usePlayerStats';
import useValorization from '@/hooks/useValorization';
import { Substitutions } from '@/models/Club';
import { LineupPlayer, LineupPlayers, LineupPosition } from '@/models/Formations';
import { FullPlayer } from '@/models/Stats';
import type { FieldStat } from '@/store/useTeamLineupStore';
import { radius } from '@/styles/tokens';

/** Perto da proporção da imagem do campo (1,02), para o desenho não ficar esticado. */
const FIELD_ASPECT = 1.1;
const FIELD_ROWS = 4;
const FIELD_PADDING_TOP_RATIO = 0.01;
const FIELD_PADDING_BOTTOM_RATIO = 0.07;
/** Em telas estreitas, altura mínima para as fileiras não se sobreporem. */
const FIELD_MIN_HEIGHT = Math.ceil(
  (PLAYER_SLOT_HEIGHT * FIELD_ROWS) / (1 - FIELD_PADDING_TOP_RATIO - FIELD_PADDING_BOTTOM_RATIO)
);
const FIELD_MAX_WIDTH = 560;
const SCREEN_PADDING = 32;
const FIELD_PADDING = 8;
const ROW_GAP = 10;
const rowGap = (count: number) => (count <= 2 ? 56 : count === 3 ? 28 : ROW_GAP);

type SoccerFieldProps = {
  lineup: LineupPlayers;
  captain: number;
  viceCaptain?: number;
  substitutions?: Substitutions[];
  isViewOnly?: boolean;
  round: number;
  /** Dado exibido na etiqueta de cada jogador com o mercado aberto */
  fieldStat?: FieldStat;
  onOpenMarket: (position: LineupPosition, playerIndex: number) => void;
  /**
   * Toque em um jogador. Sem este callback o campinho abre a própria ficha,
   * somente leitura quando `isViewOnly`.
   */
  onPressPlayer?: (player: LineupPlayer | FullPlayer) => void;
};

export function SoccerField({
  lineup,
  substitutions,
  captain,
  viceCaptain,
  isViewOnly = false,
  round,
  fieldStat = 'price',
  onOpenMarket,
  onPressPlayer,
}: SoccerFieldProps) {
  const { width: windowWidth } = useWindowDimensions();
  // Largura real da coluna; a da janela só vale até o primeiro layout.
  const [columnWidth, setColumnWidth] = useState(0);
  const { playerStats } = usePlayerStats();
  const { isMarketClose, isSeasonOver, marketStatus } = useMarketStatus();
  const { valorizations } = useValorization();
  const { getInsight } = usePlayerInsights();
  const sheetRef = useRef<PlayerSheetRef>(null);

  const rows = useMemo(() => {
    const starting = lineup?.starting ?? [];
    return {
      attack: starting.filter((item) => item.position === Positions.ATACANTE),
      midfield: starting.filter((item) => item.position === Positions.MEIO_CAMPO),
      defense: starting
        .filter((item) => item.zone === Zone.DEFESA)
        .sort((a, b) => (a?.sequencePosition as number) - (b?.sequencePosition as number)),
      goalkeeper: starting.filter((item) => item.position === Positions.GOLEIRO),
      coach: starting.filter((item) => item.position === Positions.TECNICO),
    };
  }, [lineup?.starting]);

  const fieldWidth = Math.min(columnWidth || windowWidth - SCREEN_PADDING, FIELD_MAX_WIDTH);
  // A prévia é da rodada em andamento: escalações de rodadas passadas não a mostram.
  const showValorization = !!isMarketClose && !isSeasonOver && round === marketStatus?.rodada_atual;
  const fieldHeight = Math.max(Math.round(fieldWidth * FIELD_ASPECT), FIELD_MIN_HEIGHT);

  // A linha mais cheia define a largura de cada jogador, para caber em telas estreitas.
  const slotWidth = useMemo(() => {
    const largestRow = Math.max(
      rows.attack.length,
      rows.midfield.length,
      rows.defense.length,
      // goleiro e técnico dividem a mesma linha, com o goleiro centralizado
      rows.goalkeeper.length + rows.coach.length * 2,
      1
    );
    return Math.min(
      PLAYER_SLOT_MAX_WIDTH,
      Math.floor((fieldWidth - FIELD_PADDING * 2 - ROW_GAP * (largestRow - 1)) / largestRow)
    );
  }, [fieldWidth, rows]);

  const handlePressPlayer = useCallback(
    (player: LineupPlayer | FullPlayer) => {
      if (onPressPlayer) onPressPlayer(player);
      else sheetRef.current?.open(player);
    },
    [onPressPlayer]
  );

  const renderItem = useCallback(
    (position: LineupPosition, index: number) => {
      const player = position.player;

      return player ? (
        <TeamPlayer
          key={player.atleta_id}
          width={slotWidth}
          isViewOnly={isViewOnly}
          player={player}
          isCaptain={captain === player.atleta_id}
          isViceCaptain={!!viceCaptain && viceCaptain === player.atleta_id}
          isPlayed={playerStats?.atletas?.[player.atleta_id]?.entrou_em_campo}
          livePoints={playerStats?.atletas?.[player.atleta_id]?.pontuacao}
          showValorization={showValorization}
          valorization={valorizations?.atletas?.[player.atleta_id]?.variacao_num}
          isReplaced={substitutions?.some((item) => item.saiu.atleta_id === player.atleta_id)}
          isEnteredInMatch={substitutions?.some(
            (item) => item.entrou.atleta_id === player.atleta_id
          )}
          round={round}
          fieldStat={fieldStat}
          insight={isViewOnly ? undefined : getInsight(player)}
          onPress={handlePressPlayer}
        />
      ) : (
        <AddPlayerButton
          key={position.abbr + index}
          width={slotWidth}
          compact={showValorization}
          isViewOnly={isViewOnly}
          onPurchasePlayerOnMarket={(item) => onOpenMarket(item, index)}
          positionLineup={position}
        />
      );
    },
    [
      slotWidth,
      isViewOnly,
      captain,
      viceCaptain,
      playerStats?.atletas,
      showValorization,
      valorizations?.atletas,
      substitutions,
      round,
      fieldStat,
      getInsight,
      handlePressPlayer,
      onOpenMarket,
    ]
  );

  return (
    <View
      style={styles.wrapper}
      onLayout={(event) => setColumnWidth(Math.floor(event.nativeEvent.layout.width))}>
      <View
        accessibilityLabel="Campinho"
        style={[
          styles.field,
          {
            width: fieldWidth,
            height: fieldHeight,
            paddingTop: Math.round(fieldHeight * FIELD_PADDING_TOP_RATIO),
            paddingBottom: Math.round(fieldHeight * FIELD_PADDING_BOTTOM_RATIO),
          },
        ]}>
        <Image
          source={footballField}
          resizeMode="stretch"
          style={[styles.image, { width: fieldWidth, height: fieldHeight }]}
        />
        <View style={[styles.row, { gap: rowGap(rows.attack.length) }]}>
          {rows.attack.map(renderItem)}
        </View>
        <View style={[styles.row, { gap: rowGap(rows.midfield.length) }]}>
          {rows.midfield.map(renderItem)}
        </View>
        <View style={[styles.row, { gap: rowGap(rows.defense.length) }]}>
          {rows.defense.map(renderItem)}
        </View>
        <View style={styles.row}>
          {rows.goalkeeper.map(renderItem)}
          <View style={styles.coach}>{rows.coach.map(renderItem)}</View>
        </View>
      </View>

      {onPressPlayer ? null : <PlayerSheet ref={sheetRef} isViewOnly={isViewOnly} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  field: {
    paddingHorizontal: FIELD_PADDING,
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderRadius: radius.md,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coach: {
    position: 'absolute',
    left: 4,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
});
