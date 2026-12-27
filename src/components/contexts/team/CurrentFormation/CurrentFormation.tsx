import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';

type CurrentFormationProps = {
  formation: string;
};

/** Formação em uso, sem opção de troca: escalação travada. */
export function CurrentFormation({ formation }: CurrentFormationProps) {
  return (
    <View accessible accessibilityLabel={`Formação em uso: ${formation}`} style={styles.row}>
      <AppText variant="label" color="textSecondary">
        Formação em uso
      </AppText>
      <Badge label={formation} tone="primary" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
