import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText, AppTextVariant } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';
import { palette } from '@/styles/tokens';
import { numberToString } from '@/utils/parseTo';

type ValorizationLabelProps = {
  value: number;
  variant?: AppTextVariant;
  /** Sobre a etiqueta branca do campinho valem sempre as cores do tema claro. */
  onField?: boolean;
};

/** Variação de preço do jogador: seta e cor pelo sinal, neutra quando não muda. */
export function ValorizationLabel({ value, variant = 'label', onField }: ValorizationLabelProps) {
  const { colors } = useTokens();
  const tones = onField ? palette.light : colors;
  const color = value < 0 ? tones.dangerText : value > 0 ? tones.successText : tones.textSecondary;

  return (
    <View style={styles.row}>
      {value !== 0 ? (
        <Feather name={value < 0 ? 'arrow-down' : 'arrow-up'} size={12} color={color} />
      ) : null}
      <AppText
        variant={variant}
        weight="medium"
        color={color}
        numberOfLines={1}
        maxFontSizeMultiplier={onField ? 1.3 : undefined}>
        {numberToString(Math.abs(value))}
      </AppText>
    </View>
  );
}

/** Frase para o leitor de tela. */
export function valorizationToSpeech(value: number): string {
  if (value === 0) return 'preço estável';
  return `${value < 0 ? 'desvalorizando' : 'valorizando'} ${numberToString(Math.abs(value))}`;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
});
