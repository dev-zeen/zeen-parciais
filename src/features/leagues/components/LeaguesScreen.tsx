import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { SearchField } from '@/components/ui/SearchField';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StateView } from '@/components/ui/StateView';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { Columns } from '@/components/structure/Columns';
import { contentWidth } from '@/styles/tokens';
import { useTokens } from '@/hooks/useTokens';

import { useMyInvitations, useMyLeagues } from '../hooks/useLeagues';
import type { LeagueFormat, LeagueSummary } from '../types';
import { FORMAT_LABEL, leagueErrorMessage } from '../utils/leagueErrors';
import { CreateLeagueCard } from './CreateLeagueCard';
import { LeagueCard } from './LeagueCard';

const SEARCH_FROM = 4;
const FORMAT_ORDER: LeagueFormat[] = ['CLASSIC', 'HEAD_TO_HEAD', 'KNOCKOUT'];

const openLeague = (id: number) =>
  router.push({ pathname: '/leagues/league/[id]', params: { id: String(id) } });

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export function LeaguesScreen() {
  const { colors, radius, spacing } = useTokens();
  const tabBarSpacing = useTabBarSpacing();
  const [query, setQuery] = useState('');
  const leagues = useMyLeagues(true);
  const invitations = useMyInvitations(true);
  const pending = invitations.data?.length ?? 0;
  const all = useMemo(() => leagues.data ?? [], [leagues.data]);
  const groups = useMemo(() => {
    const term = normalize(query.trim());
    const visible = term ? all.filter((league) => normalize(league.name).includes(term)) : all;
    return FORMAT_ORDER.map((format) => ({
      format,
      leagues: visible.filter((league) => league.format === format),
    })).filter((group) => group.leagues.length > 0);
  }, [all, query]);
  const presiding = all.filter((league) => league.owner).length;

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScrollView
        style={{ backgroundColor: colors.background }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...contentWidth.wide,
          paddingHorizontal: spacing.md,
          paddingTop: spacing.xs,
          paddingBottom: tabBarSpacing.contentBottom,
          gap: spacing.lg,
        }}
        refreshControl={
          <RefreshControl
            refreshing={leagues.isRefetching}
            onRefresh={() => {
              leagues.refetch();
              invitations.refetch();
            }}
          />
        }>
        <View style={[styles.row, { gap: spacing.sm }]}>
          <View style={styles.flex}>
            <AppText variant="display" weight="bold" accessibilityRole="header">
              Ligas
            </AppText>
            <AppText variant="body" color="textSecondary">
              {all.length === 0
                ? 'Dispute com os amigos rodada a rodada.'
                : `${all.length} ${all.length === 1 ? 'liga' : 'ligas'}${presiding ? ` · presidente de ${presiding}` : ''}`}
            </AppText>
          </View>
          <Pressable
            onPress={() => router.push('/leagues/invites')}
            accessibilityRole="button"
            accessibilityLabel={pending > 0 ? `Convites, ${pending} para responder` : 'Convites'}
            hitSlop={8}
            style={({ pressed }) => [
              styles.icon,
              { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
            ]}>
            <Feather name="mail" size={18} color={colors.textPrimary} />
            {pending > 0 ? (
              <View
                style={[
                  styles.dot,
                  { backgroundColor: colors.primary, borderColor: colors.background },
                ]}
              />
            ) : null}
          </Pressable>
        </View>

        {pending > 0 ? (
          <Pressable
            onPress={() => router.push('/leagues/invites')}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: colors.hero,
                borderRadius: radius.lg,
                padding: spacing.sm,
                gap: spacing.sm,
                opacity: pressed ? 0.9 : 1,
              },
            ]}>
            <View style={[styles.icon, { backgroundColor: colors.heroChip }]}>
              <Feather name="mail" size={18} color={colors.heroAccent} />
            </View>
            <View style={styles.flex}>
              <AppText variant="body" weight="medium" color="onHero">
                {pending} {pending === 1 ? 'convite para responder' : 'convites para responder'}
              </AppText>
              <AppText variant="label" color="onHeroMuted">
                Toque para aceitar ou recusar
              </AppText>
            </View>
            <Feather name="chevron-right" size={18} color={colors.onHeroMuted} />
          </Pressable>
        ) : null}

        {all.length >= SEARCH_FROM ? (
          <SearchField
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar nas minhas ligas"
          />
        ) : null}

        <Columns
          gap={spacing.lg}
          aside={
            <View style={{ gap: spacing.sm }}>
              <SectionHeader
                icon="league-create"
                title="Criar uma liga"
                subtitle="Você vira o presidente e convida quem quiser"
              />
              <CreateLeagueCard />
            </View>
          }>
          {leagues.isLoading ? (
            <AppText color="textSecondary">Carregando…</AppText>
          ) : leagues.isError ? (
            <StateView
              icon="wifi-off"
              title="Não deu para carregar suas ligas"
              message={leagueErrorMessage(leagues.error)}
              actionLabel="Tentar de novo"
              onAction={() => leagues.refetch()}
            />
          ) : all.length === 0 ? (
            <StateView
              icon="league"
              title="Você ainda não está em nenhuma liga"
              message="Crie uma liga abaixo e convide os amigos, ou aguarde um convite."
            />
          ) : groups.length === 0 ? (
            <AppText color="textSecondary">Nenhuma das suas ligas tem esse nome.</AppText>
          ) : (
            groups.map((group) => (
              <LeagueGroup key={group.format} format={group.format} leagues={group.leagues} />
            ))
          )}
        </Columns>
      </ScrollView>
    </SafeAreaViewContainer>
  );
}

function LeagueGroup({ format, leagues }: { format: LeagueFormat; leagues: LeagueSummary[] }) {
  const { colors, radius, spacing } = useTokens();

  return (
    <View style={{ gap: spacing.sm }}>
      <SectionHeader
        title={FORMAT_LABEL[format]}
        right={
          <AppText variant="label" color="textSecondary">
            {leagues.length}
          </AppText>
        }
      />
      <Card padding={0} style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
        {leagues.map((league, index) => (
          <View key={league.id}>
            {index > 0 ? (
              <View
                style={{
                  height: StyleSheet.hairlineWidth,
                  backgroundColor: colors.border,
                  marginLeft: spacing.sm + 40 + spacing.sm,
                }}
              />
            ) : null}
            <LeagueCard league={league} onPress={() => openLeague(league.id)} />
          </View>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  dot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  flex: { flex: 1 },
});
