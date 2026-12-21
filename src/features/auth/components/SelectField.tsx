import { Feather } from '@expo/vector-icons';
import { useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { BottomSheet, type BottomSheetRef } from '@/components/structure/BottomSheet';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { SearchField } from '@/components/ui/SearchField';
import { useTokens } from '@/hooks/useTokens';

export type SelectOption = { value: string; label: string };

type SelectFieldProps = {
  label: string;
  value: string | null;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder: string;
  required?: boolean;
  disabled?: boolean;
  hint?: string;
  error?: string | null;
};

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export function SelectField({
  label,
  value,
  options,
  onChange,
  placeholder,
  searchPlaceholder,
  required,
  disabled,
  hint,
  error,
}: SelectFieldProps) {
  const { colors, radius, minTouch, spacing } = useTokens();
  const sheet = useRef<BottomSheetRef>(null);
  const [search, setSearch] = useState('');
  const selected = options.find((option) => option.value === value);
  const filtered = useMemo(() => {
    const term = normalize(search.trim());
    return term ? options.filter((option) => normalize(option.label).includes(term)) : options;
  }, [options, search]);

  const choose = (option: SelectOption) => {
    onChange(option.value);
    setSearch('');
    sheet.current?.close();
  };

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
      <Pressable
        onPress={() => sheet.current?.snapToIndex(0)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={
          selected ? `${label}: ${selected.label}` : `Escolher ${label.toLowerCase()}`
        }
        accessibilityState={{ disabled: !!disabled }}
        style={[
          styles.field,
          {
            minHeight: minTouch + 4,
            borderRadius: radius.md,
            backgroundColor: disabled ? colors.background : colors.surfaceSecondary,
            borderColor: error ? colors.danger : colors.borderStrong,
            paddingHorizontal: spacing.sm,
            gap: spacing.xs,
          },
        ]}>
        <AppText
          variant="title"
          color={selected ? 'textPrimary' : 'textSecondary'}
          style={{ flex: 1 }}
          numberOfLines={1}>
          {selected?.label ?? placeholder}
        </AppText>
        <Feather name="chevron-down" size={18} color={colors.textSecondary} />
      </Pressable>
      {error ? (
        <AppText variant="label" color="dangerText">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="label" color="textSecondary">
          {hint}
        </AppText>
      ) : null}

      <BottomSheet ref={sheet}>
        <View style={{ padding: spacing.md, gap: spacing.sm, flex: 1 }}>
          <AppText variant="heading" weight="bold" accessibilityRole="header">
            {label}
          </AppText>
          <SearchField value={search} onChangeText={setSearch} placeholder={searchPlaceholder} />
          <FlatList
            data={filtered}
            keyExtractor={(option) => option.value}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={20}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => choose(item)}
                accessibilityRole="button"
                accessibilityState={{ selected: item.value === value }}
                style={({ pressed }) => [
                  styles.row,
                  { minHeight: minTouch, gap: spacing.sm, opacity: pressed ? 0.6 : 1 },
                ]}>
                <AppText variant="title" style={{ flex: 1 }}>
                  {item.label}
                </AppText>
                {item.value === value ? (
                  <Feather name="check" size={18} color={colors.primary} />
                ) : null}
              </Pressable>
            )}
          />
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
});
