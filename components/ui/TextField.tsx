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

export const TextField = forwardRef<ComponentRef<typeof TextInput>, TextFieldProps>(function TextField(
  { label, hint, error, required, trailing, style, editable = true, ...input },
  ref
) {
  const { colors, radius, minTouch, fontSize, spacing } = useTokens();

  return (
    <View style={{ gap: spacing.xxs }}>
      <AppText variant="label" weight="bold" color="textMuted">
        {label}
        {required ? (
          <AppText variant="label" weight="bold" color="negative" accessibilityLabel="obrigatório">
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
            backgroundColor: editable ? colors.surfaceAlt : colors.bg,
            borderColor: error ? colors.negativeFill : colors.outline,
            paddingLeft: spacing.sm,
            paddingRight: trailing ? spacing.xxs : spacing.sm,
          },
        ]}>
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={label}
          accessibilityHint={hint}
          editable={editable}
          {...input}
          style={[styles.input, { color: editable ? colors.text : colors.textMuted, fontSize: fontSize.title }, style]}
        />
        {trailing}
      </View>
      {error ? (
        <AppText variant="label" color="negative" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="label" color="textMuted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  input: { flex: 1, alignSelf: 'stretch', fontFamily, paddingVertical: 0 },
});
