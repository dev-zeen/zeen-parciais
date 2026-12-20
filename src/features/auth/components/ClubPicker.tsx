import { Feather } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useRef, useState } from 'react';
import { Image, SectionList, StyleSheet, View } from 'react-native';

import { Pressable } from '@/components/ui/Pressable';

import { BottomSheet, type BottomSheetRef } from '@/components/structure/BottomSheet';
import { AppText } from '@/components/ui/AppText';
import { SearchField } from '@/components/ui/SearchField';
import { getClubShield } from '@/constants/ClubShields';
import { useTokens } from '@/hooks/useTokens';

import { authApi } from '../api/authApi';
import type { Club } from '../types';

type ClubPickerProps = {
  value: number | null;
  onChange: (clubId: number | null) => void;
  error?: string | null;
};

export function ClubPicker({ value, onChange, error }: ClubPickerProps) {
  const { colors, radius, minTouch, spacing } = useTokens();
  const sheet = useRef<BottomSheetRef>(null);
  const [search, setSearch] = useState('');
  const { data } = useQuery({
    queryKey: ['clubs', 'favorites'],
    queryFn: authApi.favoriteClubs,
    staleTime: 3_600_000,
  });
  const selected = useMemo(
    () => [...(data?.featured ?? []), ...(data?.others ?? [])].find((club) => club.id === value),
    [data, value]
  );
  const sections = useMemo(() => {
    const term = normalize(search.trim());
    const matches = (club: Club) => !term || normalize(club.name).includes(term);
    const featuredTitle = data?.seasonYear ? `Série A ${data.seasonYear}` : 'Série A';
    return [
      { title: featuredTitle, data: (data?.featured ?? []).filter(matches) },
      { title: 'Outros clubes', data: (data?.others ?? []).filter(matches) },
    ].filter((section) => section.data.length > 0);
  }, [data, search]);

  const choose = (club: Club | null) => {
    onChange(club?.id ?? null);
    sheet.current?.close();
  };

  return (
    <View style={{ gap: spacing.xxs }}>
      <AppText variant="label" weight="medium" color="textSecondary">
        Time do coração (opcional)
      </AppText>
      <Pressable
        onPress={() => sheet.current?.snapToIndex(0)}
        accessibilityRole="button"
        accessibilityLabel={
          selected ? `Time do coração: ${selected.name}` : 'Escolher time do coração'
        }
        style={[
          styles.field,
          {
            minHeight: minTouch + 4,
            borderRadius: radius.md,
            backgroundColor: colors.surfaceSecondary,
            borderColor: error ? colors.danger : colors.borderStrong,
            paddingHorizontal: spacing.sm,
            gap: spacing.xs,
          },
        ]}>
        {selected ? <ClubShield club={selected} /> : null}
        <AppText
          variant="title"
          color={selected ? 'textPrimary' : 'textSecondary'}
          style={{ flex: 1 }}>
          {selected?.name ?? 'Nenhum clube'}
        </AppText>
        <Feather name="chevron-down" size={18} color={colors.textSecondary} />
      </Pressable>
      {error ? (
        <AppText variant="label" color="dangerText">
          {error}
        </AppText>
      ) : null}

      <BottomSheet ref={sheet}>
        <View style={{ padding: spacing.md, gap: spacing.sm, flex: 1 }}>
          <AppText variant="heading" weight="bold" accessibilityRole="header">
            Time do coração
          </AppText>
          <SearchField value={search} onChangeText={setSearch} placeholder="Buscar clube" />
          {value !== null ? (
            <Pressable
              onPress={() => choose(null)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.row,
                { minHeight: minTouch, gap: spacing.sm, opacity: pressed ? 0.6 : 1 },
              ]}>
              <Feather name="x-circle" size={20} color={colors.textSecondary} />
              <AppText variant="title" color="textSecondary" style={{ flex: 1 }}>
                Não torço para nenhum clube
              </AppText>
            </Pressable>
          ) : null}
          <SectionList
            sections={sections}
            keyExtractor={(club) => String(club.id)}
            keyboardShouldPersistTaps="handled"
            stickySectionHeadersEnabled={false}
            ListEmptyComponent={
              <AppText variant="body" color="textSecondary" style={{ paddingVertical: spacing.md }}>
                Nenhum clube encontrado.
              </AppText>
            }
            renderSectionHeader={({ section }) => (
              <AppText
                variant="label"
                weight="medium"
                color="textSecondary"
                accessibilityRole="header"
                style={{ paddingTop: spacing.md, paddingBottom: spacing.xxs }}>
                {section.title.toUpperCase()}
              </AppText>
            )}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => choose(item)}
                accessibilityRole="button"
                accessibilityState={{ selected: item.id === value }}
                style={({ pressed }) => [
                  styles.row,
                  { minHeight: minTouch, gap: spacing.sm, opacity: pressed ? 0.6 : 1 },
                ]}>
                <ClubShield club={item} />
                <AppText variant="title" style={{ flex: 1 }}>
                  {item.name}
                </AppText>
                {item.id === value ? (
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

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

function ClubShield({ club }: { club: Club }) {
  const source = getClubShield(club.shieldUrl);
  return source ? <Image source={source} style={styles.shield} /> : <View style={styles.shield} />;
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', borderWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center' },
  shield: { width: 24, height: 24, resizeMode: 'contain' },
});
