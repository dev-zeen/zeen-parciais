import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { SafeAreaViewContainer } from '@/components/structure/SafeAreaViewContainer';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { SearchField } from '@/components/ui/SearchField';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StateView } from '@/components/ui/StateView';
import { useTabBarSpacing } from '@/hooks/useTabBarSpacing';
import { useTokens } from '@/hooks/useTokens';

import { useMyInvitations, useMyLeagues } from '../hooks/useLeagues';
import { leagueErrorMessage } from '../utils/leagueErrors';
import { CreateLeagueCard } from './CreateLeagueCard';
import { LeagueCard } from './LeagueCard';

const SEARCH_FROM = 4;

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
  const visible = useMemo(() => {
    const term = normalize(query.trim());
    return term ? all.filter((league) => normalize(league.name).includes(term)) : all;
  }, [all, query]);
  const presiding = all.filter((league) => league.owner).length;

  return (
    <SafeAreaViewContainer edges={['top']}>
      <ScrollView
        style={{ backgroundColor: colors.bg }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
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
        <View>
          <AppText variant="display" weight="bold" accessibilityRole="header">
            Ligas
          </AppText>
          <AppText variant="body" color="textMuted">
            {all.length === 0
              ? 'Dispute com os amigos rodada a rodada.'
              : `${all.length} ${all.length === 1 ? 'liga' : 'ligas'}${presiding ? ` · presidente de ${presiding}` : ''}`}
          </AppText>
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
              <AppText variant="body" weight="bold" color="onHero">
                {pending} {pending === 1 ? 'convite para responder' : 'convites para responder'}
              </AppText>
              <AppText variant="label" color="onHeroMuted">
                Toque para aceitar ou recusar
              </AppText>
            </View>
            <Feather name="chevron-right" size={18} color={colors.onHeroMuted} />
          </Pressable>
        ) : null}

        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Minhas ligas" />
          {all.length >= SEARCH_FROM ? (
            <SearchField
              value={query}
              onChangeText={setQuery}
              placeholder="Buscar nas minhas ligas"
            />
          ) : null}
          {leagues.isLoading ? (
            <AppText color="textMuted">Carregando…</AppText>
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
              icon="award"
              title="Você ainda não está em nenhuma liga"
              message="Crie uma liga abaixo e convide os amigos, ou aguarde um convite."
            />
          ) : visible.length === 0 ? (
            <AppText color="textMuted">Nenhuma das suas ligas tem esse nome.</AppText>
          ) : (
            visible.map((league) => (
              <LeagueCard key={league.id} league={league} onPress={() => openLeague(league.id)} />
            ))
          )}
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Criar uma liga"
            subtitle="Você vira o presidente e convida quem quiser"
          />
          <CreateLeagueCard />
        </View>

        {pending === 0 ? (
          <Pressable
            onPress={() => router.push('/leagues/invites')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.link, { opacity: pressed ? 0.6 : 1 }]}>
            <Feather name="mail" size={16} color={colors.textMuted} />
            <AppText variant="body" weight="medium" color="textMuted">
              Ver convites
            </AppText>
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeAreaViewContainer>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
  },
});
