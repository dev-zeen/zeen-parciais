import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { useResponsive } from '@/hooks/useResponsive';
import { useTokens } from '@/hooks/useTokens';
import type { LuxuryAction } from '@/utils/playerSheet';

type PlayerActionsProps = {
  isReservePlayer: boolean;
  canBeCaptain: boolean;
  isCaptain: boolean;
  isViceCaptain: boolean;
  luxuryAction: LuxuryAction | null;
  /** Apelido do reserva de luxo atual, quando a ação é trocar por este jogador */
  currentLuxuryName?: string;
  /** Aviso de indisponibilidade (contundido, suspenso, nulo) para o titular */
  unavailableWarning?: string;
  onCaptain: () => void;
  onViceCaptain: () => void;
  onSetLuxury: () => void;
  onRemoveLuxury: () => void;
  onReplace?: () => void;
  onSell: () => void;
};

/**
 * Ações da ficha, fixas no rodapé. O reserva de luxo aparece como ação de destaque só para
 * reservas; titulares têm capitão e vice como escolhas e "Trocar" como ação principal.
 */
export function PlayerActions({
  isReservePlayer,
  canBeCaptain,
  isCaptain,
  isViceCaptain,
  luxuryAction,
  currentLuxuryName,
  unavailableWarning,
  onCaptain,
  onViceCaptain,
  onSetLuxury,
  onRemoveLuxury,
  onReplace,
  onSell,
}: PlayerActionsProps) {
  const { colors, spacing, radius, minTouch } = useTokens();

  const { isShort } = useResponsive();

  return (
    <View
      style={[
        styles.container,
        {
          gap: spacing.xs,
          paddingHorizontal: spacing.md,
          paddingTop: spacing.sm,
          paddingBottom: spacing.sm,
          borderTopColor: colors.border,
        },
      ]}>
      {unavailableWarning ? (
        <View style={styles.warning} accessible accessibilityRole="alert">
          <Feather name="alert-triangle" size={14} color={colors.warningText} />
          <AppText variant="label" weight="medium" color="warningText" style={{ flex: 1 }}>
            {unavailableWarning}
          </AppText>
        </View>
      ) : null}

      {luxuryAction ? (
        <LuxuryRow
          action={luxuryAction}
          currentLuxuryName={currentLuxuryName}
          onSet={onSetLuxury}
          onRemove={onRemoveLuxury}
        />
      ) : null}

      {/* Celular deitado: tudo em uma linha, para sobrar altura para os números */}
      <View style={[{ gap: spacing.xs }, isShort && styles.row]}>
        {canBeCaptain ? (
          <View style={[styles.row, { gap: spacing.xs }, isShort && styles.half]}>
            <ToggleChip
              icon="captain"
              label="Capitão"
              hint="Pontua em dobro"
              selected={isCaptain}
              onPress={onCaptain}
            />
            <ToggleChip
              icon="shield"
              label="Vice"
              hint="Herda a braçadeira"
              selected={isViceCaptain}
              onPress={onViceCaptain}
            />
          </View>
        ) : null}

        <View style={[styles.row, { gap: spacing.xs }, isShort && styles.half]}>
          <Pressable
            onPress={onSell}
            accessibilityRole="button"
            accessibilityLabel={isReservePlayer ? 'Tirar do banco' : 'Vender jogador'}
            style={({ pressed }) => [
              styles.button,
              {
                flex: 1,
                minHeight: minTouch,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.dangerSubtle,
                opacity: pressed ? 0.7 : 1,
              },
            ]}>
            <Feather name="trash-2" size={16} color={colors.dangerText} />
            <AppText variant="body" weight="medium" color="dangerText" numberOfLines={1}>
              {isReservePlayer ? 'Tirar do banco' : 'Vender'}
            </AppText>
          </Pressable>
          {onReplace && !isReservePlayer ? (
            <Pressable
              onPress={onReplace}
              accessibilityRole="button"
              accessibilityLabel="Trocar jogador no mercado"
              style={({ pressed }) => [
                styles.button,
                {
                  flex: 2,
                  minHeight: minTouch,
                  borderRadius: radius.md,
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}>
              <Feather name="repeat" size={16} color={colors.primaryForeground} />
              <AppText variant="body" weight="medium" color="primaryForeground" numberOfLines={1}>
                Trocar
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

type LuxuryRowProps = {
  action: LuxuryAction;
  currentLuxuryName?: string;
  onSet: () => void;
  onRemove: () => void;
};

const LUXURY_RULE = 'Entra no lugar do titular da posição que pontuar menos, se pontuar mais.';

function LuxuryRow({ action, currentLuxuryName, onSet, onRemove }: LuxuryRowProps) {
  const { colors, spacing, radius, minTouch } = useTokens();
  const isLuxury = action === 'remove';
  const title = isLuxury
    ? 'Seu reserva de luxo'
    : action === 'replace'
      ? 'Tornar reserva de luxo'
      : 'Definir como reserva de luxo';
  const subtitle =
    action === 'replace' && currentLuxuryName
      ? `Substitui ${currentLuxuryName} na função.`
      : LUXURY_RULE;

  const content = (
    <>
      <View
        style={[
          styles.luxuryIcon,
          {
            backgroundColor: isLuxury ? colors.secondary : colors.background,
            borderRadius: radius.full,
          },
        ]}>
        <AppIcon
          name="luxury-bench"
          size={18}
          filled={isLuxury}
          color={isLuxury ? colors.secondaryForeground : colors.secondaryText}
        />
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <AppText variant="body" weight="medium" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="label" color="textSecondary" numberOfLines={2}>
          {subtitle}
        </AppText>
      </View>
    </>
  );

  const rowStyle = [
    styles.luxuryRow,
    {
      gap: spacing.sm,
      padding: spacing.sm,
      minHeight: minTouch + spacing.sm,
      borderRadius: radius.md,
      backgroundColor: colors.secondarySubtle,
    },
  ];

  if (isLuxury) {
    return (
      <View style={rowStyle}>
        {content}
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel="Remover reserva de luxo"
          hitSlop={8}
          style={({ pressed }) => [
            styles.removeButton,
            { minHeight: minTouch, paddingHorizontal: spacing.xs, opacity: pressed ? 0.6 : 1 },
          ]}>
          <AppText variant="label" weight="medium" color="secondaryText">
            Remover
          </AppText>
        </Pressable>
      </View>
    );
  }

  return (
    <Pressable
      onPress={onSet}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      style={({ pressed }) => [...rowStyle, { opacity: pressed ? 0.8 : 1 }]}>
      {content}
      <Feather name="plus-circle" size={20} color={colors.secondaryText} />
    </Pressable>
  );
}

type ToggleChipProps = {
  icon: AppIconName;
  label: string;
  hint: string;
  selected: boolean;
  onPress: () => void;
};

function ToggleChip({ icon, label, hint, selected, onPress }: ToggleChipProps) {
  const { colors, radius, minTouch } = useTokens();

  return (
    <Pressable
      onPress={onPress}
      disabled={selected}
      accessibilityRole="button"
      accessibilityLabel={selected ? `${label}, escolhido` : `Definir como ${label.toLowerCase()}`}
      accessibilityHint={hint}
      accessibilityState={{ selected, disabled: selected }}
      style={({ pressed }) => [
        styles.button,
        {
          flex: 1,
          minHeight: minTouch,
          borderRadius: radius.md,
          backgroundColor: selected ? colors.primarySubtle : colors.surfaceSecondary,
          borderWidth: 1,
          borderColor: selected ? colors.primary : 'transparent',
          opacity: pressed ? 0.75 : 1,
        },
      ]}>
      <AppIcon name={selected ? 'check' : icon} size={18} color={colors.textPrimary} />
      <AppText variant="body" weight="medium" numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  warning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  row: {
    flexDirection: 'row',
  },
  half: {
    width: '50%',
    flexShrink: 1,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  luxuryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  luxuryIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
