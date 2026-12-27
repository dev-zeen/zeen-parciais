import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useResponsive } from '@/hooks/useResponsive';

type ColumnsProps = {
  children: ReactNode;
  /** Segunda coluna; em telas estreitas vai para baixo da primeira */
  aside: ReactNode;
  gap: number;
  /** Alinha as colunas pelo meio, quando a altura permite (padrão: pelo topo) */
  centered?: boolean;
};

/**
 * Duas colunas quando há largura; empilhadas quando não. A árvore é a mesma nos dois casos
 * (só muda a direção), então girar a tela não desmonta nada nem perde o que foi digitado.
 */
export function Columns({ children, aside, gap, centered }: ColumnsProps) {
  const { isWide, isShort } = useResponsive();

  return (
    <View
      style={[
        { gap },
        isWide && styles.row,
        isWide && centered && !isShort ? styles.centered : undefined,
      ]}>
      <View style={[{ gap }, isWide && styles.column]}>{children}</View>
      <View style={[{ gap }, isWide && styles.column]}>{aside}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  centered: { alignItems: 'center' },
  // Nada de `flex: 1`: ao girar, o Yoga reaproveita o flexBasis calculado na vertical (a altura)
  // como largura e corta a segunda coluna. Com `width` ele sempre recalcula.
  column: { width: '50%', flexShrink: 1 },
});
