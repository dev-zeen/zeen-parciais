import { ComponentRef, ReactNode, forwardRef } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTokens } from '@/hooks/useTokens';
import { fontFamily } from '@/styles/tokens';

type TextFieldProps = TextInputProps & {
  label: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  trailing?: ReactNode;
};

export const TextField = forwardRef<ComponentRef<typeof TextInput>, TextFieldProps>(
  function TextField(
    { label, hint, error, required, trailing, style, editable = true, ...input },
    ref
  ) {
    const { colors, radius, minTouch, fontSize, spacing } = useTokens();

    return (
      <View style={{ gap: spacing.xxs }}>
        <AppText variant="label" weight="medium" color="textSecondary">
          {label}
          {required ? (
            <AppText
              variant="label"
              weight="medium"
              color="dangerText"
              accessibilityLabel="obrigatório">
              {' *'}
            </AppText>
          ) : null}
        </AppText>
        <View
          style={[
            styles.box,
            {
              minHeight: minTouch + 4,
              borderRadius: radius.md,
              backgroundColor: editable ? colors.surfaceSecondary : colors.background,
              borderColor: error ? colors.dangerText : colors.borderStrong,
              paddingLeft: spacing.sm,
              paddingRight: trailing ? spacing.xxs : spacing.sm,
            },
          ]}>
          <TextInput
            ref={ref}
            placeholderTextColor={colors.textSecondary}
            accessibilityLabel={label}
            accessibilityHint={hint}
            editable={editable}
            {...input}
            style={[
              styles.input,
              {
                color: editable ? colors.textPrimary : colors.textSecondary,
                fontSize: fontSize.title,
              },
              style,
            ]}
          />
          {trailing}
        </View>
        {error ? (
          <AppText variant="label" color="dangerText" accessibilityLiveRegion="polite">
            {error}
          </AppText>
        ) : hint ? (
          <AppText variant="label" color="textSecondary">
            {hint}
          </AppText>
        ) : null}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  input: { flex: 1, alignSelf: 'stretch', fontFamily, paddingVertical: 0 },
});
