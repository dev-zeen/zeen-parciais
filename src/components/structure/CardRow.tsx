import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/styles/tokens';

type CardRowProps<T> = {
  items: T[];
  columns: number;
  keyOf: (item: T) => string;
  render: (item: T) => ReactNode;
};

/** Linha de uma lista em colunas (ver `chunkRows`). A última linha mantém a largura das demais. */
export function CardRow<T>({ items, columns, keyOf, render }: CardRowProps<T>) {
  return (
    <View style={styles.row}>
      {Array.from({ length: columns }, (_, index) => (
        <View key={items[index] ? keyOf(items[index]) : `vazio-${index}`} style={styles.cell}>
          {items[index] ? render(items[index]) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  cell: { flex: 1, minWidth: 0 },
});
